import { api } from "./client";
import type {
  AdminProduct,
  AdminProductInput,
  AuthTokens,
  Cart,
  CheckoutInput,
  Order,
  Paginated,
  Product,
  ProfileInput,
  User,
} from "../types";

const AUTH_BASE = "/auth";

export async function login(username: string, password: string): Promise<AuthTokens> {
  const { data } = await api.post<AuthTokens>(`${AUTH_BASE}/login/`, { username, password });
  return data;
}

export async function register(payload: {
  username: string;
  password: string;
  password_confirm: string;
}): Promise<void> {
  await api.post(`${AUTH_BASE}/register/`, payload);
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<User>(`${AUTH_BASE}/me/`);
  return data;
}

export async function updateProfile(payload: Partial<ProfileInput>): Promise<User> {
  const { data } = await api.patch<User>(`${AUTH_BASE}/me/`, payload);
  return data;
}

export async function fetchProducts(params?: {
  search?: string;
  ordering?: string;
  category?: string;
  page?: number;
}): Promise<Paginated<Product>> {
  const { data } = await api.get<Paginated<Product>>("/products/", { params });
  return data;
}

export async function fetchCart(): Promise<Cart> {
  const { data } = await api.get<Cart>("/cart/");
  return data;
}

export async function addToCart(productId: number, quantity = 1): Promise<void> {
  await api.post("/cart/items/", { product_id: productId, quantity });
}

export async function updateCartItem(itemId: number, quantity: number): Promise<void> {
  await api.patch(`/cart/items/${itemId}/`, { quantity });
}

export async function removeCartItem(itemId: number): Promise<void> {
  await api.delete(`/cart/items/${itemId}/`);
}

export async function checkout(payload: CheckoutInput): Promise<Order> {
  const { data } = await api.post<Order>("/orders/checkout/", payload);
  return data;
}

export async function fetchOrders(): Promise<Order[]> {
  const { data } = await api.get<Paginated<Order> | Order[]>("/orders/");
  return Array.isArray(data) ? data : data.results;
}

export async function fetchAdminOrders(params?: {
  status?: string;
  search?: string;
}): Promise<Order[]> {
  const { data } = await api.get<Paginated<Order>>("/orders/admin/", { params });
  return data.results;
}

export async function updateOrderStatus(orderId: number, status: string): Promise<Order> {
  const { data } = await api.patch<Order>(`/orders/admin/${orderId}/status/`, { status });
  return data;
}

export async function fetchAdminProducts(params?: {
  search?: string;
}): Promise<AdminProduct[]> {
  const { data } = await api.get<Paginated<AdminProduct>>("/products/admin/", { params });
  return data.results;
}

export async function createAdminProduct(payload: AdminProductInput): Promise<AdminProduct> {
  const { data } = await api.post<AdminProduct>("/products/admin/", payload);
  return data;
}

export async function updateAdminProduct(
  id: number,
  payload: AdminProductInput
): Promise<AdminProduct> {
  const { data } = await api.patch<AdminProduct>(`/products/admin/${id}/`, payload);
  return data;
}

export async function deleteAdminProduct(id: number): Promise<void> {
  await api.delete(`/products/admin/${id}/`);
}
