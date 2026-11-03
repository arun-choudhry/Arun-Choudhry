package com.arun.taskflow.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="tasks")
public class ProjectTask {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="owner_id",nullable=false) private UserAccount owner;
    @Column(nullable=false,length=180) private String title;
    @Column(name="project_name",nullable=false,length=100) private String project;
    @Column(nullable=false,length=16) private String priority;
    @Column(nullable=false,length=24) private String status;
    @Column(name="due_label",nullable=false,length=60) private String due;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
    @Column(name="updated_at",nullable=false) private Instant updatedAt=Instant.now();
    protected ProjectTask(){}
    public ProjectTask(UserAccount owner,String title,String project,String priority,String status,String due){this.owner=owner;this.title=title;this.project=project;this.priority=priority;this.status=status;this.due=due;}
    public void updateStatus(String status){this.status=status;this.updatedAt=Instant.now();}
    public Long getId(){return id;} public UserAccount getOwner(){return owner;} public String getTitle(){return title;} public String getProject(){return project;} public String getPriority(){return priority;} public String getStatus(){return status;} public String getDue(){return due;} public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
