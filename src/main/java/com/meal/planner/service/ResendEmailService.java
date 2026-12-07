
package com.meal.planner.service;

import com.resend.Resend;
import com.resend.services.emails.model.CreateEmailOptions;
import com.resend.services.emails.model.CreateEmailResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ResendEmailService {

    @Value("${resend.api-key}")
    private String apiKey;

    @Value("${resend.from-email}")
    private String fromEmail;

    public void sendOtpEmail(String email, String name, String otp) {

        Resend resend = new Resend(apiKey);

        CreateEmailOptions params = CreateEmailOptions.builder()
                .from(fromEmail)
                .to(email)
                .subject("SmartMeal Planner - Email Verification OTP")
                .html(
                        "<h2>Hello " + name + ",</h2>" +
                                "<p>Your SmartMeal Planner verification OTP is:</p>" +
                                "<h1>" + otp + "</h1>" +
                                "<p>This OTP is valid for 5 minutes.</p>" +
                                "<p>Regards,<br>SmartMeal Team</p>"
                )
                .build();

        try {
            CreateEmailResponse response = resend.emails().send(params);
            System.out.println("OTP Email sent successfully: " + response.getId());

        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage(), e);
        }
    }
}
