package com.shoestore_backend.wishlist.service;

import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.product.document.Product;
import com.shoestore_backend.product.document.ProductStatus;
import com.shoestore_backend.product.dto.PublicProductListItem;
import com.shoestore_backend.product.repository.ProductRepository;
import com.shoestore_backend.user.service.CurrentUserService;
import com.shoestore_backend.wishlist.document.Wishlist;
import com.shoestore_backend.wishlist.repository.WishlistRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUser;

    public List<PublicProductListItem> list(String email) {
        Wishlist w = getOrCreate(currentUser.id(email));
        return productRepository.findAllById(w.getProductIds()).stream()
                .filter(p -> !p.isDeleted() && p.getStatus() == ProductStatus.ACTIVE)
                .map(PublicProductListItem::from)
                .toList();
    }

    public void add(String email, String productId) {
        Product p = productRepository.findByIdAndDeletedFalse(productId)
                .filter(x -> x.getStatus() == ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found", "PRODUCT_NOT_FOUND"));
        Wishlist w = getOrCreate(currentUser.id(email));
        if (!w.getProductIds().contains(p.getId())) {
            w.getProductIds().add(p.getId());
            wishlistRepository.save(w);
        }
    }

    public void remove(String email, String productId) {
        Wishlist w = getOrCreate(currentUser.id(email));
        if (w.getProductIds().remove(productId)) {
            wishlistRepository.save(w);
        }
    }

    private Wishlist getOrCreate(String userId) {
        return wishlistRepository.findByUserId(userId)
                .orElseGet(() -> wishlistRepository.save(new Wishlist(userId)));
    }
}