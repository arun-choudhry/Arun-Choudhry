package com.arun.learnloop.api;

import jakarta.persistence.*;

@Entity @Table(name="courses")
public class Course {
    @Id @Column(name="course_id",length=64) private String id;
    @Column(nullable=false,length=140) private String title;
    @Column(nullable=false,length=48) private String category;
    @Column(name="lesson_count",nullable=false) private int lessons;
    @Column(nullable=false,length=32) private String duration;
    @Column(nullable=false,length=120) private String teacher;
    @Column(nullable=false,length=500) private String description;
    protected Course(){}
    public Course(String id,String title,String category,int lessons,String duration,String teacher,String description){this.id=id;this.title=title;this.category=category;this.lessons=lessons;this.duration=duration;this.teacher=teacher;this.description=description;}
    public String getId(){return id;} public String getTitle(){return title;} public String getCategory(){return category;} public int getLessons(){return lessons;} public String getDuration(){return duration;} public String getTeacher(){return teacher;} public String getDescription(){return description;}
}
