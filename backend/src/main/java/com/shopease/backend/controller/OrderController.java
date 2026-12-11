package com.shopease.backend.controller;

import com.shopease.backend.dto.*;
import com.shopease.backend.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            Principal principal,
            @Valid @RequestBody OrderRequest request) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(orderService.placeOrder(
                principal.getName(), request
            ));
    }

    @GetMapping
    public List<OrderResponse> getOrderHistory(
            Principal principal) {

        return orderService.getOrderHistory(
            principal.getName()
        );
    }
}