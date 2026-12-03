package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.VariantStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VariantRequest(
        @NotBlank(message = "SKU is required") String sku,
        @NotBlank(message = "Color is required") String color,
        @NotBlank(message = "Size is required") String size,
        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative") Integer stock,
        VariantStatus status) {
}