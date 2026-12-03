package com.shoestore_backend.auth.service;

import com.shoestore_backend.auth.dto.LoginRequest;
import com.shoestore_backend.auth.dto.LoginResponse;
import com.shoestore_backend.auth.dto.RegisterRequest;
import com.shoestore_backend.auth.security.JwtService;
import com.shoestore_backend.common.exception.DuplicateResourceException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.user.document.Role;
import com.shoestore_backend.user.document.User;
import com.shoestore_backend.user.document.UserStatus;
import com.shoestore_backend.user.dto.UserResponse;
import com.shoestore_backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LoginResponse adminLogin(LoginRequest req) {
        return login(req, Role.ADMIN);
    }

    public LoginResponse userLogin(LoginRequest req) {
        return login(req, Role.USER);
    }

    public LoginResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Email is already registered", "EMAIL_ALREADY_EXISTS");
        }
        User saved = userRepository.save(User.builder()
                .name(req.name().trim())
                .email(email)
                .password(passwordEncoder.encode(req.password()))
                .role(Role.USER)                 // register se hamesha USER, admin nahi
                .status(UserStatus.ACTIVE)
                .build());
        return tokenResponse(saved);
    }

    public UserResponse me(String email) {
        return userRepository.findByEmail(email)
                .map(UserResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User not found", "USER_NOT_FOUND"));
    }

    private LoginResponse login(LoginRequest req, Role expectedRole) {
        User user = userRepository.findByEmail(req.email().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid"));

        if (!passwordEncoder.matches(req.password(), user.getPassword())
                || user.getRole() != expectedRole
                || user.getStatus() != UserStatus.ACTIVE) {
            throw new BadCredentialsException("Invalid");
        }
        return tokenResponse(user);
    }

    private LoginResponse tokenResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return new LoginResponse(token, "Bearer", jwtService.getExpirationMs(), UserResponse.from(user));
    }
}