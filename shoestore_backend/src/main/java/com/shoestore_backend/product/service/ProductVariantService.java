package com.shoestore_backend.product.service;

import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.DuplicateResourceException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.InventoryLog;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.document.ProductVariant;
import com.shoestore_backend.product.document.VariantStatus;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.dto.ProductListResponse;
import com.shoestore_backend.product.dto.VariantRequest;
import com.shoestore_backend.product.repository.InventoryLogRepository;
import com.shoestore_backend.product.repository.ProductRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductVariantService {

    private final ProductRepository productRepository;
    private final InventoryLogRepository logRepository;
    private final MongoTemplate mongoTemplate;

    public ProductDetailResponse add(String productId, VariantRequest req) {
        Product product = findProduct(productId);
        String sku = normalizeSku(req.sku());
        String color = req.color().trim();
        String size = req.size().trim();

        if (productRepository.existsByVariantsSku(sku)) {
            throw new DuplicateResourceException("SKU already exists", "SKU_ALREADY_EXISTS");
        }
        checkColorSizeDuplicate(product, color, size, null);

        ProductVariant variant = ProductVariant.builder()
                .sku(sku)
                .color(color)
                .size(size)
                .stock(req.stock())
                .status(req.status() == null ? VariantStatus.ACTIVE : req.status())
                .build();
        product.getVariants().add(variant);
        Product saved = productRepository.save(product);

        log(productId, variant, 0, variant.getStock(), "VARIANT_CREATED");
        return ProductDetailResponse.from(saved);
    }

    public ProductDetailResponse update(String productId, String variantId, VariantRequest req) {
        Product product = findProduct(productId);
        ProductVariant variant = findVariant(product, variantId);
        String sku = normalizeSku(req.sku());
        String color = req.color().trim();
        String size = req.size().trim();

        boolean skuTakenInThisProduct = product.getVariants().stream()
                .anyMatch(v -> !v.getId().equals(variantId) && v.getSku().equalsIgnoreCase(sku));
        if (skuTakenInThisProduct || productRepository.existsByVariantsSkuAndIdNot(sku, productId)) {
            throw new DuplicateResourceException("SKU already exists", "SKU_ALREADY_EXISTS");
        }
        checkColorSizeDuplicate(product, color, size, variantId);

        int oldStock = variant.getStock();
        variant.setSku(sku);
        variant.setColor(color);
        variant.setSize(size);
        variant.setStock(req.stock());
        if (req.status() != null) {
            variant.setStatus(req.status());
        }
        ensurePublishedHasActiveVariant(product);
        Product saved = productRepository.save(product);

        if (oldStock != variant.getStock()) {
            log(productId, variant, oldStock, variant.getStock(), "VARIANT_UPDATED");
        }
        return ProductDetailResponse.from(saved);
    }

    public ProductDetailResponse updateStock(String productId, String variantId, int stock) {
        Product product = findProduct(productId);
        ProductVariant variant = findVariant(product, variantId);

        int oldStock = variant.getStock();
        variant.setStock(stock);
        Product saved = productRepository.save(product);

        log(productId, variant, oldStock, stock, "STOCK_UPDATED");
        return ProductDetailResponse.from(saved);
    }

    public ProductDetailResponse delete(String productId, String variantId) {
        Product product = findProduct(productId);
        ProductVariant variant = findVariant(product, variantId);

        // TODO (Phase 8): agar is variant ke orders hain to delete ki jagah INACTIVE karo
        product.getVariants().remove(variant);
        ensurePublishedHasActiveVariant(product);
        return ProductDetailResponse.from(productRepository.save(product));
    }

    public Page<ProductListResponse> lowStock(int threshold, Pageable pageable) {
        Query query = new Query(new Criteria().andOperator(
                Criteria.where("isDeleted").is(false),
                Criteria.where("variants").elemMatch(
                        Criteria.where("status").is(VariantStatus.ACTIVE)
                                .and("stock").lte(threshold))));

        long total = mongoTemplate.count(query, Product.class);
        List<Product> items = mongoTemplate.find(query.with(pageable), Product.class);
        return new PageImpl<>(items.stream().map(ProductListResponse::from).toList(), pageable, total);
    }

    // ---------- helpers ----------

    private void ensurePublishedHasActiveVariant(Product product) {
        if (product.getStatus() == ProductStatus.ACTIVE) {
            boolean hasActive = product.getVariants().stream()
                    .anyMatch(v -> v.getStatus() == VariantStatus.ACTIVE);
            if (!hasActive) {
                throw new BadRequestException(
                        "Published product needs at least 1 active variant. Unpublish the product first.",
                        "VARIANT_REQUIRED");
            }
        }
    }

    private void checkColorSizeDuplicate(Product product, String color, String size, String ignoreVariantId) {
        boolean exists = product.getVariants().stream()
                .filter(v -> ignoreVariantId == null || !v.getId().equals(ignoreVariantId))
                .anyMatch(v -> v.getColor().equalsIgnoreCase(color) && v.getSize().equalsIgnoreCase(size));
        if (exists) {
            throw new DuplicateResourceException(
                    "This color and size already exists for the product", "VARIANT_ALREADY_EXISTS");
        }
    }

    private String normalizeSku(String sku) {
        return sku.trim().toUpperCase();
    }

    private void log(String productId, ProductVariant v, int oldStock, int newStock, String reason) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        logRepository.save(InventoryLog.builder()
                .productId(productId)
                .variantId(v.getId())
                .sku(v.getSku())
                .oldStock(oldStock)
                .newStock(newStock)
                .reason(reason)
                .changedBy(auth == null ? "system" : auth.getName())
                .build());
    }

    private Product findProduct(String id) {
        return productRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
    }

    private ProductVariant findVariant(Product product, String variantId) {
        return product.getVariants().stream()
                .filter(v -> v.getId().equals(variantId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found", "VARIANT_NOT_FOUND"));
    }
}