package com.shoestore_backend.coupon.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.coupon.dto.CouponRequest;
import com.shoestore_backend.coupon.dto.CouponResponse;
import com.shoestore_backend.coupon.dto.CouponStatusRequest;
import com.shoestore_backend.coupon.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/coupons")
@RequiredArgsConstructor
public class AdminCouponController {

    private final CouponService couponService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CouponResponse> create(@Valid @RequestBody CouponRequest request) {
        return ApiResponse.ok("Coupon created successfully", couponService.create(request));
    }

    @GetMapping
    public ApiResponse<PageResponse<CouponResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        var result = couponService.list(PageRequest.of(Math.max(page, 0),
                Math.min(Math.max(size, 1), 50), Sort.by("createdAt").descending()));
        return ApiResponse.ok("Coupons fetched successfully", PageResponse.from(result));
    }

    @GetMapping("/{id}")
    public ApiResponse<CouponResponse> get(@PathVariable String id) {
        return ApiResponse.ok("Coupon fetched successfully", couponService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<CouponResponse> update(@PathVariable String id,
                                              @Valid @RequestBody CouponRequest request) {
        return ApiResponse.ok("Coupon updated successfully", couponService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<CouponResponse> status(@PathVariable String id,
                                              @Valid @RequestBody CouponStatusRequest request) {
        return ApiResponse.ok("Coupon status updated", couponService.updateStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        return ApiResponse.ok(couponService.delete(id), null);
    }
}