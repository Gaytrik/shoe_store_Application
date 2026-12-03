package com.shoestore_backend.dashboard.dto;

public record DashboardStats(
        long totalProducts,
        long activeProducts,
        long inactiveProducts,
        long totalCategories,
        long lowStockProducts,
        long totalUsers) {
}