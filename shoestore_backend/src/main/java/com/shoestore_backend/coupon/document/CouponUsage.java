package com.shoestore_backend.coupon.document;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "coupon_usages")
@CompoundIndex(def = "{'couponId': 1, 'userId': 1}")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CouponUsage {

    @Id
    private String id;
    private String couponId;
    private String code;
    private String userId;
    private String orderId;
    private double discountAmount;

    @CreatedDate
    private Instant createdAt;
}