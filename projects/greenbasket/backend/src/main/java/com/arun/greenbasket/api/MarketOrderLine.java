package com.arun.greenbasket.api;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name="market_order_lines")
public class MarketOrderLine {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="order_id",nullable=false) private MarketOrder order;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="produce_id",nullable=false) private ProduceItem produce;
    @Column(nullable=false) private int quantity;
    @Column(name="unit_price",nullable=false,precision=10,scale=2) private BigDecimal unitPrice;
    protected MarketOrderLine(){}
    public MarketOrderLine(ProduceItem produce,int quantity,BigDecimal unitPrice){this.produce=produce;this.quantity=quantity;this.unitPrice=unitPrice;}
    public void setOrder(MarketOrder order){this.order=order;} public ProduceItem getProduce(){return produce;} public int getQuantity(){return quantity;} public BigDecimal getUnitPrice(){return unitPrice;}
}
