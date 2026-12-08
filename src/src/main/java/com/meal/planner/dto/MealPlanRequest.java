package com.meal.planner.dto;

import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MealPlanRequest {
    private Double budget;
    private Integer days;
    private Integer people;
    private String diet; // ALL, VEG, EGGETARIAN
    private Boolean includeSnacks;

    @Builder.Default
    private List<String> allergies = new ArrayList<>(); // e.g. ["PEANUTS", "DAIRY"]

    @Builder.Default
    private List<String> dislikes = new ArrayList<>();  // e.g. ["Brinjal", "Mushroom"]
}