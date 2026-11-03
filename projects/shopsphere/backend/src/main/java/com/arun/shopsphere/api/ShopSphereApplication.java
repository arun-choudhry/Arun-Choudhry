package com.arun.shopsphere.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.arun")
@EntityScan("com.arun")
@EnableJpaRepositories("com.arun")
public class ShopSphereApplication {
    public static void main(String[] args) { SpringApplication.run(ShopSphereApplication.class, args); }
}
