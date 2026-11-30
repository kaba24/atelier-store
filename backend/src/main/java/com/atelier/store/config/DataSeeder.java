package com.atelier.store.config;

import com.atelier.store.model.Product;
import com.atelier.store.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> products = List.of(
            createProduct("ATL-OW-001", "Double-Faced Cashmere Overcoat", "double-faced-cashmere-overcoat",
                "Hand-finished Italian virgin wool and cashmere coat with horn buttons.",
                new BigDecimal("1850.00"), "Outerwear", "Autumn/Winter", 12,
                "https://unsplash.com"),
            createProduct("ATL-OW-002", "Cropped Shearling Aviator Jacket", "cropped-shearling-aviator-jacket",
                "Supple lambskin leather jacket lined with plush merino shearling.",
                new BigDecimal("2400.00"), "Outerwear", "Autumn/Winter", 8,
                "https://unsplash.com"),
            createProduct("ATL-KW-003", "Ribbed Merino Turtleneck Sweater", "ribbed-merino-turtleneck-sweater",
                "Fine-gauge extra-fine Australian merino knit in a relaxed silhouette.",
                new BigDecimal("540.00"), "Knitwear", "Core Essentials", 25,
                "https://unsplash.com"),
            createProduct("ATL-TL-004", "Structured Wool Gabardine Blazer", "structured-wool-gabardine-blazer",
                "Single-breasted tailored blazer crafted from breathable Japanese wool.",
                new BigDecimal("1120.00"), "Tailoring", "Core Essentials", 15,
                "https://unsplash.com"),
            createProduct("ATL-TL-005", "Pleated High-Waist Trousers", "pleated-high-waist-trousers",
                "Wide-leg pleated trousers with pressed creases and silk-lined waistband.",
                new BigDecimal("680.00"), "Tailoring", "Autumn/Winter", 20,
                "https://unsplash.com"),
            createProduct("ATL-AC-006", "Architectural Calfskin Tote", "architectural-calfskin-tote",
                "Full-grain vegetable-tanned leather tote with brushed palladium hardware.",
                new BigDecimal("1490.00"), "Accessories", "Core Essentials", 10,
                "https://unsplash.com")
        );

        productRepository.saveAll(products);
    }

    private Product createProduct(String sku, String name, String slug, String description,
                                  BigDecimal price, String category, String collection,
                                  Integer stockQuantity, String imageUrl) {
        Product product = new Product();
        product.setSku(sku);
        product.setName(name);
        product.setSlug(slug);
        product.setDescription(description);
        product.setPrice(price);
        product.setCategory(category);
        product.setCollection(collection);
        product.setStockQuantity(stockQuantity);
        product.setImageUrl(imageUrl);
        return product;
    }
}
