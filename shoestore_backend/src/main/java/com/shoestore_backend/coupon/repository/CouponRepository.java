package com.shoestore_backend.coupon.repository;

import com.shoestore_backend.coupon.document.Coupon;
import com.shoestore_backend.coupon.document.CouponStatus;
import com.shoestore_backend.coupon.document.CouponVisibility;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CouponRepository extends MongoRepository<Coupon, String> {

    Optional<Coupon> findByCode(String code);

    boolean existsByCode(String code);

    List<Coupon> findByStatusAndVisibility(CouponStatus status, CouponVisibility visibility);

}