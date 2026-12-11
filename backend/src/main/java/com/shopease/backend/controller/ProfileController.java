package com.shopease.backend.controller;

import com.shopease.backend.dto.ProfileResponse;
import com.shopease.backend.dto.UpdateProfileRequest;
import com.shopease.backend.service.ProfileService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ProfileResponse getProfile(Principal principal) {

        return profileService.getProfile(
            principal.getName()
        );
    }

    @PutMapping
    public ProfileResponse updateProfile(
        Principal principal,
        @Valid @RequestBody UpdateProfileRequest request
    ) {

        return profileService.updateProfile(
            principal.getName(),
            request
        );
    }
}
