package com.meal.planner.controller;

import com.meal.planner.dto.MealPlanRequest;
import com.meal.planner.dto.MealPlanResponse;
import com.meal.planner.entity.UserPlanLog;
import com.meal.planner.repository.UserPlanLogRepository;
import com.meal.planner.repository.UserRepository;
import com.meal.planner.service.MealPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meal-plans")
@RequiredArgsConstructor
public class MealController {

    private final MealPlanService mealPlanService;
    private final UserPlanLogRepository planLogRepository;
    private final UserRepository userRepository;

    @PostMapping("/generate")
    public ResponseEntity<MealPlanResponse> generateMealPlan(@RequestBody MealPlanRequest request, Authentication auth) {
        MealPlanResponse response = mealPlanService.generatePlan(request);

        // Auto-save to history whenever a logged-in user generates a plan
        if (auth != null && auth.isAuthenticated()) {
            userRepository.findByEmail(auth.getName()).ifPresent(u -> {
                planLogRepository.save(UserPlanLog.builder()
                        .userName(u.getName())
                        .userEmail(u.getEmail())
                        .budget(response.getSummary().getTargetBudget())
                        .days(request.getDays())
                        .peopleCount(request.getPeople())
                        .dietType(request.getDiet() != null ? request.getDiet() : "ALL")
                        .allergies(request.getAllergies() != null ? String.join(",", request.getAllergies()) : "")
                        .estimatedCost(response.getSummary().getEstimatedMealCost())
                        .build());
            });
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveMealPlan(@RequestBody MealPlanRequest request, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Login required"));
        }
        MealPlanResponse response = mealPlanService.generatePlan(request);
        var user = userRepository.findByEmail(auth.getName()).orElseThrow();
        UserPlanLog saved = planLogRepository.save(UserPlanLog.builder()
                .userName(user.getName())
                .userEmail(user.getEmail())
                .budget(response.getSummary().getTargetBudget())
                .days(request.getDays())
                .peopleCount(request.getPeople())
                .dietType(request.getDiet() != null ? request.getDiet() : "ALL")
                .allergies(request.getAllergies() != null ? String.join(",", request.getAllergies()) : "")
                .estimatedCost(response.getSummary().getEstimatedMealCost())
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Saved", "planId", saved.getId()));
    }

    @GetMapping("/history")
    public ResponseEntity<?> getMyHistory(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Login required"));
        }
        List<Map<String, Object>> history = planLogRepository.findByUserEmailOrderByCreatedAtDesc(auth.getName())
                .stream()
                .map(p -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", p.getId());
                    row.put("budget", p.getBudget());
                    row.put("days", p.getDays());
                    row.put("peopleCount", p.getPeopleCount());
                    row.put("dietType", p.getDietType());
                    row.put("totalCost", p.getEstimatedCost());
                    row.put("excludedTags", p.getAllergies() != null && !p.getAllergies().isBlank() ? p.getAllergies() : "None");
                    row.put("createdAt", p.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(history);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHistoryItem(@PathVariable Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UserPlanLog log = planLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("History item not found"));
        if (!log.getUserEmail().equalsIgnoreCase(auth.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Unauthorized"));
        }
        planLogRepository.delete(log);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }
}
