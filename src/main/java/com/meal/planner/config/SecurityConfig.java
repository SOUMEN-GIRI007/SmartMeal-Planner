package com.meal.planner.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // REST API fetch() calls-er jonno CSRF disable
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(auth -> auth
                        // Public frontend files & auth endpoints

                        .requestMatchers(
                                "/", "/index.html", "/login.html", "/register.html",
                                "/planner.html", "/meal-plan.html", "/grocery.html", "/shops.html",
                                "/history.html", "/feedback.html", "/messages.html",
                                "/css/**", "/js/**", "/images/**",
                                "/api/auth/send-otp", "/api/auth/verify-otp", "/api/auth/login",
                                "/api/meal-plans/generate", "/api/feedback", "/api/ai/ask"
                        ).permitAll()


                        // Admin-only routes (DB-te role "ROLE_ADMIN" thakbe)
                        .requestMatchers("/admin.html", "/api/admin/**").hasRole("ADMIN")

                        // Logged-in user routes (Save plan, History, Delete, /me)
                        .requestMatchers("/api/meal-plans/**", "/api/auth/me").authenticated()
                        .requestMatchers("/api/meal-plans/**", "/api/messages/**", "/api/auth/me").authenticated()

                        .anyRequest().authenticated()
                )

                // Clean JSON logout for REST frontend
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                        .logoutSuccessHandler((req, res, auth) -> {
                            res.setStatus(200);
                            res.setContentType("application/json");
                            res.getWriter().write("{\"message\":\"Logged out successfully\"}");
                        })
                );

        return http.build();
    }
}