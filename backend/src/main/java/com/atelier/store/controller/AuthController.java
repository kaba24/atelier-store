package com.atelier.store.controller;

import com.atelier.store.dto.LoginRequest;
import com.atelier.store.dto.RegisterRequest;
import com.atelier.store.model.User;
import com.atelier.store.repository.UserRepository;
import com.atelier.store.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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
    public record AuthResponse(String token, String email, String fullName) {}

    /**
     * POST /register
     * Registers a new user, hashes the password, and returns a JWT token.
     */
    @PostMapping("/register")
    public AuthResponse registerUser(@RequestBody RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new RuntimeException("Error: Email address is already in use.");
        }

        // 1. Hash password
        String encodedPassword = passwordEncoder.encode(request.getPassword());

        // 2. Create and save User
        User newUser = new User();
        newUser.setEmail(request.getEmail());
        newUser.setPasswordHash(encodedPassword);
        newUser.setFullName(request.getFullName());
        // Role defaults to ROLE_CUSTOMER in the model
        userRepository.save(newUser);

        // 3. Generate Token
        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(newUser.getEmail())
                .password(encodedPassword)
                .authorities(newUser.getAuthorities().stream().toArray(org.springframework.security.core.GrantedAuthority[]::new))
                .build();

        String token = jwtService.generateToken(userDetails);

        // 4. Return response
        return new AuthResponse(token, newUser.getEmail(), newUser.getFullName());
    }

    /**
     * POST /login
     * Authenticates a user using credentials and returns a JWT token.
     */
    @PostMapping("/login")
    public AuthResponse authenticateUser(@RequestBody LoginRequest request) {
        // 1. Authenticate the user credentials
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // 2. The authenticationManager successful call means the user exists and password matched.
        // We must manually fetch the user object to construct the response payload.
        User user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found after successful authentication."));

        // 3. Generate Token
        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(user.getAuthorities().stream().toArray(org.springframework.security.core.GrantedAuthority[]::new))
                .build();

        String token = jwtService.generateToken(userDetails);

        // 4. Return response
        return new AuthResponse(token, user.getEmail(), user.getFullName());
    }
}