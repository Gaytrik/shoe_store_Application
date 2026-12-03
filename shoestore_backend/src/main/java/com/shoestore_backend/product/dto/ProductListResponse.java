package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.ProductVariant;
import com.shoestore_backend.product.document.VariantStatus;
import java.time.Instant;

public record ProductListResponse(
        String id,
        String name,
        String slug,
        String brand,
        String categoryId,
        Double price,
        Double discountPrice,
        Gender gender,
        ProductStatus status,
        String primaryImageUrl,
        int variantCount,
        int totalStock,
        Instant createdAt) {

    public static ProductListResponse from(Product p) {
        String primary = p.getImages().stream()
                .filter(ProductImage::isPrimary)
                .map(ProductImage::getUrl)
                .findFirst()
                .orElse(p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl());

        int stock = p.getVariants().stream()
                .filter(v -> v.getStatus() == VariantStatus.ACTIVE)
                .mapToInt(ProductVariant::getStock)
                .sum();

        return new ProductListResponse(p.getId(), p.getName(), p.getSlug(), p.getBrand(),
                p.getCategoryId(), p.getPrice(), p.getDiscountPrice(), p.getGender(),
                p.getStatus(), primary, p.getVariants().size(), stock, p.getCreatedAt());
    }
}