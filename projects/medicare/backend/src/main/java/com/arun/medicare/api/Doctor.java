package com.arun.medicare.api;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name="doctors")
public class Doctor {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=120) private String name;
    @Column(nullable=false,length=60) private String specialty;
    @Column(nullable=false,precision=3,scale=2) private BigDecimal rating;
    @Column(name="experience_years",nullable=false) private int experienceYears;
    @Column(name="next_opening",nullable=false,length=80) private String nextOpening;
    @Column(nullable=false) private boolean acceptingPatients=true;
    protected Doctor(){}
    public Doctor(String name,String specialty,BigDecimal rating,int experienceYears,String nextOpening){this.name=name;this.specialty=specialty;this.rating=rating;this.experienceYears=experienceYears;this.nextOpening=nextOpening;}
    public Long getId(){return id;} public String getName(){return name;} public String getSpecialty(){return specialty;} public BigDecimal getRating(){return rating;} public int getExperienceYears(){return experienceYears;} public String getNextOpening(){return nextOpening;} public boolean isAcceptingPatients(){return acceptingPatients;}
}
