package com.shoestore_backend.coupon.dto;

import com.shoestore_backend.coupon.document.CouponType;
import com.shoestore_backend.coupon.document.CouponVisibility;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CouponRequest(
        @NotBlank(message = "Code is required")
        @Size(min = 3, max = 30, message = "Code must be 3 to 30 characters")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Code can have only letters, numbers, - and _")
        String code,

        @NotBlank(message = "Title is required")
        @Size(max = 100, message = "Title max 100 characters")
        String title,

        @Size(max = 300, message = "Description max 300 characters")
        String description,

        @NotNull(message = "Type is required") CouponType type,

        @NotNull(message = "Value is required")
        @DecimalMin(value = "0.01", message = "Value must be greater than 0")
        Double value,

        @DecimalMin(value = "0.01", message = "Max discount must be greater than 0")
        Double maxDiscount,

        @DecimalMin(value = "0.0", message = "Min order cannot be negative")
        Double minOrderAmount,

        @NotNull(message = "Start date is required") LocalDate startDate,
        @NotNull(message = "End date is required") LocalDate endDate,

        @Min(value = 1, message = "Total usage limit must be at least 1")
        Integer totalUsageLimit,

        @Min(value = 1, message = "Per user limit must be at least 1")
        Integer perUserLimit,

        Boolean firstOrderOnly,
        CouponVisibility visibility) {
}