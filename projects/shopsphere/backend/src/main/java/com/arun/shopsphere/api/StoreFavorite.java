package com.arun.shopsphere.api;

import java.time.Instant;

import com.arun.shared.auth.UserAccount;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity @Table(name="store_favorites",uniqueConstraints=@UniqueConstraint(name="uq_store_favorite_user_product",columnNames={"user_id","product_id"}))
public class StoreFavorite {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false)@SuppressWarnings("unused")
 private UserAccount user;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="product_id",nullable=false) private StoreProduct product;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
    protected StoreFavorite(){}
    public StoreFavorite(UserAccount user,StoreProduct product){this.user=user;this.product=product;}
    public Long getId(){return id;} public StoreProduct getProduct(){return product;} public Instant getCreatedAt(){return createdAt;}
}
