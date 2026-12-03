package com.shoestore_backend.order.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderItem {
    private String productId;
    private String variantId;
    private String sku;
    private String name;
    private String slug;
    private String imageUrl;
    private String color;
    private String size;
    private double unitPrice;
    private int quantity;
    private double lineTotal;
}