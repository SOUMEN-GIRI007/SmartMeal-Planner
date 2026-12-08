package com.meal.planner.dto;

import lombok.*;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MealPlanResponse {
    private MealPlanRequest request;
    private SummaryDto summary;
    private List<DayPlanDto> days;
    private List<GroceryItemDto> groceryList;
    private List<ShopComparisonDto> shopComparison;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SummaryDto {
        private Double targetBudget;
        private Double estimatedMealCost;
        private Double groceryCheapestTotal;
        private String cheapestShopName;
        private Double potentialShopSavings;
        private Integer avgDailyCalories;
        private Integer avgDailyProtein;
    }
}