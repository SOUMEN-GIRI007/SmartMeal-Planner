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

    private Map<String, Object> toDishDto(Dish d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("name", d.getName());
        m.put("mealType", d.getMealType());
        m.put("dietType", d.getDietType());
        m.put("baseCostPerPerson", d.getBaseCostPerPerson());
        m.put("calories", d.getCalories());
        m.put("proteinGrams", d.getProteinGrams());
        return m;
    }

    // All Users with their latest Diet (VEG / EGGETARIAN / NON_VEG), Budget, Family Size & Plan Count
    @GetMapping("/customers")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> rows = userRepository.findAll().stream().map(u -> {
            List<UserPlanLog> logs = planLogRepository.findByUserEmailOrderByCreatedAtDesc(u.getEmail());
            UserPlanLog latest = logs.isEmpty() ? null : logs.get(0);

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", u.getId());
            row.put("name", u.getName());
            row.put("email", u.getEmail());
            row.put("role", u.getRole());
            row.put("changeCount", logs.size());
            row.put("latestDiet", latest != null ? latest.getDietType() : "NONE");
            row.put("latestBudget", latest != null ? latest.getBudget() : null);
            row.put("latestPeople", latest != null ? latest.getPeopleCount() : null);
            row.put("latestDays", latest != null ? latest.getDays() : null);
            return row;
        }).toList();
        return ResponseEntity.ok(rows);
    }

    // All Feedback / Queries sent by users + Admin Reply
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

    // Meals CRUD: Read, Add, Update, Remove (safe Map serialization — zero circular JSON!)
    @GetMapping("/dishes")
    public ResponseEntity<List<Map<String, Object>>> getAllDishes() {
        return ResponseEntity.ok(dishRepository.findAll().stream().map(this::toDishDto).toList());
    }

    @PostMapping("/dishes")
    public ResponseEntity<Map<String, Object>> addDish(@RequestBody Dish dish) {
        Dish saved = dishRepository.save(dish);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDishDto(saved));
    }

    @PutMapping("/dishes/{id}")
    public ResponseEntity<Map<String, Object>> updateDish(@PathVariable Long id, @RequestBody Dish req) {
        Dish existing = dishRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dish not found"));
        existing.setName(req.getName());
        existing.setMealType(req.getMealType());
        existing.setDietType(req.getDietType());
        existing.setBaseCostPerPerson(req.getBaseCostPerPerson());
        existing.setCalories(req.getCalories());
        existing.setProteinGrams(req.getProteinGrams());
        return ResponseEntity.ok(toDishDto(dishRepository.save(existing)));
    }

    @DeleteMapping("/dishes/{id}")
    public ResponseEntity<?> deleteDish(@PathVariable Long id) {
        dishRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Dish deleted"));
    }
}
