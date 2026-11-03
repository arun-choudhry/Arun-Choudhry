package com.arun.shared.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
class AdminAccountBootstrap {
    @Bean
    ApplicationRunner provisionAdministrator(
        UserAccountRepository users,
        PasswordEncoder passwords,
        @Value("${BOOTSTRAP_ADMIN_EMAIL:}") String configuredEmail,
        @Value("${BOOTSTRAP_ADMIN_PASSWORD:}") String configuredPassword
    ) {
        if (configuredEmail.isBlank() || configuredPassword.isBlank()) return args -> { };

        String email = configuredEmail.trim().toLowerCase();
        String encodedPassword = passwords.encode(configuredPassword);
        return args -> {
            UserAccount administrator = users.findByEmailIgnoreCase(email)
                .orElseGet(() -> new UserAccount("Portfolio Admin", email, encodedPassword));
            administrator.provisionAdministrator(encodedPassword);
            users.save(administrator);
        };
    }
}
