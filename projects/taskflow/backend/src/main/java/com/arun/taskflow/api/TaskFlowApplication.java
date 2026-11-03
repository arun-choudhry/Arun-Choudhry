package com.arun.taskflow.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.arun")
@EntityScan("com.arun")
@EnableJpaRepositories("com.arun")
public class TaskFlowApplication {
    public static void main(String[] args) { SpringApplication.run(TaskFlowApplication.class, args); }
}
