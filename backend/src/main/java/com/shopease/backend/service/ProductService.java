package com.shopease.backend.service;

import com.shopease.backend.entity.Product;
import com.shopease.backend.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<Product> getAllProducts(
            String category, String search) {

        boolean hasCategory =
            category != null && !category.isBlank()
            && !category.equalsIgnoreCase("All");

        boolean hasSearch =
            search != null && !search.isBlank();

        if (hasCategory && hasSearch) {
            return productRepository
                .findByCategoryIgnoreCaseAndNameContainingIgnoreCase(
                    category, search
                );
        }

        if (hasCategory) {
            return productRepository
                .findByCategoryIgnoreCase(category);
        }

        if (hasSearch) {
            return productRepository
                .findByNameContainingIgnoreCase(search);
        }

        return productRepository.findAll();
    }

    public Product getProductById(Long id) {

        return productRepository.findById(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
                )
            );
    }

    public List<Product> getFeaturedProducts() {
        return productRepository.findByFeaturedTrue();
    }

    public List<Product> getTrendingProducts() {
        return productRepository.findByTrendingTrue();
    }

    public List<String> getCategories() {

        return productRepository.findAll()
            .stream()
            .map(Product::getCategory)
            .distinct()
            .sorted()
            .toList();
    }
}