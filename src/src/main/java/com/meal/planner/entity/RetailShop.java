package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "retail_shops")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RetailShop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shop_name", nullable = false, unique = true)
    private String shopName; // DMart, Reliance Smart, Spencer's, Local Bazaar

    private String location;
    private String contact;
}