package com.shoestore_backend.auth.dto;

import com.shoestore_backend.user.dto.UserResponse;

public record LoginResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
}