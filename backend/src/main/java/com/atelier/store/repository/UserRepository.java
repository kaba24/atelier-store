package com.atelier.store.repository;

import com.atelier.store.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    /**
     * Finds a User by email, ignoring case.
     */
    Optional<User> findByEmailIgnoreCase(String email);

    /**
     * Checks if a User with the given email already exists, ignoring case.
     */
    boolean existsByEmailIgnoreCase(String email);
}