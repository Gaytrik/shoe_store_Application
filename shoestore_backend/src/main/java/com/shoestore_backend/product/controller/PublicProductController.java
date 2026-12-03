package com.shoestore_backend.product.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.common.response.PageResponse;
import com.shoestore_backend.product.document.Gender;
import com.shoestore_backend.product.dto.PublicProductDetail;
import com.shoestore_backend.product.dto.PublicProductListItem;
import com.shoestore_backend.product.service.PublicProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class PublicProductController {

    private final PublicProductService service;

    @GetMapping
    public ApiResponse<PageResponse<PublicProductListItem>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Gender gender,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size_) {
        var result = service.list(search, category, brand, gender, size, color,
                minPrice, maxPrice, sort, page, size_);
        return ApiResponse.ok("Products fetched successfully", PageResponse.from(result));
    }

    @GetMapping("/{slug}")
    public ApiResponse<PublicProductDetail> detail(@PathVariable String slug) {
        return ApiResponse.ok("Product fetched successfully", service.getBySlug(slug));
    }
}