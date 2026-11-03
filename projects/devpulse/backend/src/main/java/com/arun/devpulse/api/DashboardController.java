package com.arun.devpulse.api;

import com.arun.shared.auth.AuthPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class DashboardController {
    private final DashboardService service;
    public DashboardController(DashboardService service){this.service=service;}
    @GetMapping("/dashboard") public DashboardService.DashboardView dashboard(@AuthenticationPrincipal AuthPrincipal user){return service.dashboard(user.id());}
    @PostMapping("/repositories") @ResponseStatus(HttpStatus.CREATED) public DashboardService.RepoView track(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody DashboardService.TrackRequest request){return service.track(user.id(),request);}
    @PatchMapping("/repositories/{id}/star") public DashboardService.RepoView star(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id,@RequestBody DashboardService.StarRequest request){return service.star(user.id(),id,request);}
    @PatchMapping("/repositories/{id}/refresh") public DashboardService.RepoView refresh(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id,@Valid @RequestBody DashboardService.RepoStats request){return service.refresh(user.id(),id,request);}
    @DeleteMapping("/repositories/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void untrack(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){service.untrack(user.id(),id);}
}
