package com.arun.taskflow.api;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {
    private static final Map<String,String> NEXT_STATUS=Map.of("To do","In progress","In progress","Done","Done","To do");
    private final ProjectTaskRepository tasks; private final UserAccountRepository users;
    public TaskService(ProjectTaskRepository tasks,UserAccountRepository users){this.tasks=tasks;this.users=users;}
    @Transactional(readOnly=true) public List<TaskView> list(Long ownerId){return tasks.findByOwner_IdOrderByCreatedAtDesc(ownerId).stream().map(TaskService::view).toList();}
    @Transactional public TaskView create(Long ownerId,CreateTask request){
        UserAccount owner=users.findById(ownerId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        String priority=request.priority()==null?"Medium":request.priority().trim();
        if(!List.of("High","Medium","Low").contains(priority)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Priority must be High, Medium, or Low");
        String due=request.due()==null||request.due().isBlank()?"No date":request.due().trim();
        ProjectTask task=tasks.save(new ProjectTask(owner,request.title().trim(),request.project()==null||request.project().isBlank()?"Workspace":request.project().trim(),priority,"To do",due));return view(task);
    }
    @Transactional public TaskView advance(Long ownerId,Long id,MoveTask request){
        ProjectTask task=tasks.findByIdAndOwner_Id(id,ownerId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Task not found"));
        if(!NEXT_STATUS.containsKey(task.getStatus())||!NEXT_STATUS.get(task.getStatus()).equals(request.status())) throw new ResponseStatusException(HttpStatus.CONFLICT,"Task must move to the next workflow stage");
        task.updateStatus(request.status());return view(task);
    }
    @Transactional public void delete(Long ownerId,Long id){ProjectTask task=tasks.findByIdAndOwner_Id(id,ownerId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Task not found"));tasks.delete(task);}
    @Transactional(readOnly=true) public Metrics metrics(Long ownerId){List<ProjectTask> all=tasks.findByOwner_IdOrderByCreatedAtDesc(ownerId);long open=all.stream().filter(t->!t.getStatus().equals("Done")).count();long done=all.stream().filter(t->t.getStatus().equals("Done")).count();return new Metrics(all.size(),open,done);}
    private static TaskView view(ProjectTask t){return new TaskView(t.getId(),t.getTitle(),t.getProject(),t.getPriority(),t.getStatus(),t.getDue(),t.getCreatedAt(),t.getUpdatedAt());}
    public record CreateTask(@NotBlank @Size(max=180) String title,@Size(max=100) String project,String priority,@Size(max=60) String due){}
    public record MoveTask(@NotBlank String status){}
    public record TaskView(Long id,String title,String project,String priority,String status,String due,Instant createdAt,Instant updatedAt){}
    public record Metrics(long total,long open,long completed){}
}
