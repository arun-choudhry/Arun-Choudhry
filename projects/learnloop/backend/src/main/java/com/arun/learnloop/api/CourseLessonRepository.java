package com.arun.learnloop.api;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseLessonRepository extends JpaRepository<CourseLesson,Long> {
    List<CourseLesson> findByCourse_IdOrderByLessonNumber(String courseId);
}
