package com.arun.devpulse.api;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepoActivityRepository extends JpaRepository<RepoActivity,Long> {
    List<RepoActivity> findTop30ByUser_IdOrderByCreatedAtDesc(Long userId);
    long countByUser_Id(Long userId);
}
