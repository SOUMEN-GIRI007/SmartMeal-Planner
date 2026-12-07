package com.meal.planner.repository;

import com.meal.planner.entity.UserMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserMessageRepository extends JpaRepository<UserMessage, Long> {
    List<UserMessage> findByReceiverEmailOrderByCreatedAtDesc(String receiverEmail);
    List<UserMessage> findBySenderEmailOrderByCreatedAtDesc(String senderEmail);
}