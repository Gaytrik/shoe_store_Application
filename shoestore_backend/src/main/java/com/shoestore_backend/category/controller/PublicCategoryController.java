package com.shoestore_backend.category.controller;

import com.shoestore_backend.category.document.CategoryStatus;
import com.shoestore_backend.category.repository.CategoryRepository;
import com.shoestore_backend.common.response.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class PublicCategoryController {

    public record CategoryItem(String id, String name, String slug) {}

    private final CategoryRepository categoryRepository;

    @GetMapping
    public ApiResponse<List<CategoryItem>> list() {
        var items = categoryRepository.findByStatus(CategoryStatus.ACTIVE, Sort.by("name").ascending())
                .stream().map(c -> new CategoryItem(c.getId(), c.getName(), c.getSlug())).toList();
        return ApiResponse.ok("Categories fetched successfully", items);
    }
}