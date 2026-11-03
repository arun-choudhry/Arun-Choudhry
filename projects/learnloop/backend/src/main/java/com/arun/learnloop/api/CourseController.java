package com.arun.learnloop.api;

import com.arun.shared.auth.AuthPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class CourseController {
    private final LearningService learning;
    public CourseController(LearningService learning){this.learning=learning;}
    @GetMapping("/courses") public List<LearningService.CourseView> courses(){return learning.courses();}
    @GetMapping("/overview") public LearningService.Overview overview(){return learning.overview();}
    @GetMapping("/progress") public List<LearningService.ProgressView> progress(@AuthenticationPrincipal AuthPrincipal user){return learning.progress(user.id());}
    @PostMapping("/progress") @ResponseStatus(HttpStatus.CREATED) public LearningService.ProgressView complete(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody LearningService.CompleteLesson request){return learning.complete(user.id(),request);}
    @DeleteMapping("/progress/{courseId}/{lessonNumber}") @ResponseStatus(HttpStatus.NO_CONTENT) public void undo(@AuthenticationPrincipal AuthPrincipal user,@PathVariable String courseId,@PathVariable int lessonNumber){learning.undo(user.id(),courseId,lessonNumber);}
}
