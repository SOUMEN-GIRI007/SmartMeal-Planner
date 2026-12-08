package com.meal.planner.dto;

import lombok.*;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class GroceryItemDto {
    private Long ingredientId;
    private String name;
    private Double totalQty;
    private String unit;
    private String bestShop;
    private Double bestPrice;
    private Map<String, Double> shopPrices; // shopName -> total price for this qty
}