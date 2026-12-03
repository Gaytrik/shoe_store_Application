package com.shoestore_backend.product.dto;

import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.VariantStatus;
import java.util.List;

public record PublicProductDetail(
        String id, String name, String slug, String brand, String categoryId, String categoryName,
        String description, Double price, Double discountPrice, Integer discountPercent, Gender gender,
        List<Img> images, List<Var> variants) {

    public record Img(String id, String url, String angle, int position, boolean primary, String altText) {}

    public record Var(String id, String sku, String color, String size, int stock, boolean inStock) {}

    public static PublicProductDetail from(Product p, String categoryName) {
        List<Img> imgs = p.getImages().stream()
                .map(i -> new Img(i.getId(), i.getUrl(), i.getAngle() == null ? null : i.getAngle().name(),
                        i.getPosition(), i.isPrimary(), i.getAltText()))
                .toList();
        List<Var> vars = p.getVariants().stream()
                .filter(v -> v.getStatus() == VariantStatus.ACTIVE)
                .map(v -> new Var(v.getId(), v.getSku(), v.getColor(), v.getSize(), v.getStock(), v.getStock() > 0))
                .toList();
        Integer percent = null;
        if (p.getDiscountPrice() != null && p.getPrice() > 0 && p.getDiscountPrice() < p.getPrice()) {
            percent = (int) Math.round((p.getPrice() - p.getDiscountPrice()) * 100.0 / p.getPrice());
        }
        return new PublicProductDetail(p.getId(), p.getName(), p.getSlug(), p.getBrand(), p.getCategoryId(),
                categoryName, p.getDescription(), p.getPrice(), p.getDiscountPrice(), percent, p.getGender(),
                imgs, vars);
    }
}