import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CartItem, CartState } from '../models/cart-item.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly authService = inject(AuthService);

  private readonly storageKey = computed(() => {
    const email = this.authService.currentUser()?.email;
    return email ? `atelierStoreCart_${email}` : 'atelierStoreCart_guest';
  });

  private readonly cartState = signal<CartState>({
    items: [],
    subtotal: 0,
  });

  readonly items = computed(() => this.cartState().items);

  readonly itemCount = computed(() =>
    this.cartState().items.reduce((total, item) => total + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.cartState().items.reduce((total, item) => total + item.price * item.quantity, 0)
  );

  constructor() {
    // Automatically switch carts whenever a user logs in or logs out
    effect(() => {
      const key = this.storageKey();
      const savedItems = this.loadCartFromLocalStorage(key);
      this.cartState.set({
        items: savedItems,
        subtotal: savedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      });
    }, { allowSignalWrites: true });
  }

  addToCart(product: { id: string | number; name: string; price: number }, quantity = 1): void {
    const productId = String(product.id);
    this.cartState.update((state) => {
      const existingIndex = state.items.findIndex((i) => i.productId === productId);
      let updatedItems: CartItem[];

      if (existingIndex > -1) {
        updatedItems = [...state.items];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: updatedItems[existingIndex].quantity + quantity,
        };
      } else {
        updatedItems = [
          ...state.items,
          {
            productId,
            productName: product.name,
            price: product.price,
            quantity,
          },
        ];
      }

      const nextState: CartState = {
        items: updatedItems,
        subtotal: updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      };
      this.saveCartToLocalStorage(nextState.items);
      return nextState;
    });
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.cartState.update((state) => {
      const updatedItems = state.items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      );
      const nextState: CartState = {
        items: updatedItems,
        subtotal: updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      };
      this.saveCartToLocalStorage(nextState.items);
      return nextState;
    });
  }

  removeFromCart(productId: string): void {
    this.cartState.update((state) => {
      const updatedItems = state.items.filter((item) => item.productId !== productId);
      const nextState: CartState = {
        items: updatedItems,
        subtotal: updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      };
      this.saveCartToLocalStorage(nextState.items);
      return nextState;
    });
  }

  clearCart(): void {
    this.cartState.set({ items: [], subtotal: 0 });
    this.saveCartToLocalStorage([]);
  }

  private saveCartToLocalStorage(items: CartItem[]): void {
    try {
      localStorage.setItem(this.storageKey(), JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }

  private loadCartFromLocalStorage(key: string): CartItem[] {
    try {
      const storedCart = localStorage.getItem(key);
      return storedCart ? (JSON.parse(storedCart) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}
