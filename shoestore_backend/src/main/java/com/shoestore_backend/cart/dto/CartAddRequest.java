package com.shoestore_backend.cart.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CartAddRequest(
        @NotBlank(message = "productId is required") String productId,
        @NotBlank(message = "variantId is required") String variantId,
        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Minimum quantity is 1")
        @Max(value = 10, message = "Maximum quantity is 10") Integer quantity) {
}