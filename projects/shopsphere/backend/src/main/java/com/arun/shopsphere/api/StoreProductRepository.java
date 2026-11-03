package com.arun.shopsphere.api;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StoreProductRepository extends JpaRepository<StoreProduct,Long> {
    boolean existsBySkuIgnoreCase(String sku);
    List<StoreProduct> findAllByOrderByName();
    @Query("select p from StoreProduct p where p.active=true and (:q = '' or lower(p.name) like lower(concat('%',:q,'%'))) and (:category = '' or lower(p.category)=lower(:category)) order by p.name")
    List<StoreProduct> search(@Param("q") String query,@Param("category") String category);
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select p from StoreProduct p where p.id=:id and p.active=true") Optional<StoreProduct> findForCheckout(@Param("id") Long id);
}
