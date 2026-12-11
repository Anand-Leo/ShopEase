package com.shopease.backend.service;

import com.shopease.backend.dto.*;
import com.shopease.backend.entity.*;
import com.shopease.backend.repository.*;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.Locale;
import java.util.Optional;
import java.util.Map;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
@Transactional
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.password-reset.demo-enabled:false}")
    private boolean demoEnabled;

    private void requireDemoMode() {
        if (!demoEnabled) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Password recovery is currently unavailable."
            );
        }
    }

    private String hashToken(String token) {
        try {
            return HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8))
            );
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    public Map<String, String> forgotPassword(
            ForgotPasswordRequest request) {

        requireDemoMode();

        String email = request.getEmail()
            .trim().toLowerCase(Locale.ROOT);

        Optional<User> optionalUser =
            userRepository.findByEmail(email);

        if (optionalUser.isPresent()) {

            User user = optionalUser.get();

            tokenRepository.deleteByUserId(user.getId());

            String token = UUID.randomUUID().toString();

            PasswordResetToken resetToken =
                PasswordResetToken.builder()
                    .token(hashToken(token))
                    .user(user)
                    .expiryDate(LocalDateTime.now().plusMinutes(10))
                    .used(false)
                    .build();

            tokenRepository.save(resetToken);

            // LOCAL DEMO ONLY
            System.out.println("\n==============================");
            System.out.println("SHOPEASE PASSWORD RESET");
            System.out.println("Reset Token: " + token);
            System.out.println("Expires in 10 minutes");
            System.out.println("==============================\n");
        }

        return Map.of(
            "message",
            "If the account exists, a reset token has been generated"
        );
    }

    public Map<String, String> resetPassword(
            ResetPasswordRequest request) {

        requireDemoMode();

        PasswordResetToken resetToken = tokenRepository
            .findByToken(hashToken(request.getToken().trim()))
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid reset token"
            ));

        if (resetToken.isUsed()
                || resetToken.getExpiryDate()
                    .isBefore(LocalDateTime.now())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Reset token has expired or already been used"
            );
        }

        User user = resetToken.getUser();

        user.setPassword(
            passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        resetToken.setUsed(true);

        tokenRepository.save(resetToken);

        return Map.of(
            "message", "Password reset successfully"
        );
    }
}