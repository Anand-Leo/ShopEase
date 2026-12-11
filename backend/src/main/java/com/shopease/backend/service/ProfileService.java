package com.shopease.backend.service;

import com.shopease.backend.dto.ProfileResponse;
import com.shopease.backend.dto.UpdateProfileRequest;
import com.shopease.backend.entity.User;
import com.shopease.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ));
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private ProfileResponse mapToResponse(User user) {

        return ProfileResponse.builder()
            .id(user.getId())
            .name(user.getName())
            .email(user.getEmail())
            .phone(user.getPhone())
            .address(user.getAddress())
            .city(user.getCity())
            .state(user.getState())
            .pincode(user.getPincode())
            .role(user.getRole())
            .createdAt(user.getCreatedAt())
            .build();
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {

        return mapToResponse(getUser(email));
    }

    @Transactional
    public ProfileResponse updateProfile(
        String email,
        UpdateProfileRequest request
    ) {

        User user = getUser(email);

        String address = clean(request.getAddress());
        String city = clean(request.getCity());
        String state = clean(request.getState());
        String pincode = clean(request.getPincode());

        boolean hasAnyAddress =
            !address.isEmpty() ||
            !city.isEmpty() ||
            !state.isEmpty() ||
            !pincode.isEmpty();

        boolean hasCompleteAddress =
            !address.isEmpty() &&
            !city.isEmpty() &&
            !state.isEmpty() &&
            !pincode.isEmpty();

        if (hasAnyAddress && !hasCompleteAddress) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Please complete all delivery address fields"
            );
        }

        user.setName(request.getName().trim());
        user.setPhone(request.getPhone().trim());
        user.setAddress(address);
        user.setCity(city);
        user.setState(state);
        user.setPincode(pincode);

        User updatedUser = userRepository.save(user);

        return mapToResponse(updatedUser);
    }
}