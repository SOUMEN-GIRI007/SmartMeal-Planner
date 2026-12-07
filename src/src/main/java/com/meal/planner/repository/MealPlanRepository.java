package com.meal.planner.repository;

import com.meal.planner.entity.MealPlan;
import com.meal.planner.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MealPlanRepository extends JpaRepository<MealPlan, Long> {
    List<MealPlan> findByUserOrderByCreatedAtDesc(User user);
}