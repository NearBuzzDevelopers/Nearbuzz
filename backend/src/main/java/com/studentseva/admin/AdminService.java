package com.studentseva.admin;

import com.studentseva.admin.dto.AdminOverviewResponse;
import com.studentseva.admin.dto.AdminUserResponse;
import com.studentseva.admin.dto.AuditLogResponse;
import com.studentseva.admin.dto.CampusBroadcastResponse;
import com.studentseva.admin.dto.CreateBroadcastRequest;
import com.studentseva.businesses.Business;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.businesses.BusinessService;
import com.studentseva.businesses.dto.BusinessResponse;
import com.studentseva.common.exceptions.NotFoundException;
import com.studentseva.reports.ListingReport;
import com.studentseva.reports.ListingReportRepository;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service powering the Admin Control Center: platform metrics, listing oversight,
 * user moderation, audit trail, and campus broadcasts.
 */
@Service
public class AdminService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final BusinessService businessService;
    private final ListingReportRepository reportRepository;
    private final CampusBroadcastRepository broadcastRepository;
    private final ModerationAuditLogService auditLogService;

    public AdminService(
            UserRepository userRepository,
            BusinessRepository businessRepository,
            BusinessService businessService,
            ListingReportRepository reportRepository,
            CampusBroadcastRepository broadcastRepository,
            ModerationAuditLogService auditLogService
    ) {
        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.businessService = businessService;
        this.reportRepository = reportRepository;
        this.broadcastRepository = broadcastRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        return new AdminOverviewResponse(
                userRepository.count(),
                userRepository.countByRole(User.Role.STUDENT),
                userRepository.countByRole(User.Role.VENDOR),
                businessRepository.count(),
                businessRepository.countByVerificationStatus(Business.VerificationStatus.VERIFIED),
                businessRepository.countByVerificationStatus(Business.VerificationStatus.PENDING),
                businessRepository.countByVerificationStatus(Business.VerificationStatus.SUSPENDED),
                reportRepository.countByStatus(ListingReport.Status.OPEN),
                reportRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public List<BusinessResponse> listBusinesses(Business.VerificationStatus status) {
        return businessRepository.findAllWithOwner(status)
                .stream()
                .map(businessService::toBusinessResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> listUsers(User.Role role) {
        List<User> users = role != null
                ? userRepository.findByRoleOrderByCreatedAtDesc(role)
                : userRepository.findAllByOrderByCreatedAtDesc();

        return users.stream()
                .map(this::toAdminUserResponse)
                .toList();
    }

    @Transactional
    public AdminUserResponse updateUserStatus(UUID userId, User.Status status, String currentAdminEmail) {
        if (status != User.Status.ACTIVE && status != User.Status.SUSPENDED) {
            throw new IllegalArgumentException("Admin can only set status to ACTIVE or SUSPENDED.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found with ID: " + userId));

        if (user.getEmail().equalsIgnoreCase(currentAdminEmail) && status == User.Status.SUSPENDED) {
            throw new IllegalArgumentException("You cannot suspend your own currently signed-in admin account.");
        }

        user.setStatus(status);
        User saved = userRepository.saveAndFlush(user);

        if (status == User.Status.SUSPENDED) {
            auditLogService.record(
                    currentAdminEmail,
                    "suspend",
                    "User Suspended",
                    String.format("Suspended account for %s (%s).", saved.getName(), saved.getEmail()),
                    saved.getId()
            );
        } else {
            auditLogService.record(
                    currentAdminEmail,
                    "restore",
                    "User Restored",
                    String.format("Restored account for %s (%s).", saved.getName(), saved.getEmail()),
                    saved.getId()
            );
        }

        return toAdminUserResponse(saved);
    }

    @Transactional
    public AdminUserResponse updateUserRole(UUID userId, User.Role newRole, String currentAdminEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found with ID: " + userId));

        if (user.getEmail().equalsIgnoreCase(currentAdminEmail) && newRole != User.Role.ADMIN) {
            throw new IllegalArgumentException("You cannot remove ADMIN access from your own signed-in account.");
        }

        User.Role oldRole = user.getRole();
        if (oldRole == newRole) {
            return toAdminUserResponse(user);
        }

        user.setRole(newRole);
        User saved = userRepository.saveAndFlush(user);

        auditLogService.record(
                currentAdminEmail,
                "role",
                "Role Updated",
                String.format("Changed %s's role from %s to %s.", saved.getName(), formatRoleLabel(oldRole), formatRoleLabel(newRole)),
                saved.getId()
        );

        return toAdminUserResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> listAuditLogs() {
        return auditLogService.listRecent();
    }

    @Transactional(readOnly = true)
    public CampusBroadcastResponse getActiveBroadcast() {
        return broadcastRepository.findFirstByActiveTrueOrderByCreatedAtDesc()
                .map(this::toBroadcastResponse)
                .orElse(null);
    }

    @Transactional
    public CampusBroadcastResponse createBroadcast(CreateBroadcastRequest request, String currentAdminEmail) {
        User admin = currentAdminEmail != null
                ? userRepository.findByEmail(currentAdminEmail).orElse(null)
                : null;

        broadcastRepository.deactivateAllActive();

        CampusBroadcast broadcast = new CampusBroadcast();
        broadcast.setAdmin(admin);
        broadcast.setTitle(request.title().trim());
        broadcast.setMessage(request.message().trim());
        broadcast.setAudience(request.audience().trim());
        broadcast.setCampus(request.campus().trim());
        String priority = "Urgent".equalsIgnoreCase(request.priority()) ? "Urgent" : "Info";
        broadcast.setPriority(priority);
        broadcast.setActive(true);

        CampusBroadcast saved = broadcastRepository.saveAndFlush(broadcast);

        auditLogService.record(
                currentAdminEmail,
                "broadcast",
                "Campus Broadcast",
                String.format("Sent \"%s\" (%s) to %s in %s.", saved.getTitle(), saved.getPriority(), saved.getAudience(), saved.getCampus()),
                saved.getId()
        );

        return toBroadcastResponse(saved);
    }

    @Transactional
    public void dismissBroadcast(UUID broadcastId, String currentAdminEmail) {
        CampusBroadcast broadcast = broadcastRepository.findById(broadcastId)
                .orElseThrow(() -> new NotFoundException("Broadcast not found with ID: " + broadcastId));

        broadcast.setActive(false);
        broadcastRepository.save(broadcast);

        auditLogService.record(
                currentAdminEmail,
                "dismiss",
                "Broadcast Dismissed",
                String.format("Dismissed active campus broadcast \"%s\".", broadcast.getTitle()),
                broadcast.getId()
        );
    }

    private String formatRoleLabel(User.Role role) {
        return switch (role) {
            case STUDENT -> "Student";
            case VENDOR -> "Shop Owner";
            case ADMIN -> "Admin";
        };
    }

    private CampusBroadcastResponse toBroadcastResponse(CampusBroadcast b) {
        return new CampusBroadcastResponse(
                b.getId(),
                b.getTitle(),
                b.getMessage(),
                b.getAudience(),
                b.getCampus(),
                b.getPriority(),
                b.isActive(),
                b.getCreatedAt()
        );
    }

    private AdminUserResponse toAdminUserResponse(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getRole().name(),
                user.getStatus().name(),
                user.getCreatedAt()
        );
    }
}
