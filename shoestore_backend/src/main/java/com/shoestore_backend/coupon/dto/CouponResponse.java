package com.shoestore_backend.coupon.dto;

import com.shoestore_backend.coupon.document.Coupon;
import com.shoestore_backend.coupon.document.CouponStatus;
import com.shoestore_backend.coupon.document.CouponType;
import com.shoestore_backend.coupon.document.CouponVisibility;
import java.time.LocalDate;

public record CouponResponse(
        String id, String code, String title, String description,
        CouponType type, double value, Double maxDiscount, double minOrderAmount,
        LocalDate startDate, LocalDate endDate,
        Integer totalUsageLimit, int usedCount, int perUserLimit,
        boolean firstOrderOnly, CouponVisibility visibility, CouponStatus status) {

    public static CouponResponse from(Coupon c) {
        return new CouponResponse(c.getId(), c.getCode(), c.getTitle(), c.getDescription(),
                c.getType(), c.getValue(), c.getMaxDiscount(), c.getMinOrderAmount(),
                c.getStartDate(), c.getEndDate(), c.getTotalUsageLimit(), c.getUsedCount(),
                c.getPerUserLimit(), c.isFirstOrderOnly(), c.getVisibility(), c.getStatus());
    }
}