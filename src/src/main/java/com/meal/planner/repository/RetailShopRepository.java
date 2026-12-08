package com.meal.planner.repository;

import com.meal.planner.entity.RetailShop;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RetailShopRepository extends JpaRepository<RetailShop, Long> {
    Optional<RetailShop> findByShopNameIgnoreCase(String shopName);
}