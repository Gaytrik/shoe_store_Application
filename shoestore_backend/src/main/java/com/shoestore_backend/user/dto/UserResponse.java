package com.shoestore_backend.user.dto;

import com.shoestore_backend.user.document.Role;
import com.shoestore_backend.user.document.User;
import com.shoestore_backend.user.document.UserStatus;
import java.time.Instant;

public record UserResponse(
        String id,
        String name,
        String email,
        Role role,
        UserStatus status,
        Instant createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt());
    }
}