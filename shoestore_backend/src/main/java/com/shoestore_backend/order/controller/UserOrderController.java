package com.shoestore_backend.order.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.order.dto.CheckoutRequest;
import com.shoestore_backend.order.dto.OrderResponse;
import com.shoestore_backend.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user/orders")
@RequiredArgsConstructor
public class UserOrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OrderResponse> place(Authentication a, @RequestBody CheckoutRequest r) {
        return ApiResponse.ok("Order placed successfully", orderService.place(a.getName(), r));
    }

    @GetMapping
    public ApiResponse<PageResponse<OrderResponse>> list(Authentication a,
                                                         @RequestParam(defaultValue = "0") int page,
                                                         @RequestParam(defaultValue = "10") int size) {
        var result = orderService.myOrders(a.getName(), PageRequest.of(Math.max(page, 0),
                Math.min(Math.max(size, 1), 50), Sort.by("createdAt").descending()));
        return ApiResponse.ok("Orders fetched", PageResponse.from(result));
    }

    @GetMapping("/{id}")
    public ApiResponse<OrderResponse> get(Authentication a, @PathVariable String id) {
        return ApiResponse.ok("Order fetched", orderService.myOrder(a.getName(), id));
    }

    @PostMapping("/{id}/cancel")
    public ApiResponse<OrderResponse> cancel(Authentication a, @PathVariable String id) {
        return ApiResponse.ok("Order cancelled", orderService.cancelMine(a.getName(), id));
    }
}