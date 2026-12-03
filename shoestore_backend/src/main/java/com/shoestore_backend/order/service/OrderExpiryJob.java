package com.shoestore_backend.order.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrderExpiryJob {

    private final OrderService orderService;

    @Scheduled(fixedDelay = 300_000, initialDelay = 60_000)
    public void run() {
        orderService.expireUnpaidOnlineOrders();
    }
}