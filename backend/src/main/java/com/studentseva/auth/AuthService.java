package com.studentseva.auth;

import com.studentseva.auth.dto.AuthResponse;
import com.studentseva.auth.dto.SendOtpRequest;
import com.studentseva.auth.dto.VerifyOtpRequest;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.common.exceptions.ForbiddenException;
import com.studentseva.common.exceptions.NotFoundException;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Service managing passwordless authentication via Email OTP and JWT cookies.
 */
@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final OtpRepository otpRepository;
    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.otp.expiration-minutes:5}")
    private int otpExpirationMinutes;

    @Value("${app.otp.max-per-10-minutes:5}")
    private int maxOtpPer10Minutes;

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    @Value("${app.admin.emails:}")
    private String adminEmailsConfig;

    @Value("${app.auth.dev-test-enabled:false}")
    private boolean devTestEnabled;

    @Value("${app.auth.dev-test-email:}")
    private String devTestEmail;

    @Value("${app.auth.dev-test-otp:000000}")
    private String devTestOtp;

    public AuthService(
            OtpRepository otpRepository,
            UserRepository userRepository,
            BusinessRepository businessRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService) {
        this.otpRepository = otpRepository;
        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    /**
     * Generates a 6-digit OTP, stores its BCrypt hash, and emails the plaintext OTP.
     */
    @Transactional
    public void sendOtp(SendOtpRequest request) {
        String email = request.email().trim().toLowerCase();
        boolean isDevAccount = isDevTestEmail(email);

        // 1. Rate limiting check (bypassed for configured QA/dev test account)
        if (!isDevAccount) {
            Instant tenMinutesAgo = Instant.now().minus(10, ChronoUnit.MINUTES);
            long recentRequests = otpRepository.countByEmailAndCreatedAtAfter(email, tenMinutesAgo);
            if (recentRequests >= maxOtpPer10Minutes) {
                throw new IllegalStateException("Too many OTP requests. Please wait a few minutes before trying again.");
            }
        }

        // 2. Generate 6-digit code (fixed configured OTP for dev test account)
        String plainOtp = isDevAccount
                ? devTestOtp.trim()
                : String.valueOf(100000 + secureRandom.nextInt(900000));

        // 3. Hash OTP using BCrypt for database storage
        String otpHash = passwordEncoder.encode(plainOtp);

        // 4. Determine purpose: REGISTER if email doesn't exist, otherwise LOGIN
        OtpRequest.Purpose purpose = userRepository.existsByEmail(email)
                ? OtpRequest.Purpose.LOGIN
                : OtpRequest.Purpose.REGISTER;

        Instant expiresAt = Instant.now().plus(otpExpirationMinutes, ChronoUnit.MINUTES);

        // 5. Persist record
        OtpRequest otpRequest = new OtpRequest(email, otpHash, purpose, expiresAt);
        otpRepository.save(otpRequest);

        // 6. Send email (skip external mail provider for dev test account)
        if (isDevAccount) {
            log.info("[NearBuzz DEV] Test OTP ready for {} -> {}", email, plainOtp);
        } else {
            emailService.sendOtpEmail(email, plainOtp);
        }
    }

    /**
     * Verifies the submitted OTP, creates or activates the user, and generates a JWT.
     *
     * @return AuthResult containing the User profile and signed JWT token.
     */
    @Transactional
    public AuthResult verifyOtp(VerifyOtpRequest request) {
        String email = request.email().trim().toLowerCase();
        String plainOtp = request.otp().trim();

        // 1. Fetch latest unused OTP for this email
        OtpRequest otpRequest = otpRepository.findTopByEmailAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new IllegalArgumentException("No active OTP request found for this email."));

        // 2. Check if expired
        if (Instant.now().isAfter(otpRequest.getExpiresAt())) {
            throw new IllegalArgumentException("This OTP has expired. Please request a new one.");
        }

        // 3. Verify OTP hash with BCrypt
        if (!passwordEncoder.matches(plainOtp, otpRequest.getOtpHash())) {
            throw new IllegalArgumentException("Invalid OTP verification code.");
        }

        // 4. Invalidate OTP (prevent reuse)
        otpRequest.setUsed(true);
        otpRepository.save(otpRequest);

        boolean isConfiguredAdmin = isConfiguredAdminEmail(email);

        // 5. Find existing user or onboard new user
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            if (request.name() != null && !request.name().isBlank()) {
                newUser.setName(request.name().trim());
            } else {
                newUser.setName(email.substring(0, email.indexOf('@')));
            }
            if (isConfiguredAdmin) {
                newUser.setRole(User.Role.ADMIN);
            } else if ("VENDOR".equalsIgnoreCase(request.role())) {
                newUser.setRole(User.Role.VENDOR);
            } else {
                newUser.setRole(User.Role.STUDENT);
            }
            newUser.setStatus(User.Status.ACTIVE);
            return userRepository.save(newUser);
        });

        // Ensure an existing account listed in ADMIN_EMAILS receives ADMIN role after real OTP check
        if (isConfiguredAdmin && user.getRole() != User.Role.ADMIN) {
            user.setRole(User.Role.ADMIN);
            user = userRepository.save(user);
        }

        // 6. Check if account is suspended
        if (user.getStatus() == User.Status.SUSPENDED) {
            throw new ForbiddenException("Your account has been suspended. Please contact support.");
        }

        // 7. Mint JWT token
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return new AuthResult(user, token);
    }

    /**
     * Retrieves the currently authenticated user's profile from the SecurityContext.
     */
    @Transactional(readOnly = true)
    public AuthResponse getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ForbiddenException("Not authenticated");
        }

        String email = auth.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found with email: " + email));

        return toAuthResponse(user);
    }

    /**
     * Creates an HttpOnly JWT cookie.
     * Uses SameSite=None (+ Secure) in HTTPS production so cross-site Vercel <-> Render requests carry cookies,
     * and SameSite=Lax on localhost HTTP during development.
     */
    public ResponseCookie createAuthCookie(String token) {
        return buildJwtCookie(token, 7 * 24 * 60 * 60); // 7 days — matches JWT expiration
    }

    /**
     * Creates a clearing cookie to log the user out.
     */
    public ResponseCookie createLogoutCookie() {
        return buildJwtCookie("", 0);
    }

    private ResponseCookie buildJwtCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from(jwtService.getCookieName(), value)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite(cookieSecure ? "None" : "Lax")
                .build();
    }

    public AuthResponse toAuthResponse(User user) {
        return toAuthResponse(user, null);
    }

    public AuthResponse toAuthResponse(User user, String token) {
        return new AuthResponse(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getRole().name(),
                user.getStatus().name(),
                token
        );
    }

    /**
     * Allows the configured QA/dev test account to delete its test business and re-inspect
     * first-time vendor registration/onboarding across all 6 business categories.
     */
    @Transactional
    public void resetDevTestAccountBusiness(String userEmail) {
        if (!isDevTestEmail(userEmail)) {
            throw new ForbiddenException("Resetting test business is only permitted for the configured dev test account.");
        }
        User user = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new NotFoundException("Test user not found: " + userEmail));

        businessRepository.findByOwnerId(user.getId())
                .ifPresent(businessRepository::delete);
    }

    private boolean isDevTestEmail(String email) {
        return devTestEnabled
                && email != null
                && devTestEmail != null
                && !devTestEmail.isBlank()
                && email.trim().equalsIgnoreCase(devTestEmail.trim());
    }

    private boolean isConfiguredAdminEmail(String email) {
        if (adminEmailsConfig == null || adminEmailsConfig.isBlank()) {
            return false;
        }
        Set<String> allowed = Arrays.stream(adminEmailsConfig.split(","))
                .map(s -> s.trim().toLowerCase())
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
        return allowed.contains(email);
    }

    /**
     * Internal container holding authenticated User and generated JWT token.
     */
    public record AuthResult(User user, String token) {
    }
}

