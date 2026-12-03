package com.shoestore_backend.order.dto;

import java.util.List;

public record CheckoutPreview(
        List<Line> items, double subtotal, double discount, double deliveryCharge, double total,
        String couponCode, String couponMessage, boolean hasUnavailable, double freeDeliveryAbove) {

    public record Line(String productId, String variantId, String sku, String name, String slug,
                       String imageUrl, String color, String size, double unitPrice, int quantity,
                       int stock, boolean available, String problem, double lineTotal) {}
}