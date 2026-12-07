package com.meal.planner.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class OtpService {

    private final ResendEmailService resendEmailService;
    private final SecureRandom random = new SecureRandom();

    public record PendingUser(
            String name,
            String email,
            String encodedPassword,
            String otp,
            LocalDateTime expiresAt
    ) {}

    private final Map<String, PendingUser> pendingStore = new ConcurrentHashMap<>();

    public String generateAndSendOtp(String name, String email, String encodedPassword) {
        String normalizedEmail = email.toLowerCase().trim();
        String otp = String.format("%06d", random.nextInt(1_000_000));

        pendingStore.put(normalizedEmail,
                new PendingUser(name, normalizedEmail, encodedPassword, otp, LocalDateTime.now().plusMinutes(5)));

        System.out.println(">>> SmartMeal OTP for " + normalizedEmail + " : " + otp);

        try {
            // Tomar ResendEmailService-er method call koro (e.g. sendOtp / sendEmail)
            resendEmailService.sendEmail(
                    normalizedEmail,
                    "SmartMeal Planner — Your Email Verification OTP",
                    "Hi " + name + ",\n\nYour 6-digit OTP is: " + otp + "\nValid for 5 minutes."
            );
            return null;
        } catch (Exception e) {
            System.err.println("Resend email failed: " + e.getMessage());
            return otp;
        }
    }

    public PendingUser verifyOtp(String email, String otp) {
        String normalizedEmail = email.toLowerCase().trim();
        PendingUser pending = pendingStore.get(normalizedEmail);

        if (pending == null) return null;
        if (LocalDateTime.now().isAfter(pending.expiresAt())) {
            pendingStore.remove(normalizedEmail);
            return null;
        }
        if (!pending.otp().equals(otp)) return null;

        pendingStore.remove(normalizedEmail);
        return pending;
    }
}