package com.shoestore_backend.order.repository;

import com.shoestore_backend.order.document.Order;
import com.shoestore_backend.order.document.OrderStatus;
import com.shoestore_backend.order.document.PaymentMethod;
import com.shoestore_backend.order.document.PaymentStatus;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OrderRepository extends MongoRepository<Order, String> {

    Page<Order> findByUserId(String userId, Pageable pageable);

    Optional<Order> findByIdAndUserId(String id, String userId);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    boolean existsByUserIdAndStatusNot(String userId, OrderStatus status);

    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);

    List<Order> findByPaymentMethodAndPaymentStatusInAndStatusAndCreatedAtBefore(
            PaymentMethod method, Collection<PaymentStatus> paymentStatuses,
            OrderStatus status, Instant before);
}