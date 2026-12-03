package com.shoestore_backend.user.service;

import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.user.document.User;
import com.shoestore_backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;

    /** JWT me email hota hai, usse user ki id nikalta hai. */
    public String id(String email) {
        return userRepository.findByEmail(email).map(User::getId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found", "USER_NOT_FOUND"));
    }
}