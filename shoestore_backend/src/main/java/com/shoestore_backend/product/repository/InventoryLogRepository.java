package com.shoestore_backend.product.repository;

import com.shoestore_backend.product.document.InventoryLog;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface InventoryLogRepository extends MongoRepository<InventoryLog, String> {
}