package com.shoestore_backend.category.repository;

import com.shoestore_backend.category.document.Category;
import com.shoestore_backend.category.document.CategoryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CategoryRepository extends MongoRepository<Category, String> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);

    Page<Category> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Page<Category> findByStatus(CategoryStatus status, Pageable pageable);

    Page<Category> findByNameContainingIgnoreCaseAndStatus(String name, CategoryStatus status, Pageable pageable);
    java.util.Optional<Category> findBySlug(String slug);

    java.util.List<Category> findByStatus(CategoryStatus status, org.springframework.data.domain.Sort sort);

}