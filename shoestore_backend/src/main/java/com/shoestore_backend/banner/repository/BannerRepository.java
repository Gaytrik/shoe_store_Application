package com.shoestore_backend.banner.repository;

import com.shoestore_backend.banner.document.Banner;
import com.shoestore_backend.banner.document.BannerPosition;
import com.shoestore_backend.banner.document.BannerStatus;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BannerRepository extends MongoRepository<Banner, String> {

    List<Banner> findByStatusAndPosition(BannerStatus status, BannerPosition position);

    List<Banner> findByStatus(BannerStatus status);
}