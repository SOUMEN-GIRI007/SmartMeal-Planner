package com.meal.planner.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class ResendEmailService {

    @Value("${BREVO_API_KEY:}")
    private String apiKey;

    @Value("${SENDER_EMAIL:soumen4640@gmail.com}")
    private String senderEmail;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public void sendEmail(String to, String subject, String bodyText) throws Exception {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("BREVO_API_KEY not configured");
        }

        String safeSubject = subject.replace("\"", "\\\"");
        String safeBody = bodyText.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");

        String json = """
                {
                  "sender": {"name": "SmartMeal Planner", "email": "%s"},
                  "to": [{"email": "%s"}],
                  "subject": "%s",
                  "textContent": "%s"
                }
                """.formatted(senderEmail, to, safeSubject, safeBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                .header("api-key", apiKey)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new RuntimeException("Brevo API error (" + response.statusCode() + "): " + response.body());
        }
    }
}