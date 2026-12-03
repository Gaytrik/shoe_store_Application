package com.shoestore_backend.order.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.order.document.OrderStatus;
import com.shoestore_backend.order.dto.OrderResponse;
import com.shoestore_backend.order.dto.OrderStatusRequest;
import com.shoestore_backend.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    @GetMapping
    public ApiResponse<PageResponse<OrderResponse>> list(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        var result = orderService.adminList(status, PageRequest.of(Math.max(page, 0),
                Math.min(Math.max(size, 1), 50), Sort.by("createdAt").descending()));
        return ApiResponse.ok("Orders fetched", PageResponse.from(result));
    }

    @GetMapping("/{id}")
    public ApiResponse<OrderResponse> get(@PathVariable String id) {
        return ApiResponse.ok("Order fetched", orderService.adminGet(id));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<OrderResponse> status(@PathVariable String id,
                                             @Valid @RequestBody OrderStatusRequest r) {
        return ApiResponse.ok("Order status updated", orderService.adminUpdateStatus(id, r.status()));
    }
}