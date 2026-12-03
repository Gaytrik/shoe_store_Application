package com.shoestore_backend.product.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.dto.ProductListResponse;
import com.shoestore_backend.product.dto.StockUpdateRequest;
import com.shoestore_backend.product.dto.VariantRequest;
import com.shoestore_backend.product.service.ProductVariantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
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
public class AdminProductVariantController {

    private final ProductVariantService variantService;

    @PostMapping("/{productId}/variants")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProductDetailResponse> add(@PathVariable String productId,
                                                  @Valid @RequestBody VariantRequest request) {
        return ApiResponse.ok("Variant added successfully", variantService.add(productId, request));
    }

    @PutMapping("/{productId}/variants/{variantId}")
    public ApiResponse<ProductDetailResponse> update(@PathVariable String productId,
                                                     @PathVariable String variantId,
                                                     @Valid @RequestBody VariantRequest request) {
        return ApiResponse.ok("Variant updated successfully",
                variantService.update(productId, variantId, request));
    }

    @PatchMapping("/{productId}/variants/{variantId}/stock")
    public ApiResponse<ProductDetailResponse> updateStock(@PathVariable String productId,
                                                          @PathVariable String variantId,
                                                          @Valid @RequestBody StockUpdateRequest request) {
        return ApiResponse.ok("Stock updated",
                variantService.updateStock(productId, variantId, request.stock()));
    }

    @DeleteMapping("/{productId}/variants/{variantId}")
    public ApiResponse<ProductDetailResponse> delete(@PathVariable String productId,
                                                     @PathVariable String variantId) {
        return ApiResponse.ok("Variant deleted successfully", variantService.delete(productId, variantId));
    }

    @GetMapping("/low-stock")
    public ApiResponse<PageResponse<ProductListResponse>> lowStock(
            @RequestParam(defaultValue = "5") int threshold,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        var result = variantService.lowStock(Math.max(threshold, 0),
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50)));
        return ApiResponse.ok("Low stock products fetched", PageResponse.from(result));
    }
}