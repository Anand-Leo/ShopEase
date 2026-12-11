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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    private User getUser(String email) {

        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    public OrderResponse placeOrder(
            String email, OrderRequest request) {

        User user = getUser(email);

        List<CartItem> cartItems =
            cartRepository.findByUserId(user.getId())
                .stream()
                .sorted(Comparator.comparing(
                    item -> item.getProduct().getId()
                ))
                .toList();

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Your cart is empty"
            );
        }

        BigDecimal total = BigDecimal.ZERO;

        List<OrderItem> orderItems = new ArrayList<>();

        Order order = Order.builder()
            .user(user)
            .customerName(request.getCustomerName())
            .phone(request.getPhone())
            .address(request.getAddress())
            .city(request.getCity())
            .state(request.getState())
            .pincode(request.getPincode())
            .totalAmount(BigDecimal.ZERO)
            .build();

        for (CartItem cartItem : cartItems) {

            Product product = productRepository
                .findByIdForUpdate(
                    cartItem.getProduct().getId()
                )
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                    )
                );

            int quantity = cartItem.getQuantity();

            if (product.getStock() == null
                    || product.getStock() < quantity) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock for " + product.getName()
                );
            }

            BigDecimal subtotal = product.getPrice()
                .multiply(BigDecimal.valueOf(quantity));

            total = total.add(subtotal);

            OrderItem orderItem = OrderItem.builder()
                .order(order)
                .productId(product.getId())
                .productName(product.getName())
                .imageUrl(product.getImageUrl())
                .price(product.getPrice())
                .quantity(quantity)
                .subtotal(subtotal)
                .build();

            orderItems.add(orderItem);

            product.setStock(
                product.getStock() - quantity
            );

            productRepository.save(product);
        }

        order.setTotalAmount(total);

        orderRepository.save(order);

        orderItemRepository.saveAll(orderItems);

        cartRepository.deleteAll(cartItems);

        return buildResponse(
            order, orderItems, "Order placed successfully"
        );
    }

    public List<OrderResponse> getOrderHistory(String email) {

        User user = getUser(email);

        return orderRepository
            .findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(order -> buildResponse(
                order,
                orderItemRepository.findByOrderId(order.getId()),
                "Order details"
            ))
            .toList();
    }

    private OrderResponse buildResponse(
            Order order,
            List<OrderItem> orderItems,
            String message) {

        List<CartItemResponse> items = orderItems.stream()
            .map(item -> CartItemResponse.builder()
                .id(item.getId())
                .productId(item.getProductId())
                .name(item.getProductName())
                .imageUrl(item.getImageUrl())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .subtotal(item.getSubtotal())
                .build())
            .toList();

        return OrderResponse.builder()
            .orderId(order.getId())
            .message(message)
            .customerName(order.getCustomerName())
            .phone(order.getPhone())
            .address(order.getAddress())
            .city(order.getCity())
            .state(order.getState())
            .pincode(order.getPincode())
            .totalAmount(order.getTotalAmount())
            .paymentMethod(order.getPaymentMethod())
            .paymentStatus(order.getPaymentStatus())
            .status(order.getStatus())
            .createdAt(order.getCreatedAt())
            .items(items)
            .build();
    }
}