package com.shoestore_backend.payment;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.order.dto.OrderResponse;
import com.shoestore_backend.payment.dto.PaymentCreateRequest;
import com.shoestore_backend.payment.dto.PaymentInit;
import com.shoestore_backend.payment.dto.PaymentVerifyRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/api/v1/user/payments/create")
    public ApiResponse<PaymentInit> create(Authentication a, @Valid @RequestBody PaymentCreateRequest r) {
        return ApiResponse.ok("Payment started", paymentService.create(a.getName(), r.orderId()));
    }

    @PostMapping("/api/v1/user/payments/verify")
    public ApiResponse<OrderResponse> verify(Authentication a, @Valid @RequestBody PaymentVerifyRequest r) {
        return ApiResponse.ok("Payment verified", paymentService.verify(a.getName(), r));
    }

    @PostMapping("/api/v1/payments/razorpay/webhook")
    public ApiResponse<Void> webhook(@RequestBody String rawBody,
                                     @RequestHeader("X-Razorpay-Signature") String signature) {
        paymentService.webhook(rawBody, signature);
        return ApiResponse.ok("OK", null);
    }
}