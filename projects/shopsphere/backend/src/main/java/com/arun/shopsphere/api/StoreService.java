package com.arun.shopsphere.api;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@Service
public class StoreService {
    private final StoreProductRepository products; private final ShopOrderRepository orders; private final StoreFavoriteRepository favorites; private final UserAccountRepository users;
    public StoreService(StoreProductRepository products,ShopOrderRepository orders,StoreFavoriteRepository favorites,UserAccountRepository users){this.products=products;this.orders=orders;this.favorites=favorites;this.users=users;}
    public List<ProductView> products(String query,String category){return products.search(blankToEmpty(query),blankToEmpty(category)).stream().map(StoreService::view).toList();}
    @Transactional(readOnly=true) public List<ProductView> adminProducts(){return products.findAllByOrderByName().stream().map(StoreService::view).toList();}
    @Transactional public ProductView addProduct(AdminProductRequest request){
        String sku=request.sku().trim().toUpperCase();
        if(products.existsBySkuIgnoreCase(sku))throw new ResponseStatusException(HttpStatus.CONFLICT,"That product SKU already exists");
        StoreProduct product=new StoreProduct(sku,request.name().trim(),request.category().trim(),request.price(),request.description().trim(),request.stock());
        return view(products.save(product));
    }
    @Transactional public ProductView updateProduct(Long id,AdminProductRequest request){
        StoreProduct product=products.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));
        String sku=request.sku().trim().toUpperCase();
        if(!product.getSku().equalsIgnoreCase(sku)&&products.existsBySkuIgnoreCase(sku))throw new ResponseStatusException(HttpStatus.CONFLICT,"That product SKU already exists");
        product.update(sku,request.name().trim(),request.category().trim(),request.price(),request.description().trim(),request.stock());
        return view(product);
    }
    @SuppressWarnings("null")
    @Transactional public OrderView checkout(Long userId,CheckoutRequest request){
        if(request.items()==null||request.items().isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Your bag is empty");
        UserAccount user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        List<ResolvedLine> lines=new ArrayList<>(); BigDecimal total=BigDecimal.ZERO;
        for(CheckoutLine line:request.items()){
            StoreProduct product=products.findForCheckout(line.productId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));
            if(product.getStock()<line.quantity()) throw new ResponseStatusException(HttpStatus.CONFLICT,product.getName()+" does not have enough stock");
            product.reduceStock(line.quantity()); total=total.add(product.getPrice().multiply(BigDecimal.valueOf(line.quantity()))); lines.add(new ResolvedLine(product,line.quantity()));
        }
        ShopOrder order=new ShopOrder(user,total); lines.forEach(line->order.addItem(new ShopOrderItem(line.product(),line.quantity(),line.product().getPrice())));
        return view(orders.save(order));
    }
    @Transactional(readOnly=true) public List<OrderView> orders(Long userId){return orders.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(StoreService::view).toList();}
    @Transactional(readOnly=true) public List<Long> favorites(Long userId){return favorites.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(favorite->favorite.getProduct().getId()).toList();}
    @SuppressWarnings("null")
    @Transactional public List<Long> setFavorite(Long userId,Long productId,boolean favorite){
        if(favorite&&!favorites.existsByUser_IdAndProduct_Id(userId,productId)){
            UserAccount user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
            StoreProduct product=products.findById(productId).filter(StoreProduct::isActive).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));
            favorites.save(new StoreFavorite(user,product));
        } else if(!favorite) favorites.deleteByUser_IdAndProduct_Id(userId,productId);
        return favorites(userId);
    }
    @Transactional public OrderView cancel(Long userId,Long orderId){
        ShopOrder order=orders.findByIdAndUser_Id(orderId,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found"));
        if(!order.getStatus().equals("PLACED")) throw new ResponseStatusException(HttpStatus.CONFLICT,"Only placed orders can be cancelled");
        order.getItems().forEach(item->item.getProduct().restoreStock(item.getQuantity())); order.cancel(); return view(order);
    }
    private static String blankToEmpty(String value){return value==null||value.isBlank()?"":value.trim();}
    private static ProductView view(StoreProduct p){return new ProductView(p.getId(),p.getName(),p.getCategory(),p.getPrice(),p.getDescription(),p.getStock());}
    private static OrderView view(ShopOrder order){List<OrderLineView> lines=order.getItems().stream().map(i->new OrderLineView(i.getProduct().getId(),i.getProduct().getName(),i.getQuantity(),i.getUnitPrice())).toList();return new OrderView(order.getId(),order.getStatus(),order.getTotal(),order.getCreatedAt(),lines);}
    private record ResolvedLine(StoreProduct product,int quantity){}
    public record CheckoutLine(@NotNull Long productId,@Min(1) @Max(20) int quantity){}
    public record CheckoutRequest(@NotEmpty List<@Valid CheckoutLine> items){}
    public record AdminProductRequest(
        @NotBlank @jakarta.validation.constraints.Size(max=40) String sku,
        @NotBlank @jakarta.validation.constraints.Size(max=120) String name,
        @NotBlank @jakarta.validation.constraints.Size(max=48) String category,
        @NotNull @DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal price,
        @NotBlank @jakarta.validation.constraints.Size(max=240) String description,
        @Min(0) @Max(1000000) int stock
    ){}
    public record ProductView(Long id,String name,String category,BigDecimal price,String description,int stock){}
    public record OrderLineView(Long productId,String product,int quantity,BigDecimal unitPrice){}
    public record OrderView(Long id,String status,BigDecimal total,Instant createdAt,List<OrderLineView> items){}
}
