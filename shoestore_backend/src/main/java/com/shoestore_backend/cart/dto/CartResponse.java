package com.shoestore_backend.cart.dto;

import java.util.List;

public record CartResponse(List<Item> items, int totalItems, double subtotal) {

    public record Item(String productId, String variantId, String name, String slug, String imageUrl,
                       String color, String size, double unitPrice, int quantity, int stock,
                       boolean available, double lineTotal) {}
}