package com.shopease.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    private BigDecimal originalPrice;

    @Column(nullable = false)
    private String category;

    @Column(length = 1000)
    private String imageUrl;

    @Column(length = 5000)
    private String galleryImages;

    private Double rating;

    private Integer stock;

    @Builder.Default
    private boolean featured = false;

    @Builder.Default
    private boolean trending = false;
}