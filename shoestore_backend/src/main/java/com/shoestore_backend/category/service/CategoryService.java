package com.shoestore_backend.category.service;

import com.shoestore_backend.category.document.Category;
import com.shoestore_backend.category.document.CategoryStatus;
import com.shoestore_backend.category.dto.CategoryRequest;
import com.shoestore_backend.category.dto.CategoryResponse;
import com.shoestore_backend.category.repository.CategoryRepository;
import com.shoestore_backend.common.exception.DuplicateResourceException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import java.text.Normalizer;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final com.shoestore_backend.product.repository.ProductRepository productRepository;

    public CategoryResponse create(CategoryRequest req) {
        String name = req.name().trim();
        String slug = toSlug(name);

        if (categoryRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException("Category already exists", "CATEGORY_ALREADY_EXISTS");
        }

        Category saved = categoryRepository.save(Category.builder()
                .name(name)
                .slug(slug)
                .status(CategoryStatus.ACTIVE)
                .build());
        return CategoryResponse.from(saved);
    }

    public Page<CategoryResponse> list(String search, CategoryStatus status, Pageable pageable) {
        boolean hasSearch = search != null && !search.isBlank();
        Page<Category> page;

        if (hasSearch && status != null) {
            page = categoryRepository.findByNameContainingIgnoreCaseAndStatus(search.trim(), status, pageable);
        } else if (hasSearch) {
            page = categoryRepository.findByNameContainingIgnoreCase(search.trim(), pageable);
        } else if (status != null) {
            page = categoryRepository.findByStatus(status, pageable);
        } else {
            page = categoryRepository.findAll(pageable);
        }
        return page.map(CategoryResponse::from);
    }

    public CategoryResponse getById(String id) {
        return CategoryResponse.from(findOrThrow(id));
    }

    public CategoryResponse update(String id, CategoryRequest req) {
        Category category = findOrThrow(id);
        String name = req.name().trim();
        String slug = toSlug(name);

        if (categoryRepository.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateResourceException("Category already exists", "CATEGORY_ALREADY_EXISTS");
        }

        category.setName(name);
        category.setSlug(slug);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    public CategoryResponse updateStatus(String id, CategoryStatus status) {
        Category category = findOrThrow(id);
        category.setStatus(status);
        return CategoryResponse.from(categoryRepository.save(category));
    }

//    public void delete(String id) {
//        Category category = findOrThrow(id);
//        // TODO (Phase 4): agar is category me products hain to hard delete na karke INACTIVE karo
//        categoryRepository.delete(category);
//    }

    private Category findOrThrow(String id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found", "CATEGORY_NOT_FOUND"));
    }

    private String toSlug(String name) {
        String slug = Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.isEmpty()) {
            throw new com.shoestore_backend.common.exception.BadRequestException(
                    "Name must contain letters or numbers", "INVALID_CATEGORY_NAME");
        }
        return slug;
    }


    //private final com.shoestore_backend.product.repository.ProductRepository productRepository;

    public void delete(String id) {
        Category category = findOrThrow(id);
        if (productRepository.existsByCategoryIdAndDeletedFalse(id)) {
            category.setStatus(CategoryStatus.INACTIVE);   // used category hard delete nahi hoti
            categoryRepository.save(category);
            return;
        }
        categoryRepository.delete(category);
    }
}