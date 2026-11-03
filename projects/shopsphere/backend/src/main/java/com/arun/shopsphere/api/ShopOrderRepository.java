package com.arun.shopsphere.api;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopOrderRepository extends JpaRepository<ShopOrder,Long> {
    List<ShopOrder> findByUser_IdOrderByCreatedAtDesc(Long userId);
    Optional<ShopOrder> findByIdAndUser_Id(Long id,Long userId);
}
