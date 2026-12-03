package com.shoestore_backend.coupon.dto;

public record DiscountResult(String code, double discount, double finalAmount) {
}