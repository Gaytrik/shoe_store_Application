package com.shoestore_backend.order.dto;

import com.shoestore_backend.order.document.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull(message = "Status is required") OrderStatus status) {
}