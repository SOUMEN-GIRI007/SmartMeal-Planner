package com.meal.planner.controller;

import com.meal.planner.entity.*;
import com.meal.planner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final UserPlanLogRepository planLogRepository;
    private final DishRepository dishRepository;
    private final UserFeedbackRepository feedbackRepository;
    private final UserMessageRepository userMessageRepository;

    @GetMapping("/customers")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> rows = userRepository.findAll().stream().map(u -> {
            List<UserPlanLog> logs = planLogRepository.findByUserEmailOrderByCreatedAtDesc(u.getEmail());
            String inferredDiet = u.getDefaultDiet();
            if ((inferredDiet == null || inferredDiet.isBlank()) && !logs.isEmpty()) {
                inferredDiet = logs.get(0).getDietType();
            }
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", u.getId());
            row.put("name", u.getName());
            row.put("email", u.getEmail());
            row.put("role", u.getRole());
            row.put("dietCategory", inferredDiet != null ? inferredDiet : "NOT SET");
            row.put("defaultPeople", u.getDefaultPeople() != null ? u.getDefaultPeople() : 0);
            row.put("changeCount", logs.size());
            return row;
        }).toList();
        return ResponseEntity.ok(rows);
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        User u = userRepository.findById(id).orElse(null);
        if (u == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found"));
        }
        if ("ROLE_ADMIN".equalsIgnoreCase(u.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cannot delete Admin account"));
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    @GetMapping("/history")
    public ResponseEntity<List<UserPlanLog>> getAllHistory() {
        return ResponseEntity.ok(planLogRepository.findAllByOrderByCreatedAtDesc());
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteHistory(@PathVariable Long id) {
        planLogRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "History log deleted"));
    }

    @GetMapping("/feedback")
    public ResponseEntity<List<UserFeedback>> getAllFeedback() {
        return ResponseEntity.ok(feedbackRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/feedback/{id}/reply")
    public ResponseEntity<UserFeedback> replyToFeedback(@PathVariable Long id, @RequestBody Map<String, String> body) {
        UserFeedback fb = feedbackRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback not found"));
        fb.setAdminReply(body.get("reply"));
        fb.setStatus("REPLIED");
        return ResponseEntity.ok(feedbackRepository.save(fb));
    }

    @DeleteMapping("/feedback/{id}")
    public ResponseEntity<?> deleteFeedback(@PathVariable Long id) {
        feedbackRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Query deleted"));
    }

    @GetMapping("/user-messages")
    public ResponseEntity<List<UserMessage>> getAllUserMessages() {
        List<UserMessage> all = userMessageRepository.findAll();
        all.sort((a, b) -> {
            if (b.getCreatedAt() == null && a.getCreatedAt() == null) return 0;
            if (b.getCreatedAt() == null) return -1;
            if (a.getCreatedAt() == null) return 1;
            return b.getCreatedAt().compareTo(a.getCreatedAt());
        });
        return ResponseEntity.ok(all);
    }

    @DeleteMapping("/user-messages/{id}")
    public ResponseEntity<?> deleteUserMessage(@PathVariable Long id) {
        userMessageRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Message deleted"));
    }

    // Return clean flat Map per Dish to prevent Hibernate circular JSON serialization crash
    @GetMapping("/dishes")
    public ResponseEntity<List<Map<String, Object>>> getAllDishes() {
        List<Map<String, Object>> rows = dishRepository.findAll().stream().map(d -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", d.getId());
            row.put("name", d.getName());
            row.put("mealType", d.getMealType());
            row.put("dietType", d.getDietType());
            row.put("calories", d.getCalories());
            row.put("proteinGrams", d.getProteinGrams());
            row.put("baseCostPerPerson", d.getBaseCostPerPerson());
            return row;
        }).toList();
        return ResponseEntity.ok(rows);
    }

    @PostMapping("/dishes")
    public ResponseEntity<Map<String, Object>> addDish(@RequestBody Dish dish) {
        Dish saved = dishRepository.save(dish);
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", saved.getId());
        row.put("name", saved.getName());
        row.put("mealType", saved.getMealType());
        row.put("dietType", saved.getDietType());
        row.put("calories", saved.getCalories());
        row.put("proteinGrams", saved.getProteinGrams());
        row.put("baseCostPerPerson", saved.getBaseCostPerPerson());
        return ResponseEntity.status(HttpStatus.CREATED).body(row);
    }

    @DeleteMapping("/dishes/{id}")
    public ResponseEntity<?> deleteDish(@PathVariable Long id) {
        dishRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Dish deleted"));
    }
}
