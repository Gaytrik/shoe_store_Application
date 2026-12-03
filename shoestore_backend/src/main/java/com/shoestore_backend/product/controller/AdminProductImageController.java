package com.shoestore_backend.product.controller;

import com.shoestore_backend.common.response.ApiResponse;
import com.shoestore_backend.product.document.ImageAngle;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.dto.ReorderImagesRequest;
import com.shoestore_backend.product.service.ProductImageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/products/{productId}/images")
@RequiredArgsConstructor
public class AdminProductImageController {

    private final ProductImageService imageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProductDetailResponse> upload(
            @PathVariable String productId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) ImageAngle angle,
            @RequestParam(required = false) String altText) {
        return ApiResponse.ok("Image uploaded successfully",
                imageService.upload(productId, file, angle, altText));
    }

    @DeleteMapping("/{imageId}")
    public ApiResponse<ProductDetailResponse> delete(@PathVariable String productId,
                                                     @PathVariable String imageId) {
        return ApiResponse.ok("Image deleted successfully", imageService.delete(productId, imageId));
    }

    @PatchMapping("/{imageId}/primary")
    public ApiResponse<ProductDetailResponse> setPrimary(@PathVariable String productId,
                                                         @PathVariable String imageId) {
        return ApiResponse.ok("Primary image updated", imageService.setPrimary(productId, imageId));
    }

    @PatchMapping("/reorder")
    public ApiResponse<ProductDetailResponse> reorder(@PathVariable String productId,
                                                      @Valid @RequestBody ReorderImagesRequest request) {
        return ApiResponse.ok("Images reordered", imageService.reorder(productId, request.imageIds()));
    }
}