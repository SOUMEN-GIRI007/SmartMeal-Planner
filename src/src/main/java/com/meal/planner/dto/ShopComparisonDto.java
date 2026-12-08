package com.meal.planner.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ShopComparisonDto {
    private Long shopId;
    private String shopName;
    private String location;
    private Double totalCartCost;
    private Integer itemsAvailable;
}