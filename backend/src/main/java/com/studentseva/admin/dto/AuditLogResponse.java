package com.studentseva.admin.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Response DTO for an entry in the Moderation Audit Log drawer.
 */
public record AuditLogResponse(
        UUID id,
        String adminEmail,
        String actionType,
        String badge,
        String message,
        UUID targetId,
        Instant createdAt
) {
}
