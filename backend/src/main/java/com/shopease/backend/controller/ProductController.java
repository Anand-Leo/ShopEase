package com.shopease.backend.controller;

import com.shopease.backend.entity.Product;
import com.shopease.backend.service.ProductService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public List<Product> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {

        return productService.getAllProducts(
            category, search
        );
    }

    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {

        return productService.getProductById(id);
    }

    @GetMapping("/featured")
    public List<Product> getFeaturedProducts() {

        return productService.getFeaturedProducts();
    }

    @GetMapping("/trending")
    public List<Product> getTrendingProducts() {

        return productService.getTrendingProducts();
    }

    @GetMapping("/categories")
    public List<String> getCategories() {

        return productService.getCategories();
    }
}