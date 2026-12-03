package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.ProductVariant;
import java.time.Instant;
import java.util.List;

public record ProductDetailResponse(
        String id,
        String name,
        String slug,
        String brand,
        String categoryId,
        String description,
        Double price,
        Double discountPrice,
        Gender gender,
        List<ProductImage> images,
        List<ProductVariant> variants,
        ProductStatus status,
        Instant createdAt,
        Instant updatedAt) {

    public static ProductDetailResponse from(Product p) {
        return new ProductDetailResponse(p.getId(), p.getName(), p.getSlug(), p.getBrand(),
                p.getCategoryId(), p.getDescription(), p.getPrice(), p.getDiscountPrice(),
                p.getGender(), p.getImages(), p.getVariants(), p.getStatus(),
                p.getCreatedAt(), p.getUpdatedAt());
    }
}