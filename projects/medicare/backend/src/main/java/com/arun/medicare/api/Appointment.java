package com.arun.medicare.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name="appointments")
public class Appointment {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="patient_id",nullable=false) private UserAccount patient;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="doctor_id",nullable=false) private Doctor doctor;
    @Column(name="appointment_date",nullable=false) private LocalDate appointmentDate;
    @Column(name="time_slot",nullable=false,length=24) private String time;
    @Column(nullable=false,length=24) private String mode;
    @Column(nullable=false,length=24) private String status="REQUESTED";
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
    protected Appointment(){}
    public Appointment(UserAccount patient,Doctor doctor,LocalDate date,String time,String mode){this.patient=patient;this.doctor=doctor;this.appointmentDate=date;this.time=time;this.mode=mode;}
    public void cancel(){status="CANCELLED";}
    public Long getId(){return id;} public UserAccount getPatient(){return patient;} public Doctor getDoctor(){return doctor;} public LocalDate getAppointmentDate(){return appointmentDate;} public String getTime(){return time;} public String getMode(){return mode;} public String getStatus(){return status;} public Instant getCreatedAt(){return createdAt;}
}
