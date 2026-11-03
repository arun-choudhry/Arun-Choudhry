package com.arun.learnloop.api;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LearningService {
    private final CourseRepository courses; private final CourseLessonRepository lessons; private final LessonProgressRepository progress; private final UserAccountRepository users;
    public LearningService(CourseRepository courses,CourseLessonRepository lessons,LessonProgressRepository progress,UserAccountRepository users){this.courses=courses;this.lessons=lessons;this.progress=progress;this.users=users;}
    @Transactional(readOnly=true) public List<CourseView> courses(){return courses.findAll().stream().map(course->new CourseView(course.getId(),course.getTitle(),course.getCategory(),course.getLessons(),course.getDuration(),course.getTeacher(),course.getDescription(),lessons.findByCourse_IdOrderByLessonNumber(course.getId()).stream().map(CourseLesson::getTitle).toList())).toList();}
    @Transactional(readOnly=true) public List<ProgressView> progress(Long userId){return progress.findByUser_IdOrderByCompletedAtDesc(userId).stream().map(LearningService::view).toList();}
    @Transactional public ProgressView complete(Long userId,CompleteLesson request){
        Course course=courses.findById(request.courseId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Course not found"));
        if(request.lessonNumber()<1||request.lessonNumber()>course.getLessons())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Lesson number is outside this course");
        var existing=progress.findByUser_IdAndCourse_IdAndLessonNumber(userId,course.getId(),request.lessonNumber());
        if(existing.isPresent())return view(existing.get());
        UserAccount user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return view(progress.save(new LessonProgress(user,course,request.lessonNumber())));
    }
    @Transactional public void undo(Long userId,String courseId,int lessonNumber){
        if(!courses.existsById(courseId))throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Course not found");
        progress.deleteByUser_IdAndCourse_IdAndLessonNumber(userId,courseId,lessonNumber);
    }
    @Transactional(readOnly=true) public Overview overview(){List<Course> all=courses.findAll();return new Overview(all.size(),all.stream().mapToInt(Course::getLessons).sum());}
    private static ProgressView view(LessonProgress p){return new ProgressView(p.getId(),p.getCourse().getId(),p.getLessonNumber(),p.getCompletedAt());}
    public record CompleteLesson(@NotBlank String courseId,@Min(1) int lessonNumber){}
    public record CourseView(String id,String title,String category,int lessonCount,String duration,String teacher,String description,List<String> lessons){}
    public record ProgressView(Long id,String courseId,int lessonNumber,Instant completedAt){}
    public record Overview(int courses,int lessons){}
}
