package com.arun.shopsphere.api;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name = "products")
public class StoreProduct {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true, length = 40) private String sku;
    @Column(nullable = false, length = 120) private String name;
    @Column(nullable = false, length = 48) private String category;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal price;
    @Column(nullable = false, length = 240) private String description;
    @Column(nullable = false) private int stock;
    @Column(nullable = false) private boolean active = true;
    protected StoreProduct() {}
    public StoreProduct(String sku, String name, String category, BigDecimal price, String description, int stock) { this.sku=sku; this.name=name; this.category=category; this.price=price; this.description=description; this.stock=stock; this.active=true; }
    public Long getId(){return id;} public String getSku(){return sku;} public String getName(){return name;} public String getCategory(){return category;} public BigDecimal getPrice(){return price;} public String getDescription(){return description;} public int getStock(){return stock;} public boolean isActive(){return active;}
    public void reduceStock(int quantity){stock-=quantity;} public void restoreStock(int quantity){stock+=quantity;}
    public void update(String sku,String name,String category,BigDecimal price,String description,int stock){this.sku=sku;this.name=name;this.category=category;this.price=price;this.description=description;this.stock=stock;this.active=true;}
}
