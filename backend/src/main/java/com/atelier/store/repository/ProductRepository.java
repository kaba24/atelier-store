package com.atelier.store.repository;

import com.atelier.store.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findById(Long id);
    Optional<Product> findBySlug(String slug);
    List<Product> findByCategoryIgnoreCase(String category);
}