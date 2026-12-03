package com.shoestore_backend.category.controller;

import com.shoestore_backend.category.document.CategoryStatus;
import com.shoestore_backend.category.dto.CategoryRequest;
import com.shoestore_backend.category.dto.CategoryResponse;
import com.shoestore_backend.category.dto.CategoryStatusRequest;
import com.shoestore_backend.category.service.CategoryService;
import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/categories")
@RequiredArgsConstructor
public class AdminCategoryController {

    private final CategoryService categoryService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CategoryResponse> create(@Valid @RequestBody CategoryRequest request) {
        return ApiResponse.ok("Category created successfully", categoryService.create(request));
    }

    @GetMapping
    public ApiResponse<PageResponse<CategoryResponse>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) CategoryStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        var result = categoryService.list(search, status,
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                        Sort.by("createdAt").descending()));
        return ApiResponse.ok("Categories fetched successfully", PageResponse.from(result));
    }

    @GetMapping("/{id}")
    public ApiResponse<CategoryResponse> getById(@PathVariable String id) {
        return ApiResponse.ok("Category fetched successfully", categoryService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<CategoryResponse> update(@PathVariable String id,
                                                @Valid @RequestBody CategoryRequest request) {
        return ApiResponse.ok("Category updated successfully", categoryService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<CategoryResponse> updateStatus(@PathVariable String id,
                                                      @Valid @RequestBody CategoryStatusRequest request) {
        return ApiResponse.ok("Category status updated", categoryService.updateStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        categoryService.delete(id);
        return ApiResponse.ok("Category deleted successfully", null);
    }
}