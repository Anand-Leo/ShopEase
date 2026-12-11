package com.shopease.backend.controller;

import com.shopease.backend.dto.*;
import com.shopease.backend.service.CartService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    public CartResponse addToCart(
            Principal principal,
            @Valid @RequestBody CartRequest request) {

        return cartService.addToCart(
            principal.getName(), request
        );
    }

    @GetMapping
    public CartResponse getCart(Principal principal) {

        return cartService.getCart(
            principal.getName()
        );
    }

    @PutMapping("/{id}")
    public CartResponse updateQuantity(
            Principal principal,
            @PathVariable Long id,
            @RequestParam Integer quantity) {

        return cartService.updateQuantity(
            principal.getName(), id, quantity
        );
    }

    @DeleteMapping("/{id}")
    public CartResponse removeItem(
            Principal principal,
            @PathVariable Long id) {

        return cartService.removeItem(
            principal.getName(), id
        );
    }
}