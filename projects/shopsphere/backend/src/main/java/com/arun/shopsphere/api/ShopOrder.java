package com.arun.shopsphere.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "shop_orders")
public class ShopOrder {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="user_id", nullable=false) private UserAccount user;
    @Column(nullable=false, length=24) private String status;
    @Column(nullable=false, precision=10, scale=2) private BigDecimal total;
    @Column(name="created_at", nullable=false, updatable=false) private Instant createdAt=Instant.now();
    @OneToMany(mappedBy="order", cascade=CascadeType.ALL, orphanRemoval=true) private List<ShopOrderItem> items=new ArrayList<>();
    protected ShopOrder() {}
    public ShopOrder(UserAccount user, BigDecimal total){this.user=user;this.total=total;status="PLACED";}
    public void addItem(ShopOrderItem item){items.add(item);item.setOrder(this);} public void cancel(){status="CANCELLED";}
    public Long getId(){return id;} public UserAccount getUser(){return user;} public String getStatus(){return status;} public BigDecimal getTotal(){return total;} public Instant getCreatedAt(){return createdAt;} public List<ShopOrderItem> getItems(){return items;}
}
