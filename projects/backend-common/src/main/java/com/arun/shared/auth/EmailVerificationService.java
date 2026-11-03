package com.arun.shared.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailVerificationService {
    private final JavaMailSender mailSender;
    private final String mailFrom;
    private final String publicApiOrigin;
    private final SecureRandom random = new SecureRandom();

    public EmailVerificationService(
        JavaMailSender mailSender,
        @Value("${app.mail.from:no-reply@arunportfolio.local}") String mailFrom,
        @Value("${app.public-api-origin:http://localhost:8081}") String publicApiOrigin
    ) {
        this.mailSender = mailSender;
        this.mailFrom = mailFrom;
        this.publicApiOrigin = publicApiOrigin.replaceAll("/+$", "");
    }

    public void sendVerification(UserAccount user) {
        byte[] randomBytes = new byte[32];
        random.nextBytes(randomBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        user.setVerification(hash(token), Instant.now().plus(Duration.ofHours(24)));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(user.getEmail());
        message.setSubject("Verify your email address");
        message.setText("Hello " + user.getDisplayName() + ",\n\n"
            + "Verify your email address to finish creating your project account:\n"
            + publicApiOrigin + "/api/auth/verify?token=" + token + "\n\n"
            + "This link expires in 24 hours. If you did not request this account, you can ignore this email.");
        mailSender.send(message);
    }

    public String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not hash email verification token", exception);
        }
    }
}
