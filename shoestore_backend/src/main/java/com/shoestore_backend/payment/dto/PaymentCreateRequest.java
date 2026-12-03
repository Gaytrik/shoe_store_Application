package com.shoestore_backend.payment.dto;
import jakarta.validation.constraints.NotBlank;
public record PaymentCreateRequest(@NotBlank String orderId) {}