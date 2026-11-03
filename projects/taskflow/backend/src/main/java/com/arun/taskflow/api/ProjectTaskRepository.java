package com.arun.taskflow.api;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask,Long> {
    List<ProjectTask> findByOwner_IdOrderByCreatedAtDesc(Long ownerId);
    Optional<ProjectTask> findByIdAndOwner_Id(Long id,Long ownerId);
}
