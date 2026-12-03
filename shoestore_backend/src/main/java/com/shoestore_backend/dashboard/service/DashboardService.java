package com.shoestore_backend.dashboard.service;

import com.shoestore_backend.category.repository.CategoryRepository;
import com.shoestore_backend.dashboard.dto.DashboardStats;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final int LOW_STOCK_THRESHOLD = 5;

    private final MongoTemplate mongoTemplate;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public DashboardStats stats() {
        long total = count(Criteria.where("isDeleted").is(false));
        long active = count(Criteria.where("isDeleted").is(false)
                .and("status").is(ProductStatus.ACTIVE));
        long low = count(new Criteria().andOperator(
                Criteria.where("isDeleted").is(false),
                Criteria.where("variants").elemMatch(
                        Criteria.where("status").is(VariantStatus.ACTIVE)
                                .and("stock").lte(LOW_STOCK_THRESHOLD))));

        return new DashboardStats(total, active, total - active,
                categoryRepository.count(), low, userRepository.count());
    }

    private long count(Criteria criteria) {
        return mongoTemplate.count(new Query(criteria), Product.class);
    }
}