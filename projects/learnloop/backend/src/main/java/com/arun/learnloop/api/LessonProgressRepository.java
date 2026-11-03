package com.arun.learnloop.api;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonProgressRepository extends JpaRepository<LessonProgress,Long> {
    List<LessonProgress> findByUser_IdOrderByCompletedAtDesc(Long userId);
    Optional<LessonProgress> findByUser_IdAndCourse_IdAndLessonNumber(Long userId,String courseId,int lessonNumber);
    long countByUser_IdAndCourse_Id(Long userId,String courseId);
    void deleteByUser_IdAndCourse_IdAndLessonNumber(Long userId,String courseId,int lessonNumber);
}
