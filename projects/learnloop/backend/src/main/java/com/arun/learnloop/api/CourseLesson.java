package com.arun.learnloop.api;

import jakarta.persistence.*;

@Entity @Table(name="course_lessons",uniqueConstraints=@UniqueConstraint(name="uq_course_lesson_number",columnNames={"course_id","lesson_number"}))
public class CourseLesson {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="course_id",nullable=false) private Course course;
    @Column(name="lesson_number",nullable=false) private int lessonNumber;
    @Column(nullable=false,length=160) private String title;
    @Column(name="duration_minutes",nullable=false) private int durationMinutes;
    protected CourseLesson(){}
    public CourseLesson(Course course,int lessonNumber,String title,int durationMinutes){this.course=course;this.lessonNumber=lessonNumber;this.title=title;this.durationMinutes=durationMinutes;}
    public Long getId(){return id;} public Course getCourse(){return course;} public int getLessonNumber(){return lessonNumber;} public String getTitle(){return title;} public int getDurationMinutes(){return durationMinutes;}
}
