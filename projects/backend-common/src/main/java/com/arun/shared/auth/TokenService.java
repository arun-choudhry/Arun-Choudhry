package com.arun.shared.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class TokenService {
    private static final Base64.Encoder ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DECODER = Base64.getUrlDecoder();
    private final ObjectMapper mapper;
    private final byte[] secret;

    public TokenService(ObjectMapper mapper, @Value("${app.jwt-secret:local-only-change-this-secret-before-deploying-123456789}") String secret) {
        this.mapper = mapper;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public String issue(UserAccount user) {
        try {
            String header = ENCODER.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
            String claims = ENCODER.encodeToString(mapper.writeValueAsBytes(Map.of(
                "sub", user.getId(), "email", user.getEmail(), "name", user.getDisplayName(),
                "role", user.getRole(), "emailVerified", user.isEmailVerified(),
                "exp", Instant.now().plusSeconds(60L * 60 * 2).getEpochSecond()
            )));
            String payload = header + "." + claims;
            return payload + "." + ENCODER.encodeToString(sign(payload));
        } catch (Exception exception) {
            throw new IllegalStateException("Could not issue access token", exception);
        }
    }

    public AuthPrincipal read(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) throw new IllegalArgumentException("Invalid token");
            byte[] supplied = DECODER.decode(parts[2]);
            byte[] expected = sign(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(supplied, expected)) throw new IllegalArgumentException("Invalid signature");
            JsonNode claims = mapper.readTree(DECODER.decode(parts[1]));
            if (claims.path("exp").asLong() <= Instant.now().getEpochSecond()) throw new IllegalArgumentException("Expired token");
            if (!claims.path("emailVerified").asBoolean(false)) throw new IllegalArgumentException("Email not verified");
            return new AuthPrincipal(Long.parseLong(claims.path("sub").asText()), claims.path("email").asText(), claims.path("name").asText(), claims.path("role").asText());
        } catch (Exception exception) {
            throw new IllegalArgumentException("Invalid or expired access token", exception);
        }
    }

    private byte[] sign(String content) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret, "HmacSHA256"));
        return mac.doFinal(content.getBytes(StandardCharsets.UTF_8));
    }
}
