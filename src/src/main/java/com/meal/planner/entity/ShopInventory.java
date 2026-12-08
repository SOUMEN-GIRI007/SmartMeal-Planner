package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "shop_inventory",
        uniqueConstraints = @UniqueConstraint(columnNames = {"shop_id", "ingredient_id"})
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShopInventory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "shop_id", nullable = false)
    private RetailShop shop;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ingredient_id", nullable = false)
    private Ingredient ingredient;

    @Column(name = "price_per_unit", nullable = false)
    private Double pricePerUnit; // Price per 1 g / 1 ml / 1 pc

    @Column(name = "in_stock", nullable = false)
    @Builder.Default
    private Boolean inStock = true;
}