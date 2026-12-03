package com.shoestore_backend.product.service;

import com.shoestore_backend.cloudinary.CloudinaryService;
import com.shoestore_backend.cloudinary.UploadResult;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.ImageAngle;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductImage;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.dto.ProductDetailResponse;
import com.shoestore_backend.product.repository.ProductRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductImageService {

    private static final int MAX_IMAGES = 5;
    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final ProductRepository productRepository;
    private final CloudinaryService cloudinaryService;

    public ProductDetailResponse upload(String productId, MultipartFile file,
                                        ImageAngle angle, String altText) {
        Product product = findProduct(productId);

        if (product.getImages().size() >= MAX_IMAGES) {
            throw new BadRequestException("Maximum 5 images allowed", "IMAGE_LIMIT_EXCEEDED");
        }
        validateFile(file);

        UploadResult uploaded = cloudinaryService.upload(file, productId);

        try {
            boolean first = product.getImages().isEmpty();
            product.getImages().add(ProductImage.builder()
                    .publicId(uploaded.publicId())
                    .url(uploaded.url())
                    .angle(angle)
                    .position(product.getImages().size() + 1)
                    .primary(first)                     // pehli image primary
                    .altText(buildAlt(product, angle, altText))
                    .build());
            return ProductDetailResponse.from(productRepository.save(product));
        } catch (RuntimeException e) {
            // DB save fail hua to Cloudinary me orphan image na rahe
            try {
                cloudinaryService.delete(uploaded.publicId());
            } catch (RuntimeException ex) {
                log.warn("Could not clean up Cloudinary image {}", uploaded.publicId(), ex);
            }
            throw e;
        }
    }

    public ProductDetailResponse delete(String productId, String imageId) {
        Product product = findProduct(productId);
        ProductImage image = findImage(product, imageId);

        cloudinaryService.delete(image.getPublicId());   // fail hua to DB change nahi hoga

        boolean wasPrimary = image.isPrimary();
        product.getImages().remove(image);

        if (wasPrimary && !product.getImages().isEmpty()) {
            product.getImages().get(0).setPrimary(true);   // next image primary
        }
        renumber(product.getImages());

        if (product.getImages().isEmpty()) {
            product.setStatus(ProductStatus.INACTIVE);      // bina image ke publish nahi reh sakta
        }
        return ProductDetailResponse.from(productRepository.save(product));
    }

    public ProductDetailResponse setPrimary(String productId, String imageId) {
        Product product = findProduct(productId);
        findImage(product, imageId);
        product.getImages().forEach(i -> i.setPrimary(i.getId().equals(imageId)));
        return ProductDetailResponse.from(productRepository.save(product));
    }

    public ProductDetailResponse reorder(String productId, List<String> imageIds) {
        Product product = findProduct(productId);
        Set<String> existing = new HashSet<>();
        product.getImages().forEach(i -> existing.add(i.getId()));

        if (imageIds.size() != existing.size() || !existing.equals(new HashSet<>(imageIds))) {
            throw new BadRequestException("imageIds must contain all current image ids exactly once",
                    "INVALID_IMAGE_ORDER");
        }

        List<ProductImage> ordered = new ArrayList<>();
        for (String id : imageIds) {
            ordered.add(findImage(product, id));
        }
        renumber(ordered);
        product.setImages(ordered);
        return ProductDetailResponse.from(productRepository.save(product));
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required", "IMAGE_REQUIRED");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("Image must be 5 MB or smaller", "FILE_TOO_LARGE");
        }
        String type = file.getContentType();
        if (type == null || !ALLOWED_TYPES.contains(type.toLowerCase())) {
            throw new BadRequestException("Only JPG, PNG and WebP images are allowed", "INVALID_IMAGE_TYPE");
        }
    }

    private String buildAlt(Product product, ImageAngle angle, String altText) {
        if (altText != null && !altText.isBlank()) {
            return altText.trim();
        }
        return angle == null ? product.getName()
                : product.getName() + " " + angle.name().toLowerCase() + " view";
    }

    private void renumber(List<ProductImage> images) {
        for (int i = 0; i < images.size(); i++) {
            images.get(i).setPosition(i + 1);
        }
    }

    private Product findProduct(String id) {
        return productRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
    }

    private ProductImage findImage(Product product, String imageId) {
        return product.getImages().stream()
                .filter(i -> i.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Image not found", "IMAGE_NOT_FOUND"));
    }
}