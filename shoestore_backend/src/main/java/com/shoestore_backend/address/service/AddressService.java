package com.shoestore_backend.address.service;

import com.shoestore_backend.address.document.Address;
import com.shoestore_backend.address.dto.AddressRequest;
import com.shoestore_backend.address.dto.AddressResponse;
import com.shoestore_backend.address.repository.AddressRepository;
import com.shoestore_backend.common.exception.BadRequestException;
import com.shoestore_backend.common.exception.ResourceNotFoundException;
import com.shoestore_backend.user.service.CurrentUserService;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AddressService {

    private static final int MAX_ADDRESSES = 10;

    private final AddressRepository repo;
    private final CurrentUserService currentUser;

    public List<AddressResponse> list(String email) {
        return repo.findByUserId(currentUser.id(email)).stream()
                .sorted(Comparator.comparing(Address::isDefaultAddress).reversed())
                .map(AddressResponse::from).toList();
    }

    public AddressResponse create(String email, AddressRequest r) {
        String userId = currentUser.id(email);
        long count = repo.countByUserId(userId);
        if (count >= MAX_ADDRESSES) {
            throw new BadRequestException("Maximum 10 addresses allowed", "ADDRESS_LIMIT");
        }
        Address a = Address.builder().userId(userId).build();
        apply(a, r);
        boolean makeDefault = count == 0 || Boolean.TRUE.equals(r.defaultAddress());
        a.setDefaultAddress(makeDefault);
        Address saved = repo.save(a);
        if (makeDefault) {
            unsetOthers(userId, saved.getId());
        }
        return AddressResponse.from(saved);
    }

    public AddressResponse update(String email, String id, AddressRequest r) {
        String userId = currentUser.id(email);
        Address a = find(userId, id);
        apply(a, r);
        if (Boolean.TRUE.equals(r.defaultAddress())) {
            a.setDefaultAddress(true);
        }
        Address saved = repo.save(a);
        if (saved.isDefaultAddress()) {
            unsetOthers(userId, saved.getId());
        }
        return AddressResponse.from(saved);
    }

    public void delete(String email, String id) {
        String userId = currentUser.id(email);
        Address a = find(userId, id);
        repo.delete(a);
        if (a.isDefaultAddress()) {
            repo.findByUserId(userId).stream().findFirst().ifPresent(n -> {
                n.setDefaultAddress(true);
                repo.save(n);
            });
        }
    }

    private void unsetOthers(String userId, String keepId) {
        repo.findByUserId(userId).stream()
                .filter(x -> !x.getId().equals(keepId) && x.isDefaultAddress())
                .forEach(x -> {
                    x.setDefaultAddress(false);
                    repo.save(x);
                });
    }

    private Address find(String userId, String id) {
        return repo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found", "ADDRESS_NOT_FOUND"));
    }

    private void apply(Address a, AddressRequest r) {
        a.setFullName(r.fullName().trim());
        a.setPhone(r.phone().trim());
        a.setLine1(r.line1().trim());
        a.setLine2(r.line2() == null || r.line2().isBlank() ? null : r.line2().trim());
        a.setCity(r.city().trim());
        a.setState(r.state().trim());
        a.setPincode(r.pincode().trim());
    }
}