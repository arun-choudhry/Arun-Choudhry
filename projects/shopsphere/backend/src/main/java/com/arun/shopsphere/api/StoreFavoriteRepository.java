package com.arun.shopsphere.api;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreFavoriteRepository extends JpaRepository<StoreFavorite,Long> {
    List<StoreFavorite> findByUser_IdOrderByCreatedAtDesc(Long userId);
    boolean existsByUser_IdAndProduct_Id(Long userId,Long productId);
    void deleteByUser_IdAndProduct_Id(Long userId,Long productId);
}
