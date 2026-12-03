package com.shoestore_backend.address.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank(message = "Full name is required") @Size(max = 80) String fullName,
        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10 digit mobile number") String phone,
        @NotBlank(message = "Address line 1 is required") @Size(max = 150) String line1,
        @Size(max = 150) String line2,
        @NotBlank(message = "City is required") @Size(max = 60) String city,
        @NotBlank(message = "State is required") @Size(max = 60) String state,
        @NotBlank(message = "Pincode is required")
        @Pattern(regexp = "^\\d{6}$", message = "Pincode must be 6 digits") String pincode,
        Boolean defaultAddress) {
}