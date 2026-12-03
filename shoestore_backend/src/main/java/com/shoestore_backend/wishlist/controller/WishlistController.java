package com.shoestore_backend.wishlist.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.product.dto.PublicProductListItem;
import com.shoestore_backend.wishlist.service.WishlistService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService service;

    @GetMapping
    public ApiResponse<List<PublicProductListItem>> list(Authentication a) {
        return ApiResponse.ok("Wishlist fetched", service.list(a.getName()));
    }

    @PostMapping("/{productId}")
    public ApiResponse<Void> add(Authentication a, @PathVariable String productId) {
        service.add(a.getName(), productId);
        return ApiResponse.ok("Added to wishlist", null);
    }

    @DeleteMapping("/{productId}")
    public ApiResponse<Void> remove(Authentication a, @PathVariable String productId) {
        service.remove(a.getName(), productId);
        return ApiResponse.ok("Removed from wishlist", null);
    }
}