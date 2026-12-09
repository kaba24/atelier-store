import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="checkout-container" style="max-width: 600px; margin: 2rem auto; padding: 1.5rem;">
      <h1>Checkout</h1>

      @if (orderSuccess()) {
        <div style="padding: 1.5rem; background: #dcfce7; border-radius: 8px;">
          <h2>Order Placed Successfully</h2>
          <p>Thank you for your purchase. Your order has been saved.</p>
          <a routerLink="/" style="display: inline-block; margin-top: 1rem;">← Back to Store</a>
        </div>
      } @else if (!authService.isLoggedIn()) {
        <div style="padding: 1.5rem; background: #fef3c7; border-radius: 8px;">
          <p>Please sign in to complete your checkout.</p>
          <a routerLink="/login" style="font-weight: 600;">Go to Sign In →</a>
        </div>
      } @else if (cartService.items().length === 0) {
        <div>
          <p>Your cart is empty.</p>
          <a routerLink="/cart">← Return to Cart</a>
        </div>
      } @else {
        <div style="margin-bottom: 1.5rem; padding: 1rem; border: 1px solid #ddd; border-radius: 8px;">
          <h3>Order Summary ({{ cartService.itemCount() }} items)</h3>
          @for (item of cartService.items(); track item.productId) {
            <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
              <span>{{ item.quantity }} × {{ item.productName }}</span>
              <span>\${{ (item.price * item.quantity) | number:'1.2-2' }}</span>
            </div>
          }
          <hr />
          <p style="text-align: right; font-weight: 700;">
            Total: \${{ cartService.subtotal() | number:'1.2-2' }}
          </p>
        </div>

        @if (errorMessage()) {
          <p style="color: #b91c1c; background: #fee2e2; padding: 0.5rem; border-radius: 4px;">
            {{ errorMessage() }}
          </p>
        }

        <form (ngSubmit)="onPlaceOrder()">
          <div style="margin-bottom: 1rem;">
            <label for="shippingAddress" style="display: block; margin-bottom: 0.5rem; font-weight: 600;">
              Shipping Address
            </label>
            <textarea
              id="shippingAddress"
              name="shippingAddress"
              [(ngModel)]="shippingAddress"
              rows="3"
              required
              style="width: 100%; padding: 0.5rem;">
            </textarea>
          </div>

          <button type="submit" [disabled]="submitting()" style="padding: 0.75rem 1.5rem; font-weight: 600;">
            {{ submitting() ? 'Placing Order...' : 'Place Order' }}
          </button>
        </form>
      }
    </div>
  `
})
export class CheckoutComponent {
  readonly cartService = inject(CartService);
  readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient);

  shippingAddress = '';
  submitting = signal(false);
  orderSuccess = signal(false);
  errorMessage = signal('');

  onPlaceOrder(): void {
    if (!this.shippingAddress.trim()) {
      this.errorMessage.set('Please enter a shipping address.');
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');

    const payload = {
      shippingAddress: this.shippingAddress,
      items: this.cartService.items().map(item => ({
        productId: Number(item.productId),
        quantity: item.quantity
      }))
    };

    this.http.post('/api/orders', payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.orderSuccess.set(true);
        this.cartService.clearCart();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Failed to place order. Please try again.');
      }
    });
  }
}
