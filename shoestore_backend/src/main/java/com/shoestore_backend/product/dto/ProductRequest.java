package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.Gender;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 3, max = 150, message = "Name must be 3 to 150 characters")
        String name,

        @NotBlank(message = "Brand is required")
        String brand,

        @NotBlank(message = "Category is required")
        String categoryId,

        @NotBlank(message = "Description is required")
        String description,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        Double price,

        @DecimalMin(value = "0.0", message = "Discount price cannot be negative")
        Double discountPrice,

        @NotNull(message = "Gender is required")
        Gender gender) {
}