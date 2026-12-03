package com.shoestore_backend.order.dto;

import com.shoestore_backend.order.document.Order;
import com.shoestore_backend.order.document.OrderItem;
import com.shoestore_backend.order.document.OrderStatus;
import com.shoestore_backend.order.document.PaymentMethod;
import com.shoestore_backend.order.document.PaymentStatus;
import com.shoestore_backend.order.document.ShippingAddress;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        String id, String orderNumber, String userEmail, OrderStatus status,
        PaymentMethod paymentMethod, PaymentStatus paymentStatus,
        List<OrderItem> items, ShippingAddress shippingAddress,
        double subtotal, double discount, String couponCode, double deliveryCharge, double total,
        Instant createdAt, Instant updatedAt) {

    public static OrderResponse from(Order o) {
        return new OrderResponse(o.getId(), o.getOrderNumber(), o.getUserEmail(), o.getStatus(),
                o.getPaymentMethod(), o.getPaymentStatus(), o.getItems(), o.getShippingAddress(),
                o.getSubtotal(), o.getDiscount(), o.getCouponCode(), o.getDeliveryCharge(), o.getTotal(),
                o.getCreatedAt(), o.getUpdatedAt());
    }
}