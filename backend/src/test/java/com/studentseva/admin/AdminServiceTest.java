package com.studentseva.admin;

import com.studentseva.admin.dto.AdminUserResponse;
import com.studentseva.admin.dto.CampusBroadcastResponse;
import com.studentseva.admin.dto.CreateBroadcastRequest;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.businesses.BusinessService;
import com.studentseva.reports.ListingReportRepository;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private BusinessRepository businessRepository;
    @Mock
    private BusinessService businessService;
    @Mock
    private ListingReportRepository reportRepository;
    @Mock
    private CampusBroadcastRepository broadcastRepository;
    @Mock
    private ModerationAuditLogService auditLogService;

    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminService(
                userRepository,
                businessRepository,
                businessService,
                reportRepository,
                broadcastRepository,
                auditLogService
        );
    }

    @Test
    void updateUserRoleUpdatesRoleAndRecordsAuditEntry() {
        UUID userId = UUID.randomUUID();
        User target = new User();
        target.setId(userId);
        target.setName("Ramesh Patel");
        target.setEmail("ramesh@example.com");
        target.setRole(User.Role.STUDENT);
        target.setStatus(User.Status.ACTIVE);

        when(userRepository.findById(userId)).thenReturn(Optional.of(target));
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminUserResponse updated = adminService.updateUserRole(userId, User.Role.VENDOR, "admin@nearbuzz.in");

        assertThat(updated.role()).isEqualTo("VENDOR");
        verify(auditLogService).record(
                eq("admin@nearbuzz.in"),
                eq("role"),
                eq("Role Updated"),
                eq("Changed Ramesh Patel's role from Student to Shop Owner."),
                eq(userId)
        );
    }

    @Test
    void updateUserRoleBlocksSelfDemotion() {
        UUID adminId = UUID.randomUUID();
        User selfAdmin = new User();
        selfAdmin.setId(adminId);
        selfAdmin.setName("Admin User");
        selfAdmin.setEmail("admin@nearbuzz.in");
        selfAdmin.setRole(User.Role.ADMIN);
        selfAdmin.setStatus(User.Status.ACTIVE);

        when(userRepository.findById(adminId)).thenReturn(Optional.of(selfAdmin));

        assertThatThrownBy(() -> adminService.updateUserRole(adminId, User.Role.STUDENT, "admin@nearbuzz.in"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cannot remove ADMIN access");
    }

    @Test
    void updateUserStatusBlocksSelfSuspension() {
        UUID adminId = UUID.randomUUID();
        User selfAdmin = new User();
        selfAdmin.setId(adminId);
        selfAdmin.setName("Admin User");
        selfAdmin.setEmail("admin@nearbuzz.in");
        selfAdmin.setRole(User.Role.ADMIN);
        selfAdmin.setStatus(User.Status.ACTIVE);

        when(userRepository.findById(adminId)).thenReturn(Optional.of(selfAdmin));

        assertThatThrownBy(() -> adminService.updateUserStatus(adminId, User.Status.SUSPENDED, "admin@nearbuzz.in"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cannot suspend your own");
    }

    @Test
    void createBroadcastDeactivatesPreviousAndLogsAudit() {
        User admin = new User();
        admin.setId(UUID.randomUUID());
        admin.setEmail("admin@nearbuzz.in");

        when(userRepository.findByEmail("admin@nearbuzz.in")).thenReturn(Optional.of(admin));
        when(broadcastRepository.saveAndFlush(any(CampusBroadcast.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateBroadcastRequest request = new CreateBroadcastRequest(
                "Exam Week Notice",
                "Libraries open 24x7.",
                "Students Only",
                "Bholaram Ustad Marg, Indore",
                "Urgent"
        );

        CampusBroadcastResponse res = adminService.createBroadcast(request, "admin@nearbuzz.in");

        verify(broadcastRepository).deactivateAllActive();
        assertThat(res.priority()).isEqualTo("Urgent");
        assertThat(res.active()).isTrue();
        verify(auditLogService).record(
                eq("admin@nearbuzz.in"),
                eq("broadcast"),
                eq("Campus Broadcast"),
                eq("Sent \"Exam Week Notice\" (Urgent) to Students Only in Bholaram Ustad Marg, Indore."),
                any()
        );
    }
}
