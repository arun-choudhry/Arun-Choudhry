package com.arun.shared.auth;

public record AuthPrincipal(Long id, String email, String displayName, String role) {}
