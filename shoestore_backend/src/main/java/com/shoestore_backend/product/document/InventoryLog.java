package com.shoestore_backend.product.document;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "inventory_logs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryLog {

    @Id
    private String id;

    @Indexed
    private String productId;

    private String variantId;
    private String sku;
    private int oldStock;
    private int newStock;
    private String reason;      // VARIANT_CREATED, STOCK_UPDATED, VARIANT_UPDATED
    private String changedBy;   // admin email

    @CreatedDate
    private Instant createdAt;
}