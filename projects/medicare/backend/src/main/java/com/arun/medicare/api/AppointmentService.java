package com.arun.medicare.api;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AppointmentService {
    private final DoctorRepository doctors; private final AppointmentRepository appointments; private final UserAccountRepository users;
    public AppointmentService(DoctorRepository doctors,AppointmentRepository appointments,UserAccountRepository users){this.doctors=doctors;this.appointments=appointments;this.users=users;}
    @Transactional(readOnly=true) public List<DoctorView> doctors(String specialty){List<Doctor> list=specialty==null||specialty.isBlank()?doctors.findByAcceptingPatientsTrueOrderByName():doctors.findByAcceptingPatientsTrueAndSpecialtyIgnoreCaseOrderByName(specialty.trim());return list.stream().map(AppointmentService::view).toList();}
    @Transactional(readOnly=true) public List<AppointmentView> appointments(Long patientId){return appointments.findByPatient_IdOrderByAppointmentDateDescTimeDesc(patientId).stream().map(AppointmentService::view).toList();}
    @Transactional(readOnly=true) public List<AppointmentView> adminAppointments(){return appointments.findAllByOrderByAppointmentDateDescTimeDesc().stream().map(AppointmentService::view).toList();}
    @Transactional public AppointmentView book(Long patientId,BookRequest request){
        validateBooking(request.date(),request.time(),request.mode());
        Doctor doctor=doctors.findById(request.doctorId()).filter(Doctor::isAcceptingPatients).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Doctor is not available"));
        if(appointments.existsByDoctor_IdAndAppointmentDateAndTimeAndStatusNot(doctor.getId(),request.date(),request.time(),"CANCELLED")) throw new ResponseStatusException(HttpStatus.CONFLICT,"That appointment slot has already been requested");
        UserAccount patient=users.findById(patientId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return view(appointments.save(new Appointment(patient,doctor,request.date(),request.time(),request.mode())));
    }
    @Transactional public AppointmentView cancel(Long patientId,Long appointmentId){Appointment appointment=appointments.findByIdAndPatient_Id(appointmentId,patientId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Appointment not found"));if(!appointment.getStatus().equals("REQUESTED"))throw new ResponseStatusException(HttpStatus.CONFLICT,"Only requested appointments can be cancelled");appointment.cancel();return view(appointment);}
    @Transactional public AppointmentView adminBook(AdminBookRequest request){
        validateBooking(request.date(),request.time(),request.mode());
        Doctor doctor=doctors.findById(request.doctorId()).filter(Doctor::isAcceptingPatients).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Doctor is not available"));
        if(appointments.existsByDoctor_IdAndAppointmentDateAndTimeAndStatusNot(doctor.getId(),request.date(),request.time(),"CANCELLED"))throw new ResponseStatusException(HttpStatus.CONFLICT,"That appointment slot has already been requested");
        UserAccount patient=users.findByEmailIgnoreCase(request.patientEmail().trim().toLowerCase()).filter(UserAccount::isEmailVerified).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Verified MediCare account not found for that email"));
        return view(appointments.save(new Appointment(patient,doctor,request.date(),request.time(),request.mode())));
    }
    @Transactional public AppointmentView adminCancel(Long appointmentId){Appointment appointment=appointments.findById(appointmentId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Appointment not found"));if(!appointment.getStatus().equals("REQUESTED"))throw new ResponseStatusException(HttpStatus.CONFLICT,"Only requested appointments can be cancelled");appointment.cancel();return view(appointment);}
    private static void validateBooking(LocalDate date,String time,String mode){
        if(date.isBefore(LocalDate.now()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a future appointment date");
        if(!List.of("10:30 AM","1:15 PM","3:00 PM").contains(time))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose an available time slot");
        if(!List.of("In person","Video visit").contains(mode))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose an appointment type");
    }
    private static DoctorView view(Doctor d){return new DoctorView(d.getId(),d.getName(),d.getSpecialty(),d.getRating(),d.getExperienceYears(),d.getNextOpening());}
    private static AppointmentView view(Appointment a){return new AppointmentView(a.getId(),a.getPatient().getDisplayName(),a.getDoctor().getId(),a.getDoctor().getName(),a.getDoctor().getSpecialty(),a.getAppointmentDate(),a.getTime(),a.getMode(),a.getStatus(),a.getCreatedAt());}
    public record BookRequest(@NotNull Long doctorId,@NotNull LocalDate date,@NotBlank String time,@NotBlank String mode){}
    public record AdminBookRequest(@NotBlank @Email String patientEmail,@NotNull Long doctorId,@NotNull LocalDate date,@NotBlank String time,@NotBlank String mode){}
    public record DoctorView(Long id,String name,String specialty,java.math.BigDecimal rating,int experienceYears,String nextOpening){}
    public record AppointmentView(Long id,String patient,Long doctorId,String doctor,String specialty,LocalDate date,String time,String mode,String status,Instant createdAt){}
}
