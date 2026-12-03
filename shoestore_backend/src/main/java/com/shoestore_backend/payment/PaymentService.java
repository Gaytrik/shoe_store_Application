package com.shoestore_backend.payment;

import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.order.document.Order;
import com.shoestore_backend.order.document.OrderStatus;
import com.shoestore_backend.order.document.PaymentMethod;
import com.shoestore_backend.order.document.PaymentStatus;
import com.shoestore_backend.order.dto.OrderResponse;
import com.shoestore_backend.order.repository.OrderRepository;
import com.shoestore_backend.payment.dto.PaymentInit;
import com.shoestore_backend.payment.dto.PaymentVerifyRequest;
import com.shoestore_backend.user.repository.UserRepository;
import com.shoestore_backend.user.service.CurrentUserService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderRepository orderRepository;
    private final RazorpayClient razorpay;
    private final CurrentUserService currentUser;
    private final UserRepository userRepository;

    public PaymentInit create(String email, String orderId) {
        Order o = mine(email, orderId);
        if (o.getPaymentMethod() != PaymentMethod.ONLINE) {
            throw new BadRequestException("This is not an online payment order", "NOT_ONLINE_ORDER");
        }
        if (o.getStatus() != OrderStatus.PLACED || o.getPaymentStatus() == PaymentStatus.PAID) {
            throw new BadRequestException("Payment not required for this order", "PAYMENT_NOT_REQUIRED");
        }
        if (o.getRazorpayOrderId() == null) {
            o.setRazorpayOrderId(razorpay.createOrder(Math.round(o.getTotal() * 100), o.getOrderNumber()));
        }
        o.setPaymentStatus(PaymentStatus.PENDING);
        orderRepository.save(o);

        String name = userRepository.findByEmail(email).map(u -> u.getName()).orElse("");
        return new PaymentInit(razorpay.getKeyId(), o.getRazorpayOrderId(), Math.round(o.getTotal() * 100),
                "INR", o.getOrderNumber(), name, email);
    }

    public OrderResponse verify(String email, PaymentVerifyRequest r) {
        Order o = mine(email, r.orderId());
        if (o.getPaymentStatus() == PaymentStatus.PAID) {
            return OrderResponse.from(o);   // double call safe
        }
        if (o.getRazorpayOrderId() == null || !o.getRazorpayOrderId().equals(r.razorpayOrderId())) {
            throw new BadRequestException("Payment does not match this order", "PAYMENT_MISMATCH");
        }
        if (!razorpay.verifyPayment(r.razorpayOrderId(), r.razorpayPaymentId(), r.razorpaySignature())) {
            throw new BadRequestException("Payment verification failed", "PAYMENT_SIGNATURE_INVALID");
        }
        if (o.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order was cancelled. Refund will be processed if money was debited",
                    "ORDER_CANCELLED");
        }
        return OrderResponse.from(markPaid(o, r.razorpayPaymentId()));
    }

    /** Webhook: browser band ho jaye tab bhi payment record ho jati hai. */
    @SuppressWarnings("unchecked")
    public void webhook(String rawBody, String signature) {
        if (!razorpay.verifyWebhook(rawBody, signature)) {
            throw new BadRequestException("Invalid webhook signature", "WEBHOOK_SIGNATURE_INVALID");
        }
        Map<String, Object> root = JsonParserFactory.getJsonParser().parseMap(rawBody);
        String event = String.valueOf(root.get("event"));
        Map<String, Object> payload = (Map<String, Object>) root.get("payload");
        if (payload == null || payload.get("payment") == null) {
            return;
        }
        Map<String, Object> entity = (Map<String, Object>) ((Map<String, Object>) payload.get("payment")).get("entity");
        String rzpOrderId = (String) entity.get("order_id");
        String paymentId = (String) entity.get("id");

        orderRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(o -> {
            if ("payment.captured".equals(event) && o.getPaymentStatus() != PaymentStatus.PAID
                    && o.getStatus() != OrderStatus.CANCELLED) {
                markPaid(o, paymentId);
            } else if ("payment.failed".equals(event) && o.getPaymentStatus() == PaymentStatus.PENDING) {
                o.setPaymentStatus(PaymentStatus.FAILED);
                orderRepository.save(o);
            }
        });
    }

    private Order markPaid(Order o, String paymentId) {
        o.setPaymentStatus(PaymentStatus.PAID);
        o.setRazorpayPaymentId(paymentId);
        return orderRepository.save(o);
    }

    private Order mine(String email, String orderId) {
        return orderRepository.findByIdAndUserId(orderId, currentUser.id(email))
                .orElseThrow(() -> new ResourceNotFoundException("Order not found", "ORDER_NOT_FOUND"));
    }
}