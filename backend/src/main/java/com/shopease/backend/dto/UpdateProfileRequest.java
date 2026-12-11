package com.shopease.backend.dto;

import lombok.Data;
import jakarta.validation.constraints.*;

@Data
public class UpdateProfileRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100, message = "Name is too long")
    private String name;

    @NotBlank(message = "Mobile number is required")
    @Pattern(
        regexp = "^[0-9]{10}$",
        message = "Enter a valid 10-digit mobile number"
    )
    private String phone;

    @Size(max = 1000, message = "Address is too long")
    private String address;

    @Size(max = 100, message = "City name is too long")
    private String city;

    @Size(max = 100, message = "State name is too long")
    private String state;

    @Pattern(
        regexp = "^$|^[1-9][0-9]{5}$",
        message = "Enter a valid 6-digit PIN code"
    )
    private String pincode;
}
