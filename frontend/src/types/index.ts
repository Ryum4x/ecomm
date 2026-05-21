export interface User {
  id: number;
  username: string;
  is_staff: boolean;
  date_joined: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock_quantity: number;
  is_active: boolean;
}

export interface AdminProduct extends Product {
  created_at: string;
  updated_at: string;
}

export interface AdminProductInput {
  name: string;
  description: string;
  price: string;
  stock_quantity: number;
  is_active: boolean;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  line_total: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: string;
  updated_at: string;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: number;
  product: number;
  product_name: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface Order {
  id: number;
  user: number;
  user_username?: string;
  user_email?: string;
  status: OrderStatus;
  total: string;
  shipping_address: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthTokens {
  access: string;
  refresh: string;
}
