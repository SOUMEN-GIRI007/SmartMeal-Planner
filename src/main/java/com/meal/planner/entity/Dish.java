package com.meal.planner.entity;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "dishes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Dish {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "meal_type", nullable = false)
    private String mealType; // BREAKFAST, LUNCH, SNACKS, DINNER

    @Column(name = "diet_type", nullable = false)
    private String dietType; // VEG, EGGETARIAN, NON_VEG

    private Integer calories;
    private Integer proteinGrams;

    @Column(name = "base_cost_per_person", nullable = false)
    private Double baseCostPerPerson;

    @OneToMany(mappedBy = "dish", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DishIngredient> dishIngredients = new ArrayList<>();
}