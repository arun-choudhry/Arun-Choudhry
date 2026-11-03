package com.arun.greenbasket.api;

import com.arun.shared.auth.UserAccount;
import com.arun.shared.auth.UserAccountRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MarketService {
    private final ProduceRepository produce; private final MarketOrderRepository orders; private final UserAccountRepository users;
    public MarketService(ProduceRepository produce,MarketOrderRepository orders,UserAccountRepository users){this.produce=produce;this.orders=orders;this.users=users;}
    public List<ProduceView> produce(String query,String category){return produce.search(blank(query),blank(category)).stream().map(MarketService::view).toList();}
    @Transactional public OrderView checkout(Long customerId,CheckoutRequest request){
        if(request.items()==null||request.items().isEmpty())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Your basket is empty");
        UserAccount customer=users.findById(customerId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        List<ResolvedLine> lines=new ArrayList<>();BigDecimal total=BigDecimal.ZERO;
        for(CheckoutLine line:request.items()){
            ProduceItem item=produce.findForOrder(line.produceId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Produce item not found"));
            if(item.getStock()<line.quantity())throw new ResponseStatusException(HttpStatus.CONFLICT,item.getName()+" has only "+item.getStock()+" available");
            item.reduceStock(line.quantity());total=total.add(item.getPrice().multiply(BigDecimal.valueOf(line.quantity())));lines.add(new ResolvedLine(item,line.quantity()));
        }
        MarketOrder order=new MarketOrder(customer,total);lines.forEach(line->order.addItem(new MarketOrderLine(line.produce(),line.quantity(),line.produce().getPrice())));return view(orders.save(order));
    }
    @Transactional(readOnly=true) public List<OrderView> orders(Long customerId){return orders.findByCustomer_IdOrderByCreatedAtDesc(customerId).stream().map(MarketService::view).toList();}
    @Transactional public OrderView cancel(Long customerId,Long orderId){MarketOrder order=orders.findByIdAndCustomer_Id(orderId,customerId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found"));if(!order.getStatus().equals("RECEIVED"))throw new ResponseStatusException(HttpStatus.CONFLICT,"This order can no longer be cancelled");order.getItems().forEach(line->line.getProduce().restoreStock(line.getQuantity()));order.cancel();return view(order);}
    private static String blank(String value){return value==null||value.isBlank()?"":value.trim();}
    private static ProduceView view(ProduceItem p){return new ProduceView(p.getId(),p.getName(),p.getFarm(),p.getCategory(),p.getPrice(),p.getUnit(),p.getDescription(),p.getStock());}
    private static OrderView view(MarketOrder o){return new OrderView(o.getId(),o.getStatus(),o.getTotal(),o.getCreatedAt(),o.getItems().stream().map(i->new OrderLineView(i.getProduce().getId(),i.getProduce().getName(),i.getQuantity(),i.getUnitPrice())).toList());}
    private record ResolvedLine(ProduceItem produce,int quantity){}
    public record CheckoutLine(@NotNull Long produceId,@Min(1) @Max(40) int quantity){}
    public record CheckoutRequest(@NotEmpty List<@Valid CheckoutLine> items){}
    public record ProduceView(Long id,String name,String farm,String category,BigDecimal price,String unit,String description,int stock){}
    public record OrderLineView(Long produceId,String produce,int quantity,BigDecimal unitPrice){}
    public record OrderView(Long id,String status,BigDecimal total,Instant createdAt,List<OrderLineView> items){}
}
