package com.example.backend.auth.dto;

public record TokenResponse(String token, String tokenType, long expiresIn) {
}
