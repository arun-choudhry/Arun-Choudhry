package com.arun.shared.auth;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.HtmlUtils;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final String frontendOrigin;
    private final String projectRoute;
    private final String projectName;

    public AuthController(
        AuthService auth,
        @Value("${app.frontend-origin:http://localhost:4000}") String frontendOrigin,
        @Value("${app.project-route:/projects/shopsphere/}") String projectRoute,
        @Value("${spring.application.name:portfolio}") String projectName
    ) {
        this.auth = auth;
        this.frontendOrigin = frontendOrigin.replaceAll("/+$", "");
        this.projectRoute = projectRoute.startsWith("/") ? projectRoute : "/" + projectRoute;
        this.projectName = projectName;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AuthService.RegistrationResponse register(@Valid @RequestBody AuthService.RegisterRequest request) {
        return auth.register(request);
    }

    @PostMapping("/login")
    public AuthService.AuthResponse login(@Valid @RequestBody AuthService.LoginRequest request) {
        return auth.login(request);
    }

    @PostMapping("/verification/resend")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AuthService.ResendResponse resend(@Valid @RequestBody AuthService.ResendRequest request) {
        return auth.resendVerification(request.email());
    }

    @GetMapping(value = "/verify", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> verify(@RequestParam String token) {
        boolean verified = auth.verifyEmail(token);
        String title = verified ? "Email verified" : "Verification link expired";
        String message = verified
            ? "Your email is verified. You can now sign in to your project."
            : "This verification link is invalid or has expired. Return to the project and request a new link.";
        String destination = HtmlUtils.htmlEscape(frontendOrigin + projectRoute);
        String page = "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            + "<title>" + title + "</title><body style=\"margin:0;min-height:100vh;display:grid;place-items:center;background:#10151d;color:#eef3f7;font:16px system-ui,sans-serif\">"
            + "<main style=\"max-width:520px;padding:40px;border:1px solid #ffffff22;border-radius:20px;background:#ffffff0a\">"
            + "<p style=\"color:#79e2c3;letter-spacing:.12em;text-transform:uppercase;font-size:12px\">" + HtmlUtils.htmlEscape(projectName) + "</p>"
            + "<h1>" + title + "</h1><p style=\"line-height:1.6;color:#b5c0ca\">" + message + "</p>"
            + "<a style=\"display:inline-block;margin-top:12px;padding:12px 18px;border-radius:10px;background:#79e2c3;color:#10151d;text-decoration:none;font-weight:700\" href=\""
            + destination + "\">Return to the project</a></main></body></html>";
        return ResponseEntity.status(verified ? HttpStatus.OK : HttpStatus.BAD_REQUEST)
            .contentType(MediaType.TEXT_HTML)
            .body(page);
    }

    @GetMapping("/me")
    public AuthService.UserView me(@AuthenticationPrincipal AuthPrincipal user) {
        if (user == null) throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return new AuthService.UserView(user.id(), user.displayName(), user.email(), user.role());
    }
}
