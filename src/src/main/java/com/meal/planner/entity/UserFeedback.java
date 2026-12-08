package com.meal.planner.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_feedback")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userName;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private String category; // FEEDBACK, QUESTION, DISH_REQUEST

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, length = 1500)
    private String message;

    @Column(length = 1500)
    private String adminReply;

    @Column(nullable = false)
    @Builder.Default
    private String status = "PENDING"; // PENDING, REPLIED

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
