package com.shoestore_backend.address.controller;

import com.shoestore_backend.address.dto.AddressRequest;
import com.shoestore_backend.address.dto.AddressResponse;
import com.shoestore_backend.address.service.AddressService;
import com.shoestore_backend.common.response.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService service;

    @GetMapping
    public ApiResponse<List<AddressResponse>> list(Authentication a) {
        return ApiResponse.ok("Addresses fetched", service.list(a.getName()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AddressResponse> create(Authentication a, @Valid @RequestBody AddressRequest r) {
        return ApiResponse.ok("Address added", service.create(a.getName(), r));
    }

    @PutMapping("/{id}")
    public ApiResponse<AddressResponse> update(Authentication a, @PathVariable String id,
                                               @Valid @RequestBody AddressRequest r) {
        return ApiResponse.ok("Address updated", service.update(a.getName(), id, r));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(Authentication a, @PathVariable String id) {
        service.delete(a.getName(), id);
        return ApiResponse.ok("Address deleted", null);
    }
}