package com.atelier.store.repository;

import com.atelier.store.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    /**
     * Finds all orders associated with a specific user, sorted by creation date descending.
     */
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * Finds an order by its ID and confirms it belongs to a specific user.
     */
    Optional<Order> findByIdAndUserId(Long id, Long userId);
}