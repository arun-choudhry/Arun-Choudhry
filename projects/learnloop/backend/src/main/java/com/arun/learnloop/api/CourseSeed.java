package com.arun.learnloop.api;

import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
class CourseSeed {
    @Bean
    ApplicationRunner seedCourses(
        CourseRepository courses,
        CourseLessonRepository lessons,
        PlatformTransactionManager transactionManager
    ) {
        TransactionTemplate transaction = new TransactionTemplate(transactionManager);
        return args -> transaction.executeWithoutResult(status -> {
            if (courses.count() == 0) {
                courses.saveAll(List.of(
                    new Course("systems", "Think in systems", "PRODUCT DESIGN", 4, "42 min", "Mina Park",
                        "Learn to map a system, identify feedback loops, and find the best point to make a change."),
                    new Course("javascript", "JavaScript, made clear", "DEVELOPMENT", 4, "58 min", "Arun Choudhry",
                        "Build confidence with values, functions, asynchronous code, and a small API."),
                    new Course("intention", "Build with intention", "CREATIVE PRACTICE", 3, "35 min", "Leo Alvarez",
                        "Turn a focused problem into a small prototype and improve it through feedback.")
                ));
            }

            if (lessons.count() == 0) {
                Course systems = courses.findById("systems").orElseThrow();
                Course javascript = courses.findById("javascript").orElseThrow();
                Course intention = courses.findById("intention").orElseThrow();
                lessons.saveAll(List.of(
                    new CourseLesson(systems, 1, "Start with the whole", 8),
                    new CourseLesson(systems, 2, "Find the useful signal", 10),
                    new CourseLesson(systems, 3, "Map the experience", 12),
                    new CourseLesson(systems, 4, "Make the next move", 12),
                    new CourseLesson(javascript, 1, "Values and variables", 10),
                    new CourseLesson(javascript, 2, "Functions that compose", 14),
                    new CourseLesson(javascript, 3, "Async, without fear", 16),
                    new CourseLesson(javascript, 4, "Build a tiny API", 18),
                    new CourseLesson(intention, 1, "Pick a smaller problem", 10),
                    new CourseLesson(intention, 2, "Prototype in a day", 12),
                    new CourseLesson(intention, 3, "Listen and refine", 13)
                ));
            }
        });
    }
}
