import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-container" style="max-width: 800px; margin: 2rem auto; padding: 0 1rem;">
      <h1>Your Shopping Cart</h1>

      @if (cartService.items().length === 0) {
        <div class="empty-cart" style="padding: 2rem 0;">
          <p>Your cart is currently empty.</p>
          <a routerLink="/" style="display: inline-block; margin-top: 1rem;">← Continue Shopping</a>
        </div>
      } @else {
        <div class="cart-items">
          @for (item of cartService.items(); track item.productId) {
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid #ddd;">
              <div>
                <h3 style="margin: 0 0 0.25rem;">{{ item.productName }}</h3>
                <p style="margin: 0; color: #555;">\${{ item.price | number:'1.2-2' }} each</p>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <button type="button" (click)="cartService.updateQuantity(item.productId, item.quantity - 1)">-</button>
                <span>{{ item.quantity }}</span>
                <button type="button" (click)="cartService.updateQuantity(item.productId, item.quantity + 1)">+</button>
              </div>

              <div style="display: flex; align-items: center; gap: 1rem;">
                <strong>\${{ (item.price * item.quantity) | number:'1.2-2' }}</strong>
                <button type="button" (click)="cartService.removeFromCart(item.productId)">Remove</button>
              </div>
            </div>
          }
        </div>

        <div class="cart-summary" style="margin-top: 2rem; text-align: right;">
          <p>Total Items: <strong>{{ cartService.itemCount() }}</strong></p>
          <h2>Subtotal: \${{ cartService.subtotal() | number:'1.2-2' }}</h2>

          <div style="display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem;">
            <button type="button" (click)="cartService.clearCart()">Clear Cart</button>
            <button type="button" (click)="onCheckout()">Proceed to Checkout</button>
          </div>
        </div>
      }
    </div>
  `
})
export class CartComponent {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  onCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
