package com.arun.greenbasket.api;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name="produce")
public class ProduceItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,unique=true,length=40) private String sku;
    @Column(nullable=false,length=120) private String name;
    @Column(nullable=false,length=120) private String farm;
    @Column(nullable=false,length=40) private String category;
    @Column(nullable=false,precision=10,scale=2) private BigDecimal price;
    @Column(nullable=false,length=32) private String unit;
    @Column(nullable=false,length=240) private String description;
    @Column(nullable=false) private int stock;
    @Column(nullable=false) private boolean available=true;
    protected ProduceItem(){}
    public ProduceItem(String sku,String name,String farm,String category,BigDecimal price,String unit,String description,int stock){this.sku=sku;this.name=name;this.farm=farm;this.category=category;this.price=price;this.unit=unit;this.description=description;this.stock=stock;}
    public void reduceStock(int amount){stock-=amount;} public void restoreStock(int amount){stock+=amount;}
    public Long getId(){return id;} public String getSku(){return sku;} public String getName(){return name;} public String getFarm(){return farm;} public String getCategory(){return category;} public BigDecimal getPrice(){return price;} public String getUnit(){return unit;} public String getDescription(){return description;} public int getStock(){return stock;} public boolean isAvailable(){return available;}
}
