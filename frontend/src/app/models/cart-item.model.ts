export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  subtotal: number;
}
