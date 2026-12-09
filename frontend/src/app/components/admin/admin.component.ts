import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export interface AdminProduct {
  id: number;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
}

export interface AdminOrder {
  id: number;
  userId?: number;
  userEmail?: string;
  totalAmount?: number;
  status?: string;
  shippingAddress?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div style="max-width: 1000px; margin: 2rem auto; padding: 1rem;">
      <h1>Admin Dashboard</h1>
      <p>
        Signed in as {{ authService.currentUser()?.email }} ·
        <a routerLink="/">Back to Store</a>
      </p>

      @if (statusMessage()) {
        <p style="color:#166534; background:#dcfce7; padding:.5rem; border-radius:4px;">
          {{ statusMessage() }}
        </p>
      }
      @if (errorMessage()) {
        <p style="color:#b91c1c; background:#fee2e2; padding:.5rem; border-radius:4px;">
          {{ errorMessage() }}
        </p>
      }

      <section style="margin-bottom:2rem; padding:1rem; border:1px solid #ddd; border-radius:8px;">
        <h2>Add Product</h2>
        <form (ngSubmit)="onCreateProduct()">
          <div style="margin-bottom:.75rem;">
            <label for="name">Name</label><br />
            <input id="name" name="name" [(ngModel)]="newProduct.name" required style="width:100%; padding:.5rem;" />
          </div>
          <div style="margin-bottom:.75rem;">
            <label for="description">Description</label><br />
            <textarea id="description" name="description" [(ngModel)]="newProduct.description" rows="2" style="width:100%; padding:.5rem;"></textarea>
          </div>
          <div style="display:flex; gap:1rem; margin-bottom:.75rem;">
            <div style="flex:1;">
              <label for="price">Price</label><br />
              <input id="price" name="price" type="number" step="0.01" min="0" [(ngModel)]="newProduct.price" required style="width:100%; padding:.5rem;" />
            </div>
            <div style="flex:1;">
              <label for="stock">Stock</label><br />
              <input id="stock" name="stock" type="number" min="0" [(ngModel)]="newProduct.stockQuantity" required style="width:100%; padding:.5rem;" />
            </div>
          </div>
          <div style="margin-bottom:.75rem;">
            <label for="imageUrl">Image URL</label><br />
            <input id="imageUrl" name="imageUrl" [(ngModel)]="newProduct.imageUrl" style="width:100%; padding:.5rem;" />
          </div>
          <button type="submit" [disabled]="saving()" style="padding:.6rem 1.2rem; font-weight:600;">
            {{ saving() ? 'Saving...' : 'Create Product' }}
          </button>
        </form>
      </section>

      <section style="margin-bottom:2rem;">
        <h2>Inventory ({{ products().length }})</h2>
        @if (products().length === 0) {
          <p>No products found.</p>
        } @else {
          <table style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="text-align:left; border-bottom:2px solid #ddd;">
                <th>ID</th><th>Name</th><th>Price</th><th>Stock</th><th></th>
              </tr>
            </thead>
            <tbody>
              @for (p of products(); track p.id) {
                <tr style="border-bottom:1px solid #eee;">
                  <td>{{ p.id }}</td>
                  <td>{{ p.name }}</td>
                  <td>{{ p.price | number: '1.2-2' }}</td>
                  <td>{{ p.stockQuantity }}</td>
                  <td>
                    <button type="button" (click)="onDeleteProduct(p)" style="color:#b91c1c;">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>

      <section>
        <h2>Customer Orders ({{ orders().length }})</h2>
        @if (orders().length === 0) {
          <p>No orders yet.</p>
        } @else {
          <table style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="text-align:left; border-bottom:2px solid #ddd;">
                <th>ID</th><th>User</th><th>Total</th><th>Status</th><th>Shipping Address</th>
              </tr>
            </thead>
            <tbody>
              @for (o of orders(); track o.id) {
                <tr style="border-bottom:1px solid #eee;">
                  <td>{{ o.id }}</td>
                  <td>{{ o.userEmail ?? o.userId ?? '-' }}</td>
                  <td>{{ o.totalAmount ?? 0 | number: '1.2-2' }}</td>
                  <td>{{ o.status ?? '-' }}</td>
                  <td>{{ o.shippingAddress ?? '-' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    </div>
  `,
})
export class AdminComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient);

  products = signal<AdminProduct[]>([]);
  orders = signal<AdminOrder[]>([]);
  saving = signal(false);
  statusMessage = signal('');
  errorMessage = signal('');

  newProduct: Partial<AdminProduct> = this.emptyProduct();

  ngOnInit(): void {
    this.loadProducts();
    this.loadOrders();
  }

  private emptyProduct(): Partial<AdminProduct> {
    return { name: '', description: '', price: 0, stockQuantity: 0, imageUrl: '' };
  }

  loadProducts(): void {
    this.http.get<AdminProduct[]>('/api/products').subscribe({
      next: (data) => this.products.set(data),
      error: () => this.errorMessage.set('Failed to load products.'),
    });
  }

  loadOrders(): void {
    this.http.get<AdminOrder[]>('/api/orders').subscribe({
      next: (data) => this.orders.set(data),
      error: (err) =>
        this.errorMessage.set(`Failed to load orders (${err?.status ?? 'error'}).`),
    });
  }

  onCreateProduct(): void {
    if (!this.newProduct.name?.trim()) {
      this.errorMessage.set('Product name is required.');
      return;
    }
    this.saving.set(true);
    this.errorMessage.set('');
    this.statusMessage.set('');

    this.http.post<AdminProduct>('/api/products', this.newProduct).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.products.update((list) => [...list, created]);
        this.statusMessage.set(`Created "${created.name}".`);
        this.newProduct = this.emptyProduct();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(
          err?.status === 403
            ? 'Forbidden: your account is not an admin on the backend.'
            : err?.error?.message ?? 'Failed to create product.'
        );
      },
    });
  }

  onDeleteProduct(product: AdminProduct): void {
    if (!confirm(`Delete "${product.name}"?`)) return;
    this.errorMessage.set('');
    this.statusMessage.set('');

    this.http.delete(`/api/products/${product.id}`).subscribe({
      next: () => {
        this.products.update((list) => list.filter((p) => p.id !== product.id));
        this.statusMessage.set(`Deleted "${product.name}".`);
      },
      error: (err) =>
        this.errorMessage.set(
          err?.status === 403
            ? 'Forbidden: your account is not an admin on the backend.'
            : err?.error?.message ?? 'Failed to delete product.'
        ),
    });
  }
}