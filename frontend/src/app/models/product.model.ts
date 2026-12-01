export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  collection: string;
  stockQuantity: number;
  imageUrl: string;
}