package com.arun.shopsphere.api;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name="shop_order_items")
public class ShopOrderItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="order_id",nullable=false) private ShopOrder order;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="product_id",nullable=false) private StoreProduct product;
    @Column(nullable=false) private int quantity;
    @Column(name="unit_price",nullable=false,precision=10,scale=2) private BigDecimal unitPrice;
    protected ShopOrderItem() {}
    public ShopOrderItem(StoreProduct product,int quantity,BigDecimal unitPrice){this.product=product;this.quantity=quantity;this.unitPrice=unitPrice;}
    public void setOrder(ShopOrder order){this.order=order;} public StoreProduct getProduct(){return product;} public int getQuantity(){return quantity;} public BigDecimal getUnitPrice(){return unitPrice;}
}
