package com.meal.planner.repository;

import com.meal.planner.entity.UserPlanLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserPlanLogRepository extends JpaRepository<UserPlanLog, Long> {
    List<UserPlanLog> findAllByOrderByCreatedAtDesc();
    List<UserPlanLog> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    long countByUserEmail(String userEmail);
}
