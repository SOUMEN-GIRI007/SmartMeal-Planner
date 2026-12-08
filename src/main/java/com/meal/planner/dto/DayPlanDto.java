package com.meal.planner.dto;

import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DayPlanDto {
    private Integer dayNumber;
    private String dayName;
    private Double dayCost;
    private List<MealSlotDto> meals;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MealSlotDto {
        private String mealType;
        private Long dishId;
        private String dishName;
        private String diet;
        private Integer calories;
        private Integer protein;
        private Double costForFamily;
        private String youtubeUrl;

        @Builder.Default
        private List<String> ingredients = new ArrayList<>();
    }
}