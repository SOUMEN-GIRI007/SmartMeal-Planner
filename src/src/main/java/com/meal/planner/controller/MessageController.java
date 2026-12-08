package com.meal.planner.controller;

import com.meal.planner.entity.User;
import com.meal.planner.entity.UserMessage;
import com.meal.planner.repository.UserMessageRepository;
import com.meal.planner.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final UserMessageRepository messageRepository;
    private final UserRepository userRepository;

    @GetMapping("/users")
    public ResponseEntity<?> listOtherUsers(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String myEmail = auth.getName();
        var others = userRepository.findAll().stream()
                .filter(u -> !u.getEmail().equalsIgnoreCase(myEmail))
                .map(u -> Map.of("name", u.getName(), "email", u.getEmail()))
                .toList();
        return ResponseEntity.ok(others);
    }
    // Send a direct message to another user
    @PostMapping
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, String> req, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Login required"));
        }
        User sender = userRepository.findByEmail(auth.getName()).orElseThrow();
        User receiver = userRepository.findByEmail(req.get("receiverEmail"))
                .orElseThrow(() -> new RuntimeException("Recipient user not found"));

        UserMessage msg = UserMessage.builder()
                .senderEmail(sender.getEmail())
                .senderName(sender.getName())
                .receiverEmail(receiver.getEmail())
                .receiverName(receiver.getName())
                .content(req.get("content"))
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(messageRepository.save(msg));
    }

    @GetMapping("/inbox")
    public ResponseEntity<List<UserMessage>> getInbox(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(messageRepository.findByReceiverEmailOrderByCreatedAtDesc(auth.getName()));
    }

    @GetMapping("/sent")
    public ResponseEntity<List<UserMessage>> getSent(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(messageRepository.findBySenderEmailOrderByCreatedAtDesc(auth.getName()));
    }
}