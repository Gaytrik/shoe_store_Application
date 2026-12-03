package com.shoestore_backend.product.repository;

import com.shoestore_backend.product.document.Product;
import java.util.Optional;

import com.shoestore_backend.product.document.ProductStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ProductRepository extends MongoRepository<Product, String> {

    Optional<Product> findByIdAndDeletedFalse(String id);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);

    boolean existsByCategoryIdAndDeletedFalse(String categoryId);

    boolean existsByVariantsSku(String sku);

    boolean existsByVariantsSkuAndIdNot(String sku, String id);

    Optional<Product> findBySlugAndDeletedFalseAndStatus(String slug, ProductStatus status);
}