package com.atelier.store.repository;

import com.atelier.store.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Product entity.
 * Extends JpaRepository to provide standard CRUD operations.
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Finds a product by its unique slug.
     * @param slug The unique slug of the product.
     * @return An Optional containing the Product if found.
     */
    Optional<Product> findBySlug(String slug);

    /**
     * Finds all products belonging to a given category, ignoring case.
     * @param category The category name.
     * @return A list of matching products.
     */
    List<Product> findByCategoryIgnoreCase(String category);
}