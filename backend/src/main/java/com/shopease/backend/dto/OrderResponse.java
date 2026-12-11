package com.shopease.backend.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderResponse {

    private Long orderId;
    private String message;
    private String customerName;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private String paymentStatus;
    private String status;
    private LocalDateTime createdAt;

    private List<CartItemResponse> items;
}