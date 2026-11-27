package com.studentseva.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request payload for creating a platform-wide Campus Broadcast notice.
 */
public record CreateBroadcastRequest(
        @NotBlank(message = "Announcement title is required")
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,

        @NotBlank(message = "Broadcast message is required")
        @Size(max = 2000, message = "Message must not exceed 2000 characters")
        String message,

        @NotBlank(message = "Audience is required")
        String audience,

        @NotBlank(message = "Campus area is required")
        String campus,

        String priority
) {
}
