package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.VariantStatus;

public record PublicProductListItem(
        String id, String name, String slug, String brand, Gender gender,
        Double price, Double discountPrice, Integer discountPercent,
        String imageUrl, String hoverImageUrl, boolean inStock) {

    public static PublicProductListItem from(Product p) {
        String primary = p.getImages().stream().filter(ProductImage::isPrimary)
                .map(ProductImage::getUrl).findFirst()
                .orElse(p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl());
        String hover = p.getImages().stream().filter(i -> !i.isPrimary())
                .map(ProductImage::getUrl).findFirst().orElse(null);
        boolean inStock = p.getVariants().stream()
                .anyMatch(v -> v.getStatus() == VariantStatus.ACTIVE && v.getStock() > 0);
        Integer percent = null;
        if (p.getDiscountPrice() != null && p.getPrice() > 0 && p.getDiscountPrice() < p.getPrice()) {
            percent = (int) Math.round((p.getPrice() - p.getDiscountPrice()) * 100.0 / p.getPrice());
        }
        return new PublicProductListItem(p.getId(), p.getName(), p.getSlug(), p.getBrand(),
                p.getGender(), p.getPrice(), p.getDiscountPrice(), percent, primary, hover, inStock);
    }
}