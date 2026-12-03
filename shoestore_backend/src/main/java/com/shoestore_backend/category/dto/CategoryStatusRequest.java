package com.shoestore_backend.category.dto;


import com.shoestore_backend.category.document.CategoryStatus;
import jakarta.validation.constraints.NotNull;

public record CategoryStatusRequest(
        @NotNull(message = "Status is required") CategoryStatus status) {
}