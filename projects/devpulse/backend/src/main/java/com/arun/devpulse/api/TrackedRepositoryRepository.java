package com.arun.devpulse.api;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackedRepositoryRepository extends JpaRepository<TrackedRepository,Long> {
    List<TrackedRepository> findByOwner_IdOrderByTrackedAtDesc(Long ownerId);
    Optional<TrackedRepository> findByIdAndOwner_Id(Long id,Long ownerId);
    boolean existsByOwner_IdAndUrlIgnoreCase(Long ownerId,String url);
}
