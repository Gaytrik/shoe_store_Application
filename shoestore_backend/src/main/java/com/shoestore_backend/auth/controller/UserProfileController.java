package com.shoestore_backend.auth.controller;

import com.shoestore_backend.auth.service.AuthService;
import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserProfileController {

    private final AuthService authService;

    @GetMapping("/profile")
    public ApiResponse<UserResponse> profile(Authentication authentication) {
        return ApiResponse.ok("Profile fetched", authService.me(authentication.getName()));
    }
}