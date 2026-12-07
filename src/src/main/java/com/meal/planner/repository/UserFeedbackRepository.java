package com.meal.planner.repository;

import com.meal.planner.entity.UserFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserFeedbackRepository extends JpaRepository<UserFeedback, Long> {
    List<UserFeedback> findAllByOrderByCreatedAtDesc();
    List<UserFeedback> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    long countByStatus(String status);
}
