package com.arun.shared.auth;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class AdminAccess {
    private AdminAccess() {}

    public static void requireAdministrator(AuthPrincipal principal) {
        if (principal == null || !"ADMIN".equals(principal.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access required");
        }
    }
}
