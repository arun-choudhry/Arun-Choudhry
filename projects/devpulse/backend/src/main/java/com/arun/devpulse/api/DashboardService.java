package com.arun.devpulse.api;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DashboardService {
    private final TrackedRepositoryRepository repositories; private final RepoActivityRepository activity; private final UserAccountRepository users;
    public DashboardService(TrackedRepositoryRepository repositories,RepoActivityRepository activity,UserAccountRepository users){this.repositories=repositories;this.activity=activity;this.users=users;}
    @Transactional(readOnly=true) public DashboardView dashboard(Long userId){
        List<TrackedRepository> repos=repositories.findByOwner_IdOrderByTrackedAtDesc(userId);
        List<ActivityView> events=activity.findTop30ByUser_IdOrderByCreatedAtDesc(userId).stream().map(DashboardService::activityView).toList();
        int starred=(int)repos.stream().filter(TrackedRepository::isStarred).count();
        return new DashboardView(activity.countByUser_Id(userId),repos.size(),starred,repos.stream().map(DashboardService::repoView).toList(),events);
    }
    @Transactional public RepoView track(Long userId,TrackRequest request){
        String url=normalizeGithubUrl(request.url());
        if(repositories.existsByOwner_IdAndUrlIgnoreCase(userId,url))throw new ResponseStatusException(HttpStatus.CONFLICT,"You are already tracking this repository");
        UserAccount owner=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        TrackedRepository repo=repositories.save(new TrackedRepository(owner,request.name().trim(),url,request.language().trim(),request.description()==null?"":request.description().trim(),request.branch()==null||request.branch().isBlank()?"main":request.branch().trim(),request.stars()==null?0:request.stars(),request.issues()==null?0:request.issues(),request.prs()==null?0:request.prs()));
        activity.save(new RepoActivity(owner,repo,"track","Started tracking "+repo.getName()));
        return repoView(repo);
    }
    @Transactional public RepoView star(Long userId,Long repoId,StarRequest request){
        TrackedRepository repo=repositories.findByIdAndOwner_Id(repoId,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Repository not found"));
        if(repo.isStarred()!=request.starred()){
            repo.setStarred(request.starred());
            UserAccount owner=users.findById(userId).orElseThrow();
            activity.save(new RepoActivity(owner,repo,request.starred()?"star":"unstar",(request.starred()?"Starred ":"Removed star from ")+repo.getName()));
        }
        return repoView(repo);
    }
    @Transactional public RepoView refresh(Long userId,Long repoId,RepoStats request){
        TrackedRepository repo=repositories.findByIdAndOwner_Id(repoId,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Repository not found"));
        repo.refreshMetadata(blankOr(request.language(),"Unknown"),blankOr(request.description(),""),blankOr(request.branch(),"main"),request.stars(),request.issues(),request.prs());
        UserAccount owner=users.findById(userId).orElseThrow();activity.save(new RepoActivity(owner,repo,"sync","Refreshed "+repo.getName()+" from GitHub"));
        return repoView(repo);
    }
    @Transactional public void untrack(Long userId,Long repoId){TrackedRepository repo=repositories.findByIdAndOwner_Id(repoId,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Repository not found"));repositories.delete(repo);}
    private static String normalizeGithubUrl(String raw){
        try { URI uri=URI.create(raw.trim());String host=uri.getHost();String path=uri.getPath()==null?"":uri.getPath().replaceAll("/$","").replaceFirst("\\.git$","");if(!"https".equalsIgnoreCase(uri.getScheme())||!"github.com".equalsIgnoreCase(host)||path.split("/").length!=3)throw new IllegalArgumentException();return "https://github.com"+path; }
        catch(Exception ex){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Use a public GitHub repository URL such as https://github.com/owner/repository");}
    }
    private static String blankOr(String value,String fallback){return value==null||value.isBlank()?fallback:value.trim();}
    private static RepoView repoView(TrackedRepository r){return new RepoView(r.getId(),r.getName(),r.getUrl(),r.getLanguage(),r.getDescription(),r.getBranch(),r.isStarred(),r.getStars(),r.getIssues(),r.getPullRequests());}
    private static ActivityView activityView(RepoActivity a){return new ActivityView(a.getId(),a.getKind(),a.getTitle(),a.getRepository().getName(),a.getCreatedAt());}
    public record TrackRequest(@NotBlank @Size(max=120) String name,@NotBlank @Size(max=300) String url,@NotBlank @Size(max=48) String language,@Size(max=300) String description,@Size(max=80) String branch,@jakarta.validation.constraints.Min(0) Integer stars,@jakarta.validation.constraints.Min(0) Integer issues,@jakarta.validation.constraints.Min(0) Integer prs){}
    public record StarRequest(boolean starred){}
    public record RepoStats(@Size(max=48) String language,@Size(max=300) String description,@Size(max=80) String branch,@jakarta.validation.constraints.Min(0) int stars,@jakarta.validation.constraints.Min(0) int issues,@jakarta.validation.constraints.Min(0) int prs){}
    public record RepoView(Long id,String name,String url,String language,String description,String branch,boolean starred,int stars,int issues,int prs){}
    public record ActivityView(Long id,String kind,String title,String repository,Instant createdAt){}
    public record DashboardView(long contributions,int repositories,int starred,List<RepoView> repos,List<ActivityView> activity){}
}
