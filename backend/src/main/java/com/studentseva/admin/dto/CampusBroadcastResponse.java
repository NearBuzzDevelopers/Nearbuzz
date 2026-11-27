package com.studentseva.admin.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Response DTO representing an official Campus Broadcast notice.
 */
public record CampusBroadcastResponse(
        UUID id,
        String title,
        String message,
        String audience,
        String campus,
        String priority,
        boolean active,
        Instant createdAt
) {
}
