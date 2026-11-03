package com.arun.shopsphere.api;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration class StoreSeed {
    @SuppressWarnings({"null", "unused"})
    @Bean ApplicationRunner seedProducts(StoreProductRepository products){return args->{if(products.count()==0) products.saveAll(List.of(
        new StoreProduct("SPH-001","Cloud Ceramic Set","Home",new BigDecimal("48.00"),"Small batch · 2 pieces",18),
        new StoreProduct("SPH-002","Everyday Tote","Carry",new BigDecimal("32.00"),"Recycled cotton · 3 colors",25),
        new StoreProduct("SPH-003","Sunday Pour-over","Home",new BigDecimal("64.00"),"Made for slow mornings",12),
        new StoreProduct("SPH-004","Soft Form Planter","Living",new BigDecimal("28.00"),"Hand-finished · 4 sizes",20),
        new StoreProduct("SPH-005","Ridge Desk Lamp","Living",new BigDecimal("86.00"),"Warm dimmable light",9),
        new StoreProduct("SPH-006","Field Notes Pack","Carry",new BigDecimal("18.00"),"Three notebooks · 120 pages",50)
    ));};}
}
