package com.shoestore_backend.coupon.service;

import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.DuplicateResourceException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.coupon.document.Coupon;
import com.shoestore_backend.coupon.document.CouponStatus;
import com.shoestore_backend.coupon.document.CouponType;
import com.shoestore_backend.coupon.document.CouponUsage;
import com.shoestore_backend.coupon.document.CouponVisibility;
import com.shoestore_backend.coupon.dto.AvailableCouponResponse;
import com.shoestore_backend.coupon.dto.CouponRequest;
import com.shoestore_backend.coupon.dto.CouponResponse;
import com.shoestore_backend.coupon.dto.DiscountResult;
import com.shoestore_backend.coupon.repository.CouponRepository;
import com.shoestore_backend.coupon.repository.CouponUsageRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CouponService {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    private final CouponRepository couponRepository;
    private final CouponUsageRepository usageRepository;
    private final MongoTemplate mongoTemplate;

    // ================= Admin =================

    public CouponResponse create(CouponRequest req) {
        validate(req);
        String code = req.code().trim().toUpperCase();
        if (couponRepository.existsByCode(code)) {
            throw new DuplicateResourceException("Coupon code already exists", "COUPON_ALREADY_EXISTS");
        }
        Coupon coupon = Coupon.builder().code(code).status(CouponStatus.ACTIVE).build();
        apply(coupon, req);
        return CouponResponse.from(couponRepository.save(coupon));
    }

    public CouponResponse update(String id, CouponRequest req) {
        validate(req);
        Coupon coupon = findOrThrow(id);
        // code badla nahi jaata (purane orders/usages me wahi code hai)
        apply(coupon, req);
        return CouponResponse.from(couponRepository.save(coupon));
    }

    public Page<CouponResponse> list(Pageable pageable) {
        return couponRepository.findAll(pageable).map(CouponResponse::from);
    }

    public CouponResponse getById(String id) {
        return CouponResponse.from(findOrThrow(id));
    }

    public CouponResponse updateStatus(String id, CouponStatus status) {
        Coupon coupon = findOrThrow(id);
        coupon.setStatus(status);
        return CouponResponse.from(couponRepository.save(coupon));
    }

    /** Use ho chuka coupon delete nahi hota, INACTIVE ho jata hai. */
    public String delete(String id) {
        Coupon coupon = findOrThrow(id);
        if (coupon.getUsedCount() > 0 || usageRepository.existsByCouponId(id)) {
            coupon.setStatus(CouponStatus.INACTIVE);
            couponRepository.save(coupon);
            return "Coupon is already used, so it was deactivated instead of deleted";
        }
        couponRepository.delete(coupon);
        return "Coupon deleted successfully";
    }

    // ================= Public: available offers =================

    public List<AvailableCouponResponse> available(double cartTotal) {
        LocalDate today = today();
        return couponRepository.findByStatusAndVisibility(CouponStatus.ACTIVE, CouponVisibility.PUBLIC)
                .stream()
                .filter(c -> isInDateRange(c, today) && hasUsageLeft(c))
                .sorted(Comparator.comparing(Coupon::getEndDate))
                .map(c -> toAvailable(c, cartTotal))
                .toList();
    }

    private AvailableCouponResponse toAvailable(Coupon c, double cartTotal) {
        boolean eligible = true;
        String reason = null;
        if (cartTotal > 0 && cartTotal < c.getMinOrderAmount()) {
            eligible = false;
            reason = "Add Rs " + Math.ceil(c.getMinOrderAmount() - cartTotal) + " more to use this coupon";
        }
        return new AvailableCouponResponse(c.getCode(), c.getTitle(), c.getDescription(), c.getType(),
                c.getValue(), c.getMaxDiscount(), c.getMinOrderAmount(), c.getEndDate(),
                c.isFirstOrderOnly(), eligible, reason);
    }

    // ================= Checkout ke liye (Phase 7-8 me use hoga) =================

    /**
     * Coupon validate karke discount nikalta hai.
     * @param userId             login user ki id (null ho to per-user check skip)
     * @param isFirstOrder       user ke koi purane orders nahi hain (orders module se aayega)
     */
    public DiscountResult calculateDiscount(String code, String userId, double cartTotal, boolean isFirstOrder) {
        Coupon c = couponRepository.findByCode(code.trim().toUpperCase())
                .orElseThrow(() -> new BadRequestException("Invalid coupon code", "COUPON_INVALID"));

        LocalDate today = today();
        if (c.getStatus() != CouponStatus.ACTIVE) {
            throw new BadRequestException("Coupon is not available", "COUPON_INACTIVE");
        }
        if (today.isBefore(c.getStartDate())) {
            throw new BadRequestException("Coupon has not started yet", "COUPON_NOT_STARTED");
        }
        if (today.isAfter(c.getEndDate())) {
            throw new BadRequestException("Coupon has expired", "COUPON_EXPIRED");
        }
        if (!hasUsageLeft(c)) {
            throw new BadRequestException("Coupon usage limit reached", "COUPON_LIMIT_REACHED");
        }
        if (cartTotal < c.getMinOrderAmount()) {
            throw new BadRequestException("Minimum order Rs " + c.getMinOrderAmount() + " required",
                    "COUPON_MIN_ORDER");
        }
        if (c.isFirstOrderOnly() && !isFirstOrder) {
            throw new BadRequestException("This coupon is only for your first order", "COUPON_FIRST_ORDER_ONLY");
        }
        if (userId != null && usageRepository.countByCouponIdAndUserId(c.getId(), userId) >= c.getPerUserLimit()) {
            throw new BadRequestException("You have already used this coupon", "COUPON_ALREADY_USED");
        }

        double discount = c.getType() == CouponType.PERCENT
                ? cartTotal * c.getValue() / 100.0
                : c.getValue();
        if (c.getType() == CouponType.PERCENT && c.getMaxDiscount() != null) {
            discount = Math.min(discount, c.getMaxDiscount());
        }
        discount = Math.min(discount, cartTotal);
        discount = Math.round(discount * 100.0) / 100.0;

        return new DiscountResult(c.getCode(), discount, Math.round((cartTotal - discount) * 100.0) / 100.0);
    }

    /** Order place hone par call hoga: usedCount safely badhata hai aur usage record karta hai. */
    public void redeem(String code, String userId, String orderId, double discountAmount) {
        Coupon c = couponRepository.findByCode(code.trim().toUpperCase())
                .orElseThrow(() -> new BadRequestException("Invalid coupon code", "COUPON_INVALID"));

        Criteria criteria = Criteria.where("_id").is(c.getId());
        if (c.getTotalUsageLimit() != null) {
            criteria = criteria.and("usedCount").lt(c.getTotalUsageLimit());   // race condition se bachav
        }
        var result = mongoTemplate.updateFirst(new Query(criteria), new Update().inc("usedCount", 1), Coupon.class);
        if (result.getModifiedCount() == 0) {
            throw new BadRequestException("Coupon usage limit reached", "COUPON_LIMIT_REACHED");
        }
        usageRepository.save(CouponUsage.builder()
                .couponId(c.getId()).code(c.getCode()).userId(userId)
                .orderId(orderId).discountAmount(discountAmount).build());
    }

    // ================= helpers =================

    private void apply(Coupon c, CouponRequest r) {
        c.setTitle(r.title().trim());
        c.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
        c.setType(r.type());
        c.setValue(r.value());
        c.setMaxDiscount(r.type() == CouponType.PERCENT ? r.maxDiscount() : null);
        c.setMinOrderAmount(r.minOrderAmount() == null ? 0 : r.minOrderAmount());
        c.setStartDate(r.startDate());
        c.setEndDate(r.endDate());
        c.setTotalUsageLimit(r.totalUsageLimit());
        c.setPerUserLimit(r.perUserLimit() == null ? 1 : r.perUserLimit());
        c.setFirstOrderOnly(Boolean.TRUE.equals(r.firstOrderOnly()));
        c.setVisibility(r.visibility() == null ? CouponVisibility.PUBLIC : r.visibility());
    }

    private void validate(CouponRequest r) {
        if (r.endDate().isBefore(r.startDate())) {
            throw new BadRequestException("End date cannot be before start date", "INVALID_DATE_RANGE");
        }
        if (r.type() == CouponType.PERCENT && r.value() > 100) {
            throw new BadRequestException("Percent value cannot be more than 100", "INVALID_PERCENT");
        }
        if (r.type() == CouponType.FLAT && r.minOrderAmount() != null && r.value() > r.minOrderAmount()
                && r.minOrderAmount() > 0) {
            throw new BadRequestException("Flat discount cannot be more than minimum order amount",
                    "INVALID_FLAT_VALUE");
        }
    }

    private boolean isInDateRange(Coupon c, LocalDate today) {
        return !today.isBefore(c.getStartDate()) && !today.isAfter(c.getEndDate());
    }

    private boolean hasUsageLeft(Coupon c) {
        return c.getTotalUsageLimit() == null || c.getUsedCount() < c.getTotalUsageLimit();
    }

    private LocalDate today() {
        return LocalDate.now(IST);
    }

    private Coupon findOrThrow(String id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found", "COUPON_NOT_FOUND"));
    }

    public void release(String orderId) {
        usageRepository.findByOrderId(orderId).ifPresent(u -> {
            mongoTemplate.updateFirst(
                    new Query(Criteria.where("_id").is(u.getCouponId()).and("usedCount").gt(0)),
                    new Update().inc("usedCount", -1), Coupon.class);
            usageRepository.delete(u);
        });
    }
}