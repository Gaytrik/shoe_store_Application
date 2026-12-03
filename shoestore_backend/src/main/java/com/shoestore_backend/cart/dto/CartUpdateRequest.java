package com.shoestore_backend.cart.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CartUpdateRequest(
        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Minimum quantity is 1")
        @Max(value = 10, message = "Maximum quantity is 10") Integer quantity) {
}