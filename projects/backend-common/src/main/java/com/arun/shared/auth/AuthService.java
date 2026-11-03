package com.arun.shared.auth;

import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final PasswordEncoder passwords;
    private final TokenService tokens;
    private final EmailVerificationService verification;

    public AuthService(UserAccountRepository users, PasswordEncoder passwords, TokenService tokens,
                       EmailVerificationService verification) {
        this.users = users;
        this.passwords = passwords;
        this.tokens = tokens;
        this.verification = verification;
    }

    @Transactional
    public RegistrationResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already uses this email");
        }
        UserAccount user = users.save(new UserAccount(
            request.displayName().trim(), email, passwords.encode(request.password())
        ));
        verification.sendVerification(user);
        return new RegistrationResponse(email, "Check your inbox for a verification link. The link expires in 24 hours.");
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        UserAccount user = users.findByEmailIgnoreCase(request.email().trim().toLowerCase())
            .orElseThrow(() -> new BadCredentialsException("Email or password is incorrect"));
        if (!passwords.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Email or password is incorrect");
        }
        if (!user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Verify your email before signing in.");
        }
        return response(user);
    }

    @Transactional
    public ResendResponse resendVerification(String emailAddress) {
        users.findByEmailIgnoreCase(emailAddress.trim().toLowerCase()).ifPresent(user -> {
            if (!user.isEmailVerified()) verification.sendVerification(user);
        });
        return new ResendResponse("If an unverified account uses that address, a verification email has been sent.");
    }

    @Transactional
    public boolean verifyEmail(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return false;
        return users.findByVerificationTokenHash(verification.hash(rawToken))
            .filter(user -> user.getVerificationExpiresAt() != null
                && user.getVerificationExpiresAt().isAfter(Instant.now()))
            .map(user -> {
                user.markEmailVerified();
                return true;
            })
            .orElse(false);
    }

    private AuthResponse response(UserAccount user) {
        return new AuthResponse(tokens.issue(user), new UserView(user.getId(), user.getDisplayName(), user.getEmail(), user.getRole()));
    }

    public record RegisterRequest(
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max = 120) String displayName,
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Email @jakarta.validation.constraints.Size(max = 254) String email,
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(min = 8, max = 72) String password
    ) {}
    public record LoginRequest(
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Email String email,
        @jakarta.validation.constraints.NotBlank String password
    ) {}
    public record ResendRequest(
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Email String email
    ) {}
    public record UserView(Long id, String displayName, String email, String role) {}
    public record AuthResponse(String token, UserView user) {}
    public record RegistrationResponse(String email, String message) {}
    public record ResendResponse(String message) {}
}
