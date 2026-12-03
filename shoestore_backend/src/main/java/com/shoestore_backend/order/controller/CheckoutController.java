package com.shoestore_backend.order.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.order.dto.CheckoutPreview;
import com.shoestore_backend.order.dto.CheckoutRequest;
import com.shoestore_backend.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user/checkout")
@RequiredArgsConstructor
public class CheckoutController {

    private final OrderService orderService;

    @PostMapping("/preview")
    public ApiResponse<CheckoutPreview> preview(Authentication a, @RequestBody CheckoutRequest r) {
        return ApiResponse.ok("Checkout preview", orderService.preview(a.getName(), r.couponCode()));
    }
}