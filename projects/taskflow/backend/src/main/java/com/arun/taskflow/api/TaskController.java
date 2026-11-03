package com.arun.taskflow.api;

import com.arun.shared.auth.AuthPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;
    public TaskController(TaskService service){this.service=service;}
    @GetMapping public List<TaskService.TaskView> list(@AuthenticationPrincipal AuthPrincipal user){return service.list(user.id());}
    @GetMapping("/metrics") public TaskService.Metrics metrics(@AuthenticationPrincipal AuthPrincipal user){return service.metrics(user.id());}
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public TaskService.TaskView create(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody TaskService.CreateTask request){return service.create(user.id(),request);}
    @PatchMapping("/{id}/status") public TaskService.TaskView advance(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id,@Valid @RequestBody TaskService.MoveTask request){return service.advance(user.id(),id,request);}
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){service.delete(user.id(),id);}
}
