import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';
import { EMPTY, Observable, switchMap } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  product$: Observable<Product> | null = null;
  quantity = signal<number>(1);
  addedToCart = signal<boolean>(false);

  ngOnInit(): void {
    this.product$ = this.route.paramMap.pipe(
      switchMap(params => {
        const slug = params.get('slug');
        if (!slug) {
          console.error('Product slug not found in route parameters.');
          return EMPTY;
        }
        return this.productService.getProductBySlug(slug);
      })
    );
  }

  updateQuantity(delta: number, maxStock: number): void {
    const next = this.quantity() + delta;
    if (next >= 1 && next <= maxStock) {
      this.quantity.set(next);
    }
  }

  onAddToCart(product: Product): void {
    if (product.stockQuantity <= 0) {
      return;
    }

    this.cartService.addToCart(product, this.quantity());
    this.addedToCart.set(true);

    setTimeout(() => {
      this.addedToCart.set(false);
    }, 2500);
  }

  onBackToCatalog(): void {
    this.router.navigate(['/']);
  }
}
