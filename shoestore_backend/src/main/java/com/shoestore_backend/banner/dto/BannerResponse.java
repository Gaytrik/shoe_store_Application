package com.shoestore_backend.banner.dto;

import com.shoestore_backend.banner.document.Banner;
import com.shoestore_backend.banner.document.BannerPosition;
import com.shoestore_backend.banner.document.BannerStatus;
import java.time.LocalDate;

public record BannerResponse(
        String id,
        String title,
        String imageUrl,
        String linkUrl,
        BannerPosition position,
        LocalDate startDate,
        LocalDate endDate,
        BannerStatus status,
        int sortOrder) {

    public static BannerResponse from(Banner b) {
        return new BannerResponse(b.getId(), b.getTitle(), b.getImageUrl(), b.getLinkUrl(),
                b.getPosition(), b.getStartDate(), b.getEndDate(), b.getStatus(), b.getSortOrder());
    }
}