package com.electricity.service;

import com.electricity.dto.AuthResponse;
import com.electricity.dto.ChangePasswordRequest;
import com.electricity.dto.LoginRequest;
import com.electricity.dto.RegisterRequest;
import com.electricity.model.ConnectionType;
import com.electricity.model.Consumer;
import com.electricity.model.Role;
import com.electricity.model.User;
import com.electricity.repository.ConsumerRepository;
import com.electricity.repository.UserRepository;
import com.electricity.security.AppUserDetails;
import com.electricity.security.JwtUtil;
import com.electricity.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ConsumerRepository consumerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .createdAt(Instant.now())
                .build();
        user = userRepository.save(user);

        String consumerId = null;
        if (request.getRole() == Role.CONSUMER) {
            Consumer consumer = Consumer.builder()
                    .name(request.getUsername())
                    .email(request.getEmail())
                    .phone("0000000000")
                    .address("Please update your address with the administrator")
                    .meterNumber("USR-" + user.getId().substring(0, Math.min(8, user.getId().length())))
                    .connectionType(ConnectionType.DOMESTIC)
                    .registeredDate(LocalDate.now())
                    .userId(user.getId())
                    .build();
            consumer = consumerRepository.save(consumer);
            consumerId = consumer.getId();
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .consumerId(consumerId)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        String consumerId = consumerRepository.findByUserId(user.getId())
                .map(Consumer::getId)
                .orElse(null);
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .consumerId(consumerId)
                .build();
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        AppUserDetails principal = SecurityUtils.currentUser();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
