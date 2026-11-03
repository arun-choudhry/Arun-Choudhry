package com.arun.learnloop.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="lesson_progress",uniqueConstraints=@UniqueConstraint(name="uq_progress_user_course_lesson",columnNames={"user_id","course_id","lesson_number"}))
public class LessonProgress {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private UserAccount user;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="course_id",nullable=false) private Course course;
    @Column(name="lesson_number",nullable=false) private int lessonNumber;
    @Column(name="completed_at",nullable=false) private Instant completedAt=Instant.now();
    protected LessonProgress(){}
    public LessonProgress(UserAccount user,Course course,int lessonNumber){this.user=user;this.course=course;this.lessonNumber=lessonNumber;}
    public Long getId(){return id;} public UserAccount getUser(){return user;} public Course getCourse(){return course;} public int getLessonNumber(){return lessonNumber;} public Instant getCompletedAt(){return completedAt;}
}
