package com.studentseva.admin.dto;

import com.studentseva.users.User;
import jakarta.validation.constraints.NotNull;

/**
 * Request body for switching a user's platform role (STUDENT, VENDOR, ADMIN).
 */
public record UpdateUserRoleRequest(
        @NotNull(message = "Role is required (STUDENT, VENDOR, or ADMIN)")
        User.Role role
) {
}
