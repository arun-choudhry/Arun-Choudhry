package com.arun.shopsphere.api;

import com.arun.shared.auth.AuthPrincipal;
import com.arun.shared.auth.AdminAccess;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class StoreController {
    private final StoreService store;
    public StoreController(StoreService store){this.store=store;}
    @GetMapping("/products") public List<StoreService.ProductView> products(@RequestParam(required=false) String q,@RequestParam(required=false) String category){return store.products(q,category);}
    @GetMapping("/admin/products") public List<StoreService.ProductView> adminProducts(@AuthenticationPrincipal AuthPrincipal user){AdminAccess.requireAdministrator(user);return store.adminProducts();}
    @PostMapping("/admin/products") @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.CREATED) public StoreService.ProductView addProduct(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody StoreService.AdminProductRequest request){AdminAccess.requireAdministrator(user);return store.addProduct(request);}
    @PatchMapping("/admin/products/{id}") public StoreService.ProductView updateProduct(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id,@Valid @RequestBody StoreService.AdminProductRequest request){AdminAccess.requireAdministrator(user);return store.updateProduct(id,request);}
    @PostMapping("/orders") public StoreService.OrderView checkout(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody StoreService.CheckoutRequest request){return store.checkout(user.id(),request);}
    @GetMapping("/orders") public List<StoreService.OrderView> orders(@AuthenticationPrincipal AuthPrincipal user){return store.orders(user.id());}
    @PatchMapping("/orders/{id}/cancel") public StoreService.OrderView cancel(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){return store.cancel(user.id(),id);}
    @GetMapping("/favorites") public List<Long> favorites(@AuthenticationPrincipal AuthPrincipal user){return store.favorites(user.id());}
    @PutMapping("/favorites/{productId}") public List<Long> favorite(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long productId){return store.setFavorite(user.id(),productId,true);}
    @DeleteMapping("/favorites/{productId}") public List<Long> unfavorite(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long productId){return store.setFavorite(user.id(),productId,false);}
}
