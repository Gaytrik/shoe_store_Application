package com.shoestore_backend.cart.controller;

import com.shoestore_backend.cart.dto.CartAddRequest;
import com.shoestore_backend.cart.dto.CartResponse;
import com.shoestore_backend.cart.dto.CartUpdateRequest;
import com.shoestore_backend.cart.service.CartService;
import com.shoestore_backend.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ApiResponse<CartResponse> get(Authentication a) {
        return ApiResponse.ok("Cart fetched", cartService.get(a.getName()));
    }

    @PostMapping("/items")
    public ApiResponse<CartResponse> add(Authentication a, @Valid @RequestBody CartAddRequest r) {
        return ApiResponse.ok("Added to cart", cartService.add(a.getName(), r));
    }

    @PutMapping("/items/{variantId}")
    public ApiResponse<CartResponse> update(Authentication a, @PathVariable String variantId,
                                            @Valid @RequestBody CartUpdateRequest r) {
        return ApiResponse.ok("Cart updated", cartService.update(a.getName(), variantId, r.quantity()));
    }

    @DeleteMapping("/items/{variantId}")
    public ApiResponse<CartResponse> remove(Authentication a, @PathVariable String variantId) {
        return ApiResponse.ok("Item removed", cartService.remove(a.getName(), variantId));
    }

    @DeleteMapping
    public ApiResponse<CartResponse> clear(Authentication a) {
        return ApiResponse.ok("Cart cleared", cartService.clear(a.getName()));
    }
}