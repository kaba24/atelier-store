package com.atelier.store.controller;

import com.atelier.store.dto.LoginRequest;
import com.atelier.store.dto.RegisterRequest;
import com.atelier.store.model.User;
import com.atelier.store.repository.UserRepository;
import com.atelier.store.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    /**
     * DTO for successful authentication response.
     */
    public record AuthResponse(String token, String email, String fullName, String role) {}

    /**
     * POST /register
     * Registers a new user, hashes the password, and returns a JWT token.
     */
    @PostMapping("/register")
    public AuthResponse registerUser(@RequestBody RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new RuntimeException("Error: Email address is already in use.");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());

        User newUser = new User();
        newUser.setEmail(request.getEmail());
        newUser.setPasswordHash(encodedPassword);
        newUser.setFullName(request.getFullName());
        userRepository.save(newUser);

        String role = extractRole(newUser);
        String token = jwtService.generateToken(newUser);

        return new AuthResponse(token, newUser.getEmail(), newUser.getFullName(), role);
    }

    /**
     * POST /login
     * Authenticates a user using credentials and returns a JWT token.
     */
    @PostMapping("/login")
    public AuthResponse authenticateUser(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found after successful authentication."));

        String role = extractRole(user);
        String token = jwtService.generateToken(user);

        return new AuthResponse(token, user.getEmail(), user.getFullName(), role);
    }

    private String extractRole(User user) {
        return user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElse("ROLE_CUSTOMER");
    }
}
