package com.meal.planner.repository;

import com.meal.planner.entity.Dish;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DishRepository extends JpaRepository<Dish, Long> {
    List<Dish> findByMealTypeIgnoreCase(String mealType);
    List<Dish> findByDietTypeIgnoreCase(String dietType);
}