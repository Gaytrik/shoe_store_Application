package com.shoestore_backend.banner.document;

import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "banners")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Banner {

    @Id
    private String id;

    private String title;
    private String imageUrl;
    private String publicId;     // Cloudinary se delete ke liye
    private String linkUrl;      // jaise /sale/diwali

    @Indexed
    private BannerPosition position;

    private LocalDate startDate;
    private LocalDate endDate;

    @Indexed
    @Builder.Default
    private BannerStatus status = BannerStatus.ACTIVE;

    private int sortOrder;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}