package com.arun.greenbasket.api;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration class MarketSeed {
    @Bean ApplicationRunner seedProduce(ProduceRepository produce){return args->{if(produce.count()==0)produce.saveAll(List.of(
        new ProduceItem("GB-001","Heirloom tomatoes","Sunrise Patch","Vegetables",new BigDecimal("4.50"),"per basket","Sweet, sun-ripened mix",30),
        new ProduceItem("GB-002","Market greens","Riverbend Farm","Greens",new BigDecimal("3.75"),"per bunch","Picked this morning",24),
        new ProduceItem("GB-003","Honeycrisp apples","North Orchard","Fruit",new BigDecimal("5.25"),"per bag","Crisp with a floral finish",40),
        new ProduceItem("GB-004","Rainbow carrots","Sunrise Patch","Vegetables",new BigDecimal("3.25"),"per bunch","A little sweet, very bright",28),
        new ProduceItem("GB-005","Fresh basil","Riverbend Farm","Greens",new BigDecimal("2.50"),"per bunch","Fragrant, tender leaves",18),
        new ProduceItem("GB-006","Golden pears","North Orchard","Fruit",new BigDecimal("4.75"),"per bag","Soft, juicy, locally grown",20)
    ));};}
}
