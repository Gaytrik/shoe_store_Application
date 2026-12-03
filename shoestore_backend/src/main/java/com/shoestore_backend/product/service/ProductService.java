package com.shoestore_backend.product.service;

import com.shoestore_backend.category.document.Category;
import com.shoestore_backend.category.repository.CategoryRepository;
import com.shoestore_backend.cloudinary.CloudinaryService;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.DuplicateResourceException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.dto.ProductListResponse;
import com.shoestore_backend.product.dto.ProductRequest;
import com.shoestore_backend.product.repository.ProductRepository;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final MongoTemplate mongoTemplate;
    
    private final CloudinaryService cloudinaryService;

    public ProductDetailResponse create(ProductRequest req) {
        validate(req);
        String name = req.name().trim();
        String slug = toSlug(name);

        if (productRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException("Product already exists", "PRODUCT_ALREADY_EXISTS");
        }

        Product saved = productRepository.save(Product.builder()
                .name(name)
                .slug(slug)
                .brand(req.brand().trim())
                .categoryId(req.categoryId())
                .description(req.description().trim())
                .price(req.price())
                .discountPrice(req.discountPrice())
                .gender(req.gender())
                .status(ProductStatus.INACTIVE)
                .build());
        return ProductDetailResponse.from(saved);
    }

    public Page<ProductListResponse> list(String search, String categoryId, ProductStatus status,
                                          Pageable pageable) {
        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("isDeleted").is(false));

        if (search != null && !search.isBlank()) {
            String regex = Pattern.quote(search.trim());
            filters.add(new Criteria().orOperator(
                    Criteria.where("name").regex(regex, "i"),
                    Criteria.where("brand").regex(regex, "i")));
        }
        if (categoryId != null && !categoryId.isBlank()) {
            filters.add(Criteria.where("categoryId").is(categoryId));
        }
        if (status != null) {
            filters.add(Criteria.where("status").is(status));
        }

        Query query = new Query(new Criteria().andOperator(filters.toArray(new Criteria[0])));
        long total = mongoTemplate.count(query, Product.class);
        List<Product> items = mongoTemplate.find(query.with(pageable), Product.class);

        return new PageImpl<>(items.stream().map(ProductListResponse::from).toList(), pageable, total);
    }

    public ProductDetailResponse getById(String id) {
        return ProductDetailResponse.from(findOrThrow(id));
    }

    public ProductDetailResponse update(String id, ProductRequest req) {
        validate(req);
        Product product = findOrThrow(id);
        String name = req.name().trim();
        String slug = toSlug(name);

        if (productRepository.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateResourceException("Product already exists", "PRODUCT_ALREADY_EXISTS");
        }

        product.setName(name);
        product.setSlug(slug);
        product.setBrand(req.brand().trim());
        product.setCategoryId(req.categoryId());
        product.setDescription(req.description().trim());
        product.setPrice(req.price());
        product.setDiscountPrice(req.discountPrice());
        product.setGender(req.gender());
        return ProductDetailResponse.from(productRepository.save(product));
    }

    public ProductDetailResponse updateStatus(String id, ProductStatus status) {
        Product product = findOrThrow(id);

        if (status == ProductStatus.ACTIVE) {
            if (product.getImages().isEmpty()) {
                throw new BadRequestException("Add at least 1 image before publishing", "IMAGE_REQUIRED");
            }
            boolean hasActiveVariant = product.getVariants().stream()
                    .anyMatch(v -> v.getStatus() == VariantStatus.ACTIVE);
            if (!hasActiveVariant) {
                throw new BadRequestException("Add at least 1 active variant before publishing",
                        "VARIANT_REQUIRED");
            }
        }
        product.setStatus(status);
        return ProductDetailResponse.from(productRepository.save(product));
    }

//    public void delete(String id) {
//        Product product = findOrThrow(id);
//        // TODO (Phase 5): Cloudinary se saari images delete karni hain
//        product.setDeleted(true);
//        product.setStatus(ProductStatus.INACTIVE);
//        productRepository.save(product);
//    }

    private Product findOrThrow(String id) {
        return productRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
    }

    private void validate(ProductRequest req) {
        if (req.discountPrice() != null && req.discountPrice() > req.price()) {
            throw new BadRequestException("Discount price cannot be greater than price", "INVALID_PRICE");
        }
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new BadRequestException("Category does not exist", "CATEGORY_NOT_FOUND"));
        if (category.getStatus() != com.shoestore_backend.category.document.CategoryStatus.ACTIVE) {
            throw new BadRequestException("Category is inactive", "CATEGORY_INACTIVE");
        }
    }

    private String toSlug(String name) {
        String slug = Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.isEmpty()) {
            throw new BadRequestException("Name must contain letters or numbers", "INVALID_PRODUCT_NAME");
        }
        return slug;
    }
    
    
    public void delete(String id) {
        Product product = findOrThrow(id);

        for (var image : product.getImages()) {
            try {
                cloudinaryService.delete(image.getPublicId());
            } catch (RuntimeException e) {
                // ek image fail hone se poora delete na ruke; log me rahega
            }
        }
        product.getImages().clear();
        product.setDeleted(true);
        product.setStatus(ProductStatus.INACTIVE);
        productRepository.save(product);
    }
}