export interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  category_id: string | null;
  featured: boolean;
  rating: number;
  stock: number;
  category?: Category | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartSummary {
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  itemCount: number;
}
