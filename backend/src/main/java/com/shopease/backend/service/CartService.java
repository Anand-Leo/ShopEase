package com.shopease.backend.service;

import com.shopease.backend.dto.*;
import com.shopease.backend.entity.*;
import com.shopease.backend.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    private User getUser(String email) {

        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    public CartResponse addToCart(
            String email, CartRequest request) {

        User user = getUser(email);

        Product product = productRepository
            .findById(request.getProductId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Product not found"
            ));

        CartItem item = cartRepository
            .findByUserIdAndProductId(
                user.getId(), product.getId()
            )
            .orElseGet(() -> CartItem.builder()
                .user(user)
                .product(product)
                .quantity(0)
                .build());

        long quantity = (long) item.getQuantity()
                + request.getQuantity();

        if (quantity > product.getStock()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Insufficient product stock"
            );
        }

        item.setQuantity((int) quantity);

        cartRepository.save(item);

        return getCart(email);
    }

    public CartResponse getCart(String email) {

        User user = getUser(email);

        List<CartItemResponse> items = cartRepository
            .findByUserId(user.getId())
            .stream()
            .map(item -> CartItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .name(item.getProduct().getName())
                .imageUrl(item.getProduct().getImageUrl())
                .price(item.getProduct().getPrice())
                .quantity(item.getQuantity())
                .subtotal(
                    item.getProduct().getPrice().multiply(
                        BigDecimal.valueOf(item.getQuantity())
                    )
                )
                .build())
            .toList();

        BigDecimal total = items.stream()
            .map(CartItemResponse::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalItems = items.stream()
            .mapToInt(CartItemResponse::getQuantity)
            .sum();

        return CartResponse.builder()
            .items(items)
            .totalItems(totalItems)
            .totalAmount(total)
            .build();
    }

    public CartResponse updateQuantity(
            String email, Long id, Integer quantity) {

        User user = getUser(email);

        CartItem item = cartRepository
            .findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart item not found"
            ));

        if (quantity < 1) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Quantity must be at least 1"
            );
        }

        if (quantity > item.getProduct().getStock()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Insufficient stock"
            );
        }

        item.setQuantity(quantity);
        cartRepository.save(item);

        return getCart(email);
    }

    public CartResponse removeItem(
            String email, Long id) {

        User user = getUser(email);

        CartItem item = cartRepository
            .findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart item not found"
            ));

        cartRepository.delete(item);

        return getCart(email);
    }
}