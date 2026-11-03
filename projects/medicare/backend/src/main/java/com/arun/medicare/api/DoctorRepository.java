package com.arun.medicare.api;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorRepository extends JpaRepository<Doctor,Long> {
    List<Doctor> findByAcceptingPatientsTrueAndSpecialtyIgnoreCaseOrderByName(String specialty);
    List<Doctor> findByAcceptingPatientsTrueOrderByName();
}
