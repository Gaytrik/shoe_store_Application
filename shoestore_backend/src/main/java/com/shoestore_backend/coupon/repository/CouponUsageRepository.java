package com.shoestore_backend.coupon.repository;

import com.shoestore_backend.coupon.document.CouponUsage;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface CouponUsageRepository extends MongoRepository<CouponUsage, String> {

    long countByCouponIdAndUserId(String couponId, String userId);

    boolean existsByCouponId(String couponId);
    Optional<CouponUsage> findByOrderId(String orderId);
}