package com.arun.greenbasket.api;

import com.arun.shared.auth.AuthPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class MarketController {
    private final MarketService market;
    public MarketController(MarketService market){this.market=market;}
    @GetMapping("/produce") public List<MarketService.ProduceView> produce(@RequestParam(required=false) String category,@RequestParam(required=false) String q){return market.produce(q,category);}
    @PostMapping("/orders") public MarketService.OrderView checkout(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody MarketService.CheckoutRequest request){return market.checkout(user.id(),request);}
    @GetMapping("/orders") public List<MarketService.OrderView> orders(@AuthenticationPrincipal AuthPrincipal user){return market.orders(user.id());}
    @PatchMapping("/orders/{id}/cancel") public MarketService.OrderView cancel(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){return market.cancel(user.id(),id);}
}
