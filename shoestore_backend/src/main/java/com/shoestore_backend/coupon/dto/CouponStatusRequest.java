package com.shoestore_backend.coupon.dto;

import com.shoestore_backend.coupon.document.CouponStatus;
import jakarta.validation.constraints.NotNull;

public record CouponStatusRequest(@NotNull(message = "Status is required") CouponStatus status) {
}
