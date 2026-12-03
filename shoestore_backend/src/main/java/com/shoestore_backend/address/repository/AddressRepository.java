package com.shoestore_backend.address.repository;

import com.shoestore_backend.address.document.Address;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AddressRepository extends MongoRepository<Address, String> {
    List<Address> findByUserId(String userId);
    Optional<Address> findByIdAndUserId(String id, String userId);
    long countByUserId(String userId);
}