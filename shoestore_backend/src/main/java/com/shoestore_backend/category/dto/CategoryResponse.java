package com.shoestore_backend.category.dto;

import com.shoestore_backend.category.document.Category;
import com.shoestore_backend.category.document.CategoryStatus;
import java.time.Instant;

public record CategoryResponse(
        String id,
        String name,
        String slug,
        CategoryStatus status,
        Instant createdAt,
        Instant updatedAt) {

    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getSlug(),
                c.getStatus(), c.getCreatedAt(), c.getUpdatedAt());
    }
}