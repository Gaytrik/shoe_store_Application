package com.shoestore_backend.coupon.document;

import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "coupons")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Coupon {

    @Id
    private String id;

    @Indexed(unique = true)
    private String code;              // hamesha UPPERCASE

    private String title;
    private String description;

    private CouponType type;
    private double value;             // PERCENT me 1-100, FLAT me rupees
    private Double maxDiscount;       // sirf PERCENT me (optional)
    private double minOrderAmount;

    private LocalDate startDate;
    private LocalDate endDate;

    private Integer totalUsageLimit;  // null = unlimited
    private int usedCount;
    private int perUserLimit;         // kam se kam 1
    private boolean firstOrderOnly;

    @Indexed
    @Builder.Default
    private CouponVisibility visibility = CouponVisibility.PUBLIC;

    @Indexed
    @Builder.Default
    private CouponStatus status = CouponStatus.ACTIVE;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}