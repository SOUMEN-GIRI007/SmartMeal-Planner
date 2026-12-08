package com.meal.planner.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class OtpService {

    private final JavaMailSender mailSender;
    private final SecureRandom random = new SecureRandom();

    public record PendingUser(String name, String email, String encodedPassword, String otp, LocalDateTime expiresAt) {}

    private final Map<String, PendingUser> pendingStore = new ConcurrentHashMap<>();

    public void generateAndSendOtp(String name, String email, String encodedPassword) {
        String otp = String.format("%06d", random.nextInt(1_000_000));
        pendingStore.put(email.toLowerCase(),
                new PendingUser(name, email.toLowerCase(), encodedPassword, otp, LocalDateTime.now().plusMinutes(5)));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("SmartMeal Planner — Your Email Verification OTP");
        message.setText("Hi " + name + ",\n\nYour 6-digit OTP for SmartMeal Planner registration is: "
                + otp + "\n\nThis OTP is valid for 5 minutes.\n\nRegards,\nSmartMeal Team");
        mailSender.send(message);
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
}
