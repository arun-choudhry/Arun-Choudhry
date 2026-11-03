package com.arun.shared.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminConsoleController {
    private static final Set<String> SUPPORTED_SCHEMAS = Set.of(
        "shopsphere", "taskflow", "medicare", "learnloop", "devpulse", "greenbasket"
    );

    private final UserAccountRepository users;
    private final PasswordEncoder passwords;
    private final JdbcTemplate jdbc;
    private final String schema;

    public AdminConsoleController(
        UserAccountRepository users,
        PasswordEncoder passwords,
        JdbcTemplate jdbc,
        @Value("${DB_SCHEMA:shopsphere}") String configuredSchema
    ) {
        if (!SUPPORTED_SCHEMAS.contains(configuredSchema)) {
            throw new IllegalArgumentException("Unsupported admin schema");
        }
        this.users = users;
        this.passwords = passwords;
        this.jdbc = jdbc;
        this.schema = configuredSchema;
    }

    @GetMapping("/dashboard")
    public DashboardView dashboard(@AuthenticationPrincipal AuthPrincipal principal) {
        AdminAccess.requireAdministrator(principal);
        long userCount = count("app_users");
        Long verifiedCount = jdbc.queryForObject(
            "select count(*) from " + table("app_users") + " where email_verified = true", Long.class
        );
        long records = switch (schema) {
            case "shopsphere" -> count("shop_orders") + count("store_favorites");
            case "taskflow" -> count("tasks");
            case "medicare" -> count("appointments");
            case "learnloop" -> count("lesson_progress");
            case "devpulse" -> count("tracked_repositories") + count("repo_activity");
            case "greenbasket" -> count("market_orders");
            default -> 0;
        };
        return new DashboardView(schema, userCount, verifiedCount == null ? 0 : verifiedCount,
            userCount - (verifiedCount == null ? 0 : verifiedCount), records);
    }

    @GetMapping("/users")
    public List<AdminUserView> users(@AuthenticationPrincipal AuthPrincipal principal) {
        AdminAccess.requireAdministrator(principal);
        return users.findAllByOrderByCreatedAtDesc().stream()
            .map(user -> new AdminUserView(user.getId(), user.getDisplayName(), user.getEmail(),
                user.getRole(), user.isEmailVerified(), user.getCreatedAt()))
            .toList();
    }

    @GetMapping("/users/{userId}/data")
    public UserDataView userData(@AuthenticationPrincipal AuthPrincipal principal, @PathVariable Long userId) {
        AdminAccess.requireAdministrator(principal);
        UserAccount user = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found in this project"));
        List<DataSection> sections = new ArrayList<>();
        switch (schema) {
            case "shopsphere" -> {
                sections.add(section("Orders", "select id, status, total, created_at from " + table("shop_orders")
                    + " where user_id = ? order by created_at desc limit 25", userId));
                sections.add(section("Order items", "select o.id as order_id, p.name as product, i.quantity, i.unit_price "
                    + "from " + table("shop_order_items") + " i join " + table("shop_orders") + " o on o.id=i.order_id "
                    + "join " + table("products") + " p on p.id=i.product_id where o.user_id=? order by o.created_at desc limit 50", userId));
                sections.add(section("Favorites", "select p.id as product_id, p.name, p.category, p.price, f.created_at from "
                    + table("store_favorites") + " f join " + table("products") + " p on p.id=f.product_id "
                    + "where f.user_id=? order by f.created_at desc limit 25", userId));
            }
            case "taskflow" -> sections.add(section("Tasks", "select id, title, project_name, priority, status, due_label, created_at, updated_at from "
                + table("tasks") + " where owner_id=? order by created_at desc limit 50", userId));
            case "medicare" -> sections.add(section("Appointments", "select a.id, d.name as doctor, d.specialty, a.appointment_date, a.time_slot, a.mode, a.status, a.created_at from "
                + table("appointments") + " a join " + table("doctors") + " d on d.id=a.doctor_id "
                + "where a.patient_id=? order by a.appointment_date desc, a.time_slot desc limit 50", userId));
            case "learnloop" -> sections.add(section("Lesson progress", "select p.id, c.title as course, p.lesson_number, c.lesson_count, p.completed_at from "
                + table("lesson_progress") + " p join " + table("courses") + " c on c.course_id=p.course_id "
                + "where p.user_id=? order by p.completed_at desc limit 50", userId));
            case "devpulse" -> {
                sections.add(section("Tracked repositories", "select id, name, repo_url, language, starred, stars, open_issues, pull_requests, tracked_at from "
                    + table("tracked_repositories") + " where owner_id=? order by tracked_at desc limit 50", userId));
                sections.add(section("Repository activity", "select a.id, r.name as repository, a.kind, a.title, a.created_at from "
                    + table("repo_activity") + " a join " + table("tracked_repositories") + " r on r.id=a.repository_id "
                    + "where a.user_id=? order by a.created_at desc limit 50", userId));
            }
            case "greenbasket" -> {
                sections.add(section("Orders", "select id, status, total, created_at from " + table("market_orders")
                    + " where customer_id=? order by created_at desc limit 25", userId));
                sections.add(section("Order items", "select o.id as order_id, p.name as produce, l.quantity, l.unit_price "
                    + "from " + table("market_order_lines") + " l join " + table("market_orders") + " o on o.id=l.order_id "
                    + "join " + table("produce") + " p on p.id=l.produce_id where o.customer_id=? order by o.created_at desc limit 50", userId));
            }
            default -> throw new IllegalStateException("Unsupported admin schema");
        }
        return new UserDataView(schema, user.getId(), user.getDisplayName(), user.getEmail(), sections);
    }

    @PatchMapping("/users/{userId}/password")
    @Transactional
    public MessageView resetPassword(@AuthenticationPrincipal AuthPrincipal principal,
                                     @PathVariable Long userId,
                                     @Valid @RequestBody PasswordResetRequest request) {
        AdminAccess.requireAdministrator(principal);
        UserAccount user = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found in this project"));
        if ("ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Administrator credentials are managed separately");
        }
        user.resetPassword(passwords.encode(request.newPassword()));
        return new MessageView("Password updated. Existing signed-in sessions expire with their current access token.");
    }

    private long count(String tableName) {
        Long result = jdbc.queryForObject("select count(*) from " + table(tableName), Long.class);
        return result == null ? 0 : result;
    }

    private String table(String name) { return schema + "." + name; }

    private DataSection section(String title, String sql, Long userId) {
        List<Map<String, Object>> rows = jdbc.queryForList(sql, userId);
        return new DataSection(title, rows.size(), rows);
    }

    public record DashboardView(String project, long totalUsers, long verifiedUsers,
                                long pendingVerification, long activityRecords) {}
    public record AdminUserView(Long id, String displayName, String email, String role,
                                boolean emailVerified, java.time.Instant createdAt) {}
    public record DataSection(String title, int count, List<Map<String, Object>> rows) {}
    public record UserDataView(String project, Long userId, String displayName, String email,
                               List<DataSection> sections) {}
    public record PasswordResetRequest(@NotBlank @Size(min = 12, max = 72) String newPassword) {}
    public record MessageView(String message) {}
}
