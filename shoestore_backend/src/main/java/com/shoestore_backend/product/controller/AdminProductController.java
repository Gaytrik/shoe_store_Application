package com.shoestore_backend.product.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.dto.ProductListResponse;
import com.shoestore_backend.product.dto.ProductRequest;
import com.shoestore_backend.product.dto.ProductStatusRequest;
import com.shoestore_backend.product.service.ProductService;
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
@RequestMapping("/api/v1/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProductDetailResponse> create(@Valid @RequestBody ProductRequest request) {
        return ApiResponse.ok("Product created successfully", productService.create(request));
    }

    @GetMapping
    public ApiResponse<PageResponse<ProductListResponse>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        var result = productService.list(search, categoryId, status,
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                        Sort.by("createdAt").descending()));
        return ApiResponse.ok("Products fetched successfully", PageResponse.from(result));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProductDetailResponse> getById(@PathVariable String id) {
        return ApiResponse.ok("Product fetched successfully", productService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<ProductDetailResponse> update(@PathVariable String id,
                                                     @Valid @RequestBody ProductRequest request) {
        return ApiResponse.ok("Product updated successfully", productService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<ProductDetailResponse> updateStatus(@PathVariable String id,
                                                           @Valid @RequestBody ProductStatusRequest request) {
        return ApiResponse.ok("Product status updated", productService.updateStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        productService.delete(id);
        return ApiResponse.ok("Product deleted successfully", null);
    }
}