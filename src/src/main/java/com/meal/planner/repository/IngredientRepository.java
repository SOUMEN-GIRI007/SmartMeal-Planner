package com.meal.planner.repository;

import com.meal.planner.entity.Ingredient;
import com.meal.planner.entity.UserPlanLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IngredientRepository extends JpaRepository<Ingredient, Long> {
    Optional<Ingredient> findByNameIgnoreCase(String name);

    List<Ingredient> findByAllergenTagIgnoreCase(String allergenTag);

}