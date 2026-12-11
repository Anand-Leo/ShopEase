package com.shopease.backend.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CartRequest {

    @NotNull(message = "Product ID is required")
    @Positive
    private Long productId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Minimum quantity is 1")
    private Integer quantity;
}