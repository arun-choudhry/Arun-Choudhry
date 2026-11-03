package com.arun.medicare.api;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<Appointment,Long> {
    List<Appointment> findByPatient_IdOrderByAppointmentDateDescTimeDesc(Long patientId);
    Optional<Appointment> findByIdAndPatient_Id(Long id,Long patientId);
    boolean existsByDoctor_IdAndAppointmentDateAndTimeAndStatusNot(Long doctorId,LocalDate date,String time,String cancelledStatus);
    List<Appointment> findAllByOrderByAppointmentDateDescTimeDesc();
}
