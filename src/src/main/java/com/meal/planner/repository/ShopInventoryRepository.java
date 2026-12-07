package com.meal.planner.repository;

import com.meal.planner.entity.ShopInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShopInventoryRepository extends JpaRepository<ShopInventory, Long> {
    List<ShopInventory> findByInStockTrue();
    List<ShopInventory> findByShopId(Long shopId);
    List<ShopInventory> findByIngredientId(Long ingredientId);
}