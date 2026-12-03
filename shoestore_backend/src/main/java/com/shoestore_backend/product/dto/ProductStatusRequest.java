package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.ProductStatus;
import jakarta.validation.constraints.NotNull;

public record ProductStatusRequest(
        @NotNull(message = "Status is required") ProductStatus status) {
}