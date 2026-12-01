package com.atelier.store.config;

import com.atelier.store.model.Product;
import com.atelier.store.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() == 0) {
            List<Product> products = List.of(
                createProduct("ATL-OW-001", "Double-Faced Cashmere Overcoat", "double-faced-cashmere-overcoat",
                    "Hand-finished Italian virgin wool and cashmere coat with horn buttons.",
                    new BigDecimal("1850.00"), "Outerwear", "Autumn/Winter", 12,
                    "https://picsum.photos"),
                createProduct("ATL-OW-002", "Cropped Shearling Aviator Jacket", "cropped-shearling-aviator-jacket",
                    "Supple lambskin leather jacket lined with plush merino shearling.",
                    new BigDecimal("2400.00"), "Outerwear", "Autumn/Winter", 8,
                    "https://picsum.photos"),
                createProduct("ATL-KW-003", "Ribbed Merino Turtleneck Sweater", "ribbed-merino-turtleneck-sweater",
                    "Fine-gauge extra-fine Australian merino knit in a relaxed silhouette.",
                    new BigDecimal("540.00"), "Knitwear", "Core Essentials", 25,
                    "https://picsum.photos"),
                createProduct("ATL-TL-004", "Structured Wool Gabardine Blazer", "structured-wool-gabardine-blazer",
                    "Single-breasted tailored blazer crafted from breathable Japanese wool.",
                    new BigDecimal("1120.00"), "Tailoring", "Core Essentials", 15,
                    "https://picsum.photos"),
                createProduct("ATL-TL-005", "Pleated High-Waist Trousers", "pleated-high-waist-trousers",
                    "Wide-leg pleated trousers with pressed creases and silk-lined waistband.",
                    new BigDecimal("680.00"), "Tailoring", "Autumn/Winter", 20,
                    "https://picsum.photos"),
                createProduct("ATL-AC-006", "Architectural Calfskin Tote", "architectural-calfskin-tote",
                    "Full-grain vegetable-tanned leather tote with brushed palladium hardware.",
                    new BigDecimal("1490.00"), "Accessories", "Core Essentials", 10,
                    "https://picsum.photos")
            );
            productRepository.saveAll(products);
            return;
        }

        // Fix any existing rows that were seeded with the placeholder homepage URL
        Map<String, String> imageFixes = Map.of(
            "ATL-OW-001", "https://picsum.photos",
            "ATL-OW-002", "https://picsum.photos",
            "ATL-KW-003", "https://picsum.photos",
            "ATL-TL-004", "https://picsum.photos",
            "ATL-TL-005", "https://picsum.photos",
            "ATL-AC-006", "https://picsum.photos"
        );

        List<Product> existing = productRepository.findAll();
        boolean updated = false;
        for (Product product : existing) {
            if ("https://unsplash.com".equals(product.getImageUrl()) && imageFixes.containsKey(product.getSku())) {
                product.setImageUrl(imageFixes.get(product.getSku()));
                updated = true;
            }
        }
        if (updated) {
            productRepository.saveAll(existing);
        }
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
