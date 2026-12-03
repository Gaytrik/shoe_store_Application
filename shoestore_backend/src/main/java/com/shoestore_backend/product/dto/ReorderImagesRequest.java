package com.shoestore_backend.product.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record ReorderImagesRequest(
        @NotEmpty(message = "imageIds is required") List<String> imageIds) {
}