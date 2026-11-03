package com.arun.devpulse.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="tracked_repositories",uniqueConstraints=@UniqueConstraint(name="uq_tracked_repo_owner_url",columnNames={"owner_id","repo_url"}))
public class TrackedRepository {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="owner_id",nullable=false) private UserAccount owner;
    @Column(nullable=false,length=120) private String name;
    @Column(name="repo_url",nullable=false,length=300) private String url;
    @Column(nullable=false,length=48) private String language;
    @Column(nullable=false,length=300) private String description;
    @Column(name="default_branch",nullable=false,length=80) private String branch="main";
    @Column(nullable=false) private boolean starred;
    @Column(nullable=false) private int stars;
    @Column(name="open_issues",nullable=false) private int issues;
    @Column(name="pull_requests",nullable=false) private int pullRequests;
    @Column(name="tracked_at",nullable=false,updatable=false) private Instant trackedAt=Instant.now();
    protected TrackedRepository(){}
    public TrackedRepository(UserAccount owner,String name,String url,String language,String description,String branch,int stars,int issues,int pullRequests){this.owner=owner;this.name=name;this.url=url;this.language=language;this.description=description;this.branch=branch;this.stars=stars;this.issues=issues;this.pullRequests=pullRequests;}
    public void setStarred(boolean value){starred=value;}
    public void refreshMetadata(String language,String description,String branch,int stars,int issues,int pullRequests){this.language=language;this.description=description;this.branch=branch;this.stars=stars;this.issues=issues;this.pullRequests=pullRequests;}
    public Long getId(){return id;} public UserAccount getOwner(){return owner;} public String getName(){return name;} public String getUrl(){return url;} public String getLanguage(){return language;} public String getDescription(){return description;} public String getBranch(){return branch;} public boolean isStarred(){return starred;} public int getStars(){return stars;} public int getIssues(){return issues;} public int getPullRequests(){return pullRequests;} public Instant getTrackedAt(){return trackedAt;}
}
