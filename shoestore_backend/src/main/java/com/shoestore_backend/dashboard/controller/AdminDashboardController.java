package com.shoestore_backend.dashboard.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.dashboard.dto.DashboardStats;
import com.shoestore_backend.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ApiResponse<DashboardStats> stats() {
        return ApiResponse.ok("Dashboard stats fetched", dashboardService.stats());
    }
}