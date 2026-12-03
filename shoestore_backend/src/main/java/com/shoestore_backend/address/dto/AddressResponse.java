package com.shoestore_backend.address.dto;

import com.shoestore_backend.address.document.Address;

public record AddressResponse(String id, String fullName, String phone, String line1, String line2,
                              String city, String state, String pincode, boolean defaultAddress) {

    public static AddressResponse from(Address a) {
        return new AddressResponse(a.getId(), a.getFullName(), a.getPhone(), a.getLine1(), a.getLine2(),
                a.getCity(), a.getState(), a.getPincode(), a.isDefaultAddress());
    }
}