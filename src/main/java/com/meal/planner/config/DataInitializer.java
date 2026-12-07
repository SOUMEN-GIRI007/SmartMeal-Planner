package com.meal.planner.config;

import com.meal.planner.entity.User;
import com.meal.planner.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@smartmeal.com")) {
            User admin = User.builder()
                    .name("SmartMeal Admin")
                    .email("admin@smartmeal.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role("ROLE_ADMIN")
                    .build();
            userRepository.save(admin);
            System.out.println(">>> Default Admin created: admin@smartmeal.com / admin123");
        }
    }
}
