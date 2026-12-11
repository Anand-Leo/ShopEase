package com.shopease.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    private String customerName;
    private String phone;

    @Column(length = 1000)
    private String address;

    private String city;
    private String state;
    private String pincode;

    private BigDecimal totalAmount;

    @Builder.Default
    private String paymentMethod = "COD";

    @Builder.Default
    private String paymentStatus = "PENDING";

    @Builder.Default
    private String status = "PLACED";

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}