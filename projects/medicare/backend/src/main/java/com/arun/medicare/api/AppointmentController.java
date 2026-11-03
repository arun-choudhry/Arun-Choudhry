package com.arun.medicare.api;

import com.arun.shared.auth.AuthPrincipal;
import com.arun.shared.auth.AdminAccess;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class AppointmentController {
    private final AppointmentService service;
    public AppointmentController(AppointmentService service){this.service=service;}
    @GetMapping("/doctors") public List<AppointmentService.DoctorView> doctors(@RequestParam(required=false) String specialty){return service.doctors(specialty);}
    @GetMapping("/appointments") public List<AppointmentService.AppointmentView> appointments(@AuthenticationPrincipal AuthPrincipal user){return service.appointments(user.id());}
    @GetMapping("/admin/appointments") public List<AppointmentService.AppointmentView> adminAppointments(@AuthenticationPrincipal AuthPrincipal user){AdminAccess.requireAdministrator(user);return service.adminAppointments();}
    @PostMapping("/admin/appointments") @ResponseStatus(HttpStatus.CREATED) public AppointmentService.AppointmentView adminBook(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody AppointmentService.AdminBookRequest request){AdminAccess.requireAdministrator(user);return service.adminBook(request);}
    @PatchMapping("/admin/appointments/{id}/cancel") public AppointmentService.AppointmentView adminCancel(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){AdminAccess.requireAdministrator(user);return service.adminCancel(id);}
    @PostMapping("/appointments") @ResponseStatus(HttpStatus.CREATED) public AppointmentService.AppointmentView book(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody AppointmentService.BookRequest request){return service.book(user.id(),request);}
    @PatchMapping("/appointments/{id}/cancel") public AppointmentService.AppointmentView cancel(@AuthenticationPrincipal AuthPrincipal user,@PathVariable Long id){return service.cancel(user.id(),id);}
}
