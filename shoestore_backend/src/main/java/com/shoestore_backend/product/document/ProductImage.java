package com.shoestore_backend.product.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.mapping.Field;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductImage {

    @Builder.Default
    private String id = new ObjectId().toHexString();

    private String publicId;   // Cloudinary se delete karne ke liye

    private String url;        // website par dikhane ke liye

    private ImageAngle angle;

    private int position;      // 1 se 5

    @Field("isPrimary")
    private boolean primary;

    private String altText;
}