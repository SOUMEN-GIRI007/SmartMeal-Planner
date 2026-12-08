package com.meal.planner.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${SENDER_EMAIL:soumen4640@gmail.com}")
    private String senderEmail;

    private final SecureRandom random = new SecureRandom();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    public record PendingUser(String name, String email, String encodedPassword, String otp, LocalDateTime expiresAt) {}

    private final Map<String, PendingUser> pendingStore = new ConcurrentHashMap<>();

    public void generateAndSendOtp(String name, String email, String encodedPassword) {
        String otp = String.format("%06d", random.nextInt(1_000_000));
        pendingStore.put(email.toLowerCase(),
                new PendingUser(name, email.toLowerCase(), encodedPassword, otp, LocalDateTime.now().plusMinutes(5)));

        System.out.println(">>> SmartMeal OTP for " + email + " : " + otp);
        sendBrevoEmail(
                email,
                name,
                "SmartMeal Planner — Your Email Verification OTP",
                "Hi " + name + ",\n\nYour 6-digit OTP for SmartMeal Planner registration is: "
                        + otp + "\n\nThis OTP is valid for 5 minutes.\n\nRegards,\nSmartMeal Team"
        );
    }

    public void sendBrevoEmail(String toEmail, String toName, String subject, String textContent) {
        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            System.err.println("Brevo email skipped: BREVO_API_KEY not configured");
            return;
        }
        try {
            String safeName = escapeJson(toName != null ? toName : "User");
            String safeEmail = escapeJson(toEmail);
            String safeSender = escapeJson(senderEmail);
            String safeSubject = escapeJson(subject);
            String safeText = escapeJson(textContent);

            String payload = "{"
                    + "\"sender\":{\"name\":\"SmartMeal Planner\",\"email\":\"" + safeSender + "\"},"
                    + "\"to\":[{\"email\":\"" + safeEmail + "\",\"name\":\"" + safeName + "\"}],"
                    + "\"subject\":\"" + safeSubject + "\","
                    + "\"textContent\":\"" + safeText + "\""
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey.trim())
                    .timeout(Duration.ofSeconds(20))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                System.err.println("Brevo API error (" + response.statusCode() + "): " + response.body());
            }
        } catch (Exception e) {
            System.err.println("Brevo email failed: " + e.getMessage());
        }
    }

    public PendingUser verifyOtp(String email, String otp) {
        PendingUser pending = pendingStore.get(email.toLowerCase());
        if (pending == null) return null;
        if (LocalDateTime.now().isAfter(pending.expiresAt())) {
            pendingStore.remove(email.toLowerCase());
            return null;
        }
        if (!pending.otp().equals(otp)) return null;
        pendingStore.remove(email.toLowerCase());
        return pending;
    }

    private String escapeJson(String s) {
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "");
    }
}
