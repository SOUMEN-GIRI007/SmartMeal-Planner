package com.meal.planner.controller;

import com.meal.planner.entity.User;
import com.meal.planner.repository.UserRepository;
import com.meal.planner.service.OtpService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final OtpService otpService;

    // Step 1: Send 6-digit OTP to user's Email
    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email already registered"));
        }
        otpService.generateAndSendOtp(
                req.get("name"),
                email,
                passwordEncoder.encode(req.get("password"))
        );
        return ResponseEntity.ok(Map.of("message", "OTP sent to " + email));
    }

    // Step 2: Verify OTP & Save User to MySQL
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> req) {
        OtpService.PendingUser verified = otpService.verifyOtp(req.get("email"), req.get("otp"));
        if (verified == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid or expired OTP"));
        }
        User user = User.builder()
                .name(verified.name())
                .email(verified.email())
                .password(verified.encodedPassword())
                .role("ROLE_USER")
                .build();
        userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Email verified and account created!"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req, HttpServletRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.get("email"), req.get("password"))
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        HttpSession session = request.getSession(true);
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

        User user = userRepository.findByEmail(req.get("email")).orElseThrow();
        return ResponseEntity.ok(Map.of(
                "message", "Login successful",
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not logged in"));
        }
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Map<String, Object> info = new java.util.HashMap<>();
        info.put("id", user.getId());
        info.put("name", user.getName());
        info.put("email", user.getEmail());
        info.put("role", user.getRole());
        info.put("defaultDiet", user.getDefaultDiet());
        info.put("defaultPeople", user.getDefaultPeople());
        info.put("defaultAllergies", user.getDefaultAllergies());
        return ResponseEntity.ok(info);
    }

    @PutMapping("/preferences")
    public ResponseEntity<?> updatePreferences(@RequestBody Map<String, Object> req, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not logged in"));
        }
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        if (req.get("diet") != null) {
            user.setDefaultDiet(String.valueOf(req.get("diet")));
        }
        if (req.get("people") != null) {
            user.setDefaultPeople(Integer.valueOf(String.valueOf(req.get("people"))));
        }
        if (req.get("allergies") instanceof java.util.List<?> list) {
            user.setDefaultAllergies(String.join(",", list.stream().map(String::valueOf).toList()));
        }
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Preferences saved"));
    }
}
