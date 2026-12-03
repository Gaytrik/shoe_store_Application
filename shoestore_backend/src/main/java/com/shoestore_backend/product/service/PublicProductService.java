package com.shoestore_backend.product.service;

import com.shoestore_backend.category.document.CategoryStatus;
import com.shoestore_backend.category.repository.CategoryRepository;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.product.dto.PublicProductDetail;
import com.shoestore_backend.product.dto.PublicProductListItem;
import com.shoestore_backend.product.repository.ProductRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PublicProductService {

    private final MongoTemplate mongoTemplate;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public Page<PublicProductListItem> list(String search, String categorySlug, String brand, Gender gender,
                                            String size, String color, Double minPrice, Double maxPrice,
                                            String sort, int page, int pageSize) {
        List<Criteria> f = new ArrayList<>();
        f.add(Criteria.where("isDeleted").is(false));
        f.add(Criteria.where("status").is(ProductStatus.ACTIVE));

        if (search != null && !search.isBlank()) {
            String rx = Pattern.quote(search.trim());
            f.add(new Criteria().orOperator(
                    Criteria.where("name").regex(rx, "i"),
                    Criteria.where("brand").regex(rx, "i")));
        }
        if (categorySlug != null && !categorySlug.isBlank()) {
            var cat = categoryRepository.findBySlug(categorySlug.trim().toLowerCase())
                    .filter(c -> c.getStatus() == CategoryStatus.ACTIVE);
            if (cat.isEmpty()) {
                return Page.empty(PageRequest.of(page, pageSize));
            }
            f.add(Criteria.where("categoryId").is(cat.get().getId()));
        }
        if (brand != null && !brand.isBlank()) {
            f.add(Criteria.where("brand").regex("^" + Pattern.quote(brand.trim()) + "$", "i"));
        }
        if (gender != null) {
            f.add(Criteria.where("gender").is(gender));
        }

        boolean hasSize = size != null && !size.isBlank();
        boolean hasColor = color != null && !color.isBlank();
        if (hasSize || hasColor) {
            Criteria v = Criteria.where("status").is(VariantStatus.ACTIVE).and("stock").gt(0);
            if (hasSize) v = v.and("size").regex("^" + Pattern.quote(size.trim()) + "$", "i");
            if (hasColor) v = v.and("color").regex("^" + Pattern.quote(color.trim()) + "$", "i");
            f.add(Criteria.where("variants").elemMatch(v));
        }

        if (minPrice != null || maxPrice != null) {
            f.add(new Criteria().orOperator(priceRange("discountPrice", minPrice, maxPrice),
                    new Criteria().andOperator(
                            Criteria.where("discountPrice").is(null),
                            priceRange("price", minPrice, maxPrice))));
        }

        Sort order = switch (sort == null ? "newest" : sort) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            default -> Sort.by("createdAt").descending();
        };
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(pageSize, 1), 48), order);

        Query q = new Query(new Criteria().andOperator(f.toArray(new Criteria[0])));
        long total = mongoTemplate.count(q, Product.class);
        List<Product> items = mongoTemplate.find(q.with(pageable), Product.class);
        return new PageImpl<>(items.stream().map(PublicProductListItem::from).toList(), pageable, total);
    }

    public PublicProductDetail getBySlug(String slug) {
        Product p = productRepository
                .findBySlugAndDeletedFalseAndStatus(slug.trim().toLowerCase(), ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
        String categoryName = categoryRepository.findById(p.getCategoryId())
                .map(c -> c.getName()).orElse(null);
        return PublicProductDetail.from(p, categoryName);
    }

    private Criteria priceRange(String field, Double min, Double max) {
        Criteria c = Criteria.where(field);
        if (min != null) c = c.gte(min);
        if (max != null) c = c.lte(max);
        return c;
    }
}