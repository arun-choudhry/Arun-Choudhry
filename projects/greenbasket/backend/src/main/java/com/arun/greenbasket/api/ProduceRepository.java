package com.arun.greenbasket.api;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProduceRepository extends JpaRepository<ProduceItem,Long> {
    @Query("select p from ProduceItem p where p.available=true and (:q = '' or lower(p.name) like lower(concat('%',:q,'%')) or lower(p.farm) like lower(concat('%',:q,'%'))) and (:category = '' or lower(p.category)=lower(:category)) order by p.category,p.name")
    List<ProduceItem> search(@Param("q") String query,@Param("category") String category);
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select p from ProduceItem p where p.id=:id and p.available=true") Optional<ProduceItem> findForOrder(@Param("id") Long id);
}
