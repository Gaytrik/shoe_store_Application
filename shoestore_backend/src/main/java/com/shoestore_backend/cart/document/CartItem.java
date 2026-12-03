package com.shoestore_backend.cart.document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CartItem {
    private String productId;
    private String variantId;
    private int quantity;
}