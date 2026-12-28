package uz.flowboard.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.flowboard.config.SecurityFilter;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.User;
import uz.flowboard.repository.UserRepository;
import uz.flowboard.service.AuthService;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final List<String> AVATAR_COLORS = List.of(
            "#7c3aed", "#ec4899", "#06b6d4", "#f59e0b", "#0ea5e9", "#8b5cf6", "#10b981"
    );

    private final UserRepository userRepo;
    private final AuthService authService;

    public AuthController(UserRepository userRepo, AuthService authService) {
        this.userRepo = userRepo;
        this.authService = authService;
    }

    public record LoginReq(@Email @NotBlank String email, @NotBlank String password) {}
    public record RegisterReq(@NotBlank @Size(min = 2, max = 80) String name,
                              @Email @NotBlank String email,
                              @NotBlank @Size(min = 6, max = 128) String password,
                              String title) {}
    public record UpdateProfileReq(String name, String title, String avatarColor) {}
    public record ChangePasswordReq(@NotBlank String currentPassword,
                                    @NotBlank @Size(min = 6, max = 128) String newPassword) {}

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginReq req) {
        User user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!authService.verifyPassword(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return Map.of("token", authService.signToken(user), "user", user);
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterReq req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String color = AVATAR_COLORS.get(new Random().nextInt(AVATAR_COLORS.size()));
        String title = (req.title() == null || req.title().isBlank()) ? "Software Engineer" : req.title().trim();
        User user = new User(
                "u-" + UUID.randomUUID().toString().substring(0, 8),
                req.name().trim(),
                email,
                authService.hashPassword(req.password()),
                "member",
                title,
                color,
                Instant.now().toString()
        );
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("token", authService.signToken(user), "user", user));
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        User user = userRepo.findById(claims.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return Map.of("user", user);
    }

    @PatchMapping("/me")
    public Map<String, Object> updateMe(@RequestBody UpdateProfileReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        User user = userRepo.findById(claims.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (body.name() != null && !body.name().isBlank()) user.setName(body.name().trim());
        if (body.title() != null && !body.title().isBlank()) user.setTitle(body.title().trim());
        if (body.avatarColor() != null && body.avatarColor().matches("^#[0-9a-fA-F]{6}$")) {
            user.setAvatarColor(body.avatarColor());
        }
        userRepo.save(user);
        return Map.of("user", user);
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(@Valid @RequestBody ChangePasswordReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        User user = userRepo.findById(claims.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!authService.verifyPassword(body.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPasswordHash(authService.hashPassword(body.newPassword()));
        userRepo.save(user);
        return Map.of("message", "Password updated successfully");
    }
}
