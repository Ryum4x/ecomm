export function formatShippingAddress(order: {
  shipping_line1: string;
  shipping_line2?: string;
  shipping_city: string;
  shipping_state?: string;
  shipping_postal_code: string;
  shipping_country: string;
  shipping_address?: string;
}): string {
  if (order.shipping_address?.trim()) {
    return order.shipping_address;
  }
  const parts = [
    order.shipping_line1,
    order.shipping_line2,
    order.shipping_city,
    order.shipping_state,
    order.shipping_postal_code,
    order.shipping_country,
  ].filter(Boolean);
  return parts.join(", ");
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString();
}
