package com.arun.greenbasket.api;

import com.arun.shared.auth.UserAccount;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name="market_orders")
public class MarketOrder {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="customer_id",nullable=false) private UserAccount customer;
    @Column(nullable=false,length=24) private String status="RECEIVED";
    @Column(nullable=false,precision=10,scale=2) private BigDecimal total;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
    @OneToMany(mappedBy="order",cascade=CascadeType.ALL,orphanRemoval=true) private List<MarketOrderLine> items=new ArrayList<>();
    protected MarketOrder(){}
    public MarketOrder(UserAccount customer,BigDecimal total){this.customer=customer;this.total=total;}
    public void addItem(MarketOrderLine item){items.add(item);item.setOrder(this);} public void cancel(){status="CANCELLED";}
    public Long getId(){return id;} public UserAccount getCustomer(){return customer;} public String getStatus(){return status;} public BigDecimal getTotal(){return total;} public Instant getCreatedAt(){return createdAt;} public List<MarketOrderLine> getItems(){return items;}
}
