import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css'
})
export class CatalogComponent implements OnInit {
  selectedCategory = 'All';
  products: Product[] = [];
  availableCategories: string[] = ['All', 'Outerwear', 'Knitwear', 'Tailoring', 'Accessories'];

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts('All');
  }

  loadProducts(category: string): void {
    this.selectedCategory = category;
    this.productService.getProducts(category === 'All' ? undefined : category).subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (err) => console.error('Error loading products:', err)
    });
  }

  navigateToProduct(slug: string): void {
    this.router.navigate(['/products', slug]);
  }
}
