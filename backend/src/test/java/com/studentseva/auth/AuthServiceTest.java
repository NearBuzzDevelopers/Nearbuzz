package com.studentseva.auth;

import com.studentseva.auth.dto.SendOtpRequest;
import com.studentseva.auth.dto.VerifyOtpRequest;
import com.studentseva.businesses.Business;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.common.exceptions.ForbiddenException;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private OtpRepository otpRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private BusinessRepository businessRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private EmailService emailService;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                otpRepository,
                userRepository,
                businessRepository,
                passwordEncoder,
                jwtService,
                emailService
        );
        ReflectionTestUtils.setField(authService, "otpExpirationMinutes", 5);
        ReflectionTestUtils.setField(authService, "maxOtpPer10Minutes", 5);
        ReflectionTestUtils.setField(authService, "devTestEnabled", true);
        ReflectionTestUtils.setField(authService, "devTestEmail", "test@gmail.com");
        ReflectionTestUtils.setField(authService, "devTestOtp", "000000");
    }

    @Test
    void sendAndVerifyOtpUsesFixedZeroOtpForDevTestEmail() {
        when(userRepository.existsByEmail("test@gmail.com")).thenReturn(true);

        authService.sendOtp(new SendOtpRequest("test@gmail.com", "VENDOR"));

        verify(emailService, never()).sendOtpEmail(any(), any());
        verify(otpRepository, never()).countByEmailAndCreatedAtAfter(any(), any());

        ArgumentCaptor<OtpRequest> captor = ArgumentCaptor.forClass(OtpRequest.class);
        verify(otpRepository).save(captor.capture());
        OtpRequest savedOtp = captor.getValue();
        assertThat(passwordEncoder.matches("000000", savedOtp.getOtpHash())).isTrue();

        User testUser = new User();
        testUser.setId(UUID.randomUUID());
        testUser.setEmail("test@gmail.com");
        testUser.setName("Test Vendor");
        testUser.setRole(User.Role.VENDOR);
        testUser.setStatus(User.Status.ACTIVE);

        when(otpRepository.findTopByEmailAndUsedFalseOrderByCreatedAtDesc("test@gmail.com"))
                .thenReturn(Optional.of(savedOtp));
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
        when(jwtService.generateToken(testUser.getEmail(), "VENDOR", testUser.getId()))
                .thenReturn("jwt-token");

        AuthService.AuthResult result = authService.verifyOtp(
                new VerifyOtpRequest("test@gmail.com", "000000", "VENDOR", null));

        assertThat(result.token()).isEqualTo("jwt-token");
        assertThat(result.user().getRole()).isEqualTo(User.Role.VENDOR);
    }

    @Test
    void resetDevTestBusinessDeletesOnlyForDevTestEmail() {
        User testUser = new User();
        testUser.setId(UUID.randomUUID());
        testUser.setEmail("test@gmail.com");

        Business biz = new Business();
        biz.setId(UUID.randomUUID());
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
        when(businessRepository.findByOwnerId(testUser.getId())).thenReturn(Optional.of(biz));

        authService.resetDevTestAccountBusiness("test@gmail.com");
        verify(businessRepository).delete(biz);

        assertThatThrownBy(() -> authService.resetDevTestAccountBusiness("other@gmail.com"))
                .isInstanceOf(ForbiddenException.class);
    }
}
