package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "dish_ingredients")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DishIngredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dish_id", nullable = false)
    private Dish dish;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ingredient_id", nullable = false)
    private Ingredient ingredient;

    @Column(name = "qty_per_person", nullable = false)
    private Double qtyPerPerson;
}