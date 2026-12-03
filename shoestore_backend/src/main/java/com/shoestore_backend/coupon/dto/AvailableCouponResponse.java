package com.shoestore_backend.coupon.dto;

import com.shoestore_backend.coupon.document.CouponType;
import java.time.LocalDate;

public record AvailableCouponResponse(
        String code, String title, String description,
        CouponType type, double value, Double maxDiscount, double minOrderAmount,
        LocalDate validTill, boolean firstOrderOnly,
        boolean eligible, String reason) {
}