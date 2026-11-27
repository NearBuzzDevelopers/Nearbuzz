package com.studentseva.admin;

import com.studentseva.admin.dto.AuditLogResponse;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Shared service for recording and querying chronological admin moderation actions.
 */
@Service
public class ModerationAuditLogService {

    private final ModerationAuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public ModerationAuditLogService(
            ModerationAuditLogRepository auditLogRepository,
            UserRepository userRepository
    ) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void record(String adminEmail, String actionType, String badge, String message, UUID targetId) {
        User admin = adminEmail != null
                ? userRepository.findByEmail(adminEmail).orElse(null)
                : null;

        ModerationAuditLog entry = new ModerationAuditLog();
        entry.setAdmin(admin);
        entry.setAdminEmail(adminEmail);
        entry.setActionType(actionType);
        entry.setBadge(badge);
        entry.setMessage(message);
        entry.setTargetId(targetId);
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> listRecent() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc()
                .stream()
                .map(e -> new AuditLogResponse(
                        e.getId(),
                        e.getAdminEmail(),
                        e.getActionType(),
                        e.getBadge(),
                        e.getMessage(),
                        e.getTargetId(),
                        e.getCreatedAt()
                ))
                .toList();
    }
}
