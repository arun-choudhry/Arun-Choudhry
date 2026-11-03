package com.arun.greenbasket.api;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MarketOrderRepository extends JpaRepository<MarketOrder,Long> {
    List<MarketOrder> findByCustomer_IdOrderByCreatedAtDesc(Long userId);
    Optional<MarketOrder> findByIdAndCustomer_Id(Long id,Long userId);
}
