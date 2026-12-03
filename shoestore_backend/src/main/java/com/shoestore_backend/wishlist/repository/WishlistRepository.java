package com.shoestore_backend.wishlist.repository;

import com.shoestore_backend.wishlist.document.Wishlist;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface WishlistRepository extends MongoRepository<Wishlist, String> {
    Optional<Wishlist> findByUserId(String userId);
}