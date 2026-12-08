package com.meal.planner.controller;

import com.meal.planner.entity.User;
import com.meal.planner.entity.UserFeedback;
import com.meal.planner.repository.UserFeedbackRepository;
import com.meal.planner.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final UserFeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String adminEmail;

    @PostMapping
    public ResponseEntity<UserFeedback> submitFeedback(@RequestBody Map<String, String> req, Authentication auth) {
        String name = req.getOrDefault("userName", "Guest User");
        String email = req.getOrDefault("userEmail", "guest@smartmeal.com");

        if (auth != null && auth.isAuthenticated()) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user != null) {
                name = user.getName();
                email = user.getEmail();
            }
        }

        UserFeedback saved = feedbackRepository.save(UserFeedback.builder()
                .userName(name)
                .userEmail(email)
                .category(req.getOrDefault("category", "FEEDBACK"))
                .subject(req.getOrDefault("subject", "General Query"))
                .message(req.get("message"))
                .status("PENDING")
                .build());

        // Forward feedback notification to Admin's Gmail
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(adminEmail);
            mail.setTo(adminEmail);
            mail.setSubject("[SmartMeal " + saved.getCategory() + "] " + saved.getSubject());
            mail.setText("New user message received on SmartMeal Planner:\n\n"
                    + "From: " + saved.getUserName() + " (" + saved.getUserEmail() + ")\n"
                    + "Category: " + saved.getCategory() + "\n"
                    + "Subject: " + saved.getSubject() + "\n\n"
                    + "Message:\n" + saved.getMessage() + "\n\n"
                    + "Login to Admin Panel to reply directly.");
            mailSender.send(mail);
        } catch (Exception e) {
            System.err.println("Admin feedback email notification failed: " + e.getMessage());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/my")
    public ResponseEntity<List<UserFeedback>> getMyFeedback(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(feedbackRepository.findByUserEmailOrderByCreatedAtDesc(auth.getName()));
    }
}
