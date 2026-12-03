package com.shoestore_backend.payment.dto;
public record PaymentInit(String keyId, String razorpayOrderId, long amount, String currency,
                          String orderNumber, String name, String email) {}