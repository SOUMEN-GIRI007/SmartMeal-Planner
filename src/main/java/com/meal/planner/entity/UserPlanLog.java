package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_plan_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserPlanLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userName;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private Double budget;

    @Column(nullable = false)
    private Integer days;

    @Column(nullable = false)
    private Integer peopleCount;

    @Column(nullable = false)
    private String dietType; // VEG, EGGETARIAN, NON_VEG, ALL

    private String allergies;

    @Column(nullable = false)
    private Double estimatedCost;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
