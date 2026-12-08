package com.meal.planner.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Value("${GEMINI_API_KEY:${gemini.api.key:}}")
    private String geminiApiKey;

    private final RestClient restClient = RestClient.create();

    @PostMapping("/ask")
    public ResponseEntity<?> askAi(@RequestBody Map<String, String> req) {
        String question = req.get("question");
        String context = req.get("context");

        if (question == null || question.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Question cannot be empty"));
        }
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "GEMINI_API_KEY is not configured"));
        }

        String promptText = (context != null && !context.isBlank())
                ? "User's Active Meal Plan Context:\n" + context + "\n\nUser Question: " + question
                : question;

        Map<String, Object> body = Map.of(
                "system_instruction", Map.of(
                        "parts", List.of(Map.of("text",
                                "You are SmartMeal AI, a helpful Indian budget meal planning, "
                                        + "recipe substitution, and nutrition assistant. Keep answers short, practical, and friendly."))
                ),
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", promptText)))
                )
        );

        List<String> models = List.of("gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-2.5-flash");
        String lastError = "AI server is busy right now. Please try again in a few seconds.";

        for (String model : models) {
            try {
                String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                        + model + ":generateContent?key=" + geminiApiKey;

                Map<?, ?> res = restClient.post()
                        .uri(url)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(Map.class);

                List<?> candidates = (List<?>) res.get("candidates");
                Map<?, ?> firstCandidate = (Map<?, ?>) candidates.get(0);
                Map<?, ?> content = (Map<?, ?>) firstCandidate.get("content");
                List<?> parts = (List<?>) content.get("parts");
                Map<?, ?> firstPart = (Map<?, ?>) parts.get(0);
                String answer = String.valueOf(firstPart.get("text"));

                return ResponseEntity.ok(Map.of("answer", answer));
            } catch (Exception e) {
                lastError = e.getMessage();
            }
        }

        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("error", "AI is temporarily busy. Please try again in a few seconds. (" + lastError + ")"));
    }
}