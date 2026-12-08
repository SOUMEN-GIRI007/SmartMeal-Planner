package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ingredients")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Ingredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private String unit; // g, ml, pcs

    @Column(name = "allergen_tag")
    private String allergenTag; // PEANUTS, DAIRY, EGG, GLUTEN, SOY, or null
}