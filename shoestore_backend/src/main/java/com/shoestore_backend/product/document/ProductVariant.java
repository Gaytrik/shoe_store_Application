package com.shoestore_backend.product.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.index.Indexed;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariant {

    @Builder.Default
    private String id = new ObjectId().toHexString();

    @Indexed
    private String sku;        // unique hona service me check hoga

    private String color;

    private String size;       // jaise "UK 7"

    private int stock;         // 0 ya zyada

    @Builder.Default
    private VariantStatus status = VariantStatus.ACTIVE;
}