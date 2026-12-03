package com.shoestore_backend.order.dto;

import com.shoestore_backend.order.document.PaymentMethod;

public record CheckoutRequest(String addressId, String couponCode, PaymentMethod paymentMethod) {
}