package com.shoestore_backend.coupon.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.coupon.dto.AvailableCouponResponse;
import com.shoestore_backend.coupon.service.CouponService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/coupons")
@RequiredArgsConstructor
public class PublicCouponController {

    private final CouponService couponService;

    @GetMapping("/available")
    public ApiResponse<List<AvailableCouponResponse>> available(
            @RequestParam(defaultValue = "0") double cartTotal) {
        return ApiResponse.ok("Available coupons fetched", couponService.available(Math.max(cartTotal, 0)));
    }
}