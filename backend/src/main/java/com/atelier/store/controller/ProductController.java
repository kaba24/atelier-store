package com.atelier.store.controller;

import com.atelier.store.model.Product;
import com.atelier.store.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /**
     * Retrieves all products or filters by category.
     * Example: GET /api/products?category=Outerwear
     * @param category Optional category name (e.g., "Outerwear")
     * @return List of products
     */
    @GetMapping
    public List<Product> getProducts(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            // Assumes ProductRepository has findByCategoryIgnoreCase(String)
            return productRepository.findByCategoryIgnoreCase(category);
        }
        // Assumes ProductRepository has findAll()
        return productRepository.findAll();
    }

    /**
     * Retrieves a product by its unique slug.
     * Example: GET /api/products/luxury-trench-coat
     * @param slug The product's unique slug
     * @return ResponseEntity containing the Product (200) or 404 Not Found
     */
    @GetMapping("/{slug}")
    public ResponseEntity<Product> getProductBySlug(@PathVariable String slug) {
        // Assumes ProductRepository has findBySlug(String)
        return productRepository.findBySlug(slug)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}