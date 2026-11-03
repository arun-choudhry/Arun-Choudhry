package com.arun.medicare.api;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration class MedicareSeed {
    @Bean ApplicationRunner seedDoctors(DoctorRepository doctors){return args->{if(doctors.count()==0)doctors.saveAll(List.of(
        new Doctor("Olivia Chen","Cardiology",new BigDecimal("4.98"),12,"Today, 10:30 AM"),
        new Doctor("Marcus Reed","Dermatology",new BigDecimal("4.96"),9,"Today, 1:15 PM"),
        new Doctor("Amara Patel","Primary care",new BigDecimal("4.99"),15,"Tomorrow, 9:00 AM"),
        new Doctor("Noah Williams","Cardiology",new BigDecimal("4.93"),8,"Tomorrow, 11:45 AM")
    ));};}
}
