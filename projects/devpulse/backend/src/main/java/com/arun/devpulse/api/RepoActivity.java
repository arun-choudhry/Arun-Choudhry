package com.arun.devpulse.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="repo_activity")
public class RepoActivity {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private UserAccount user;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="repository_id",nullable=false) private TrackedRepository repository;
    @Column(nullable=false,length=24) private String kind;
    @Column(nullable=false,length=220) private String title;
    @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
    protected RepoActivity(){}
    public RepoActivity(UserAccount user,TrackedRepository repository,String kind,String title){this.user=user;this.repository=repository;this.kind=kind;this.title=title;}
    public Long getId(){return id;} public UserAccount getUser(){return user;} public TrackedRepository getRepository(){return repository;} public String getKind(){return kind;} public String getTitle(){return title;} public Instant getCreatedAt(){return createdAt;}
}
