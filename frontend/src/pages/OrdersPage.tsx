import { useEffect, useState } from "react";
import * as api from "../api";
import StatusBadge from "../components/StatusBadge";
import type { Order } from "../types";
import { formatDateTime, formatShippingAddress } from "../utils/format";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.fetchOrders().then(setOrders).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="loading">Loading orders…</p>;

  return (
    <div className="page">
      <h1>My orders</h1>
      <p className="muted">Purchase history with date, status, price, quantity, and delivery info.</p>

      {orders.length === 0 ? (
        <p className="muted">You have not placed any orders yet.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="card order-card">
              <header className="order-header">
                <span>Order #{order.id}</span>
                <StatusBadge status={order.status} />
                <span className="muted">Purchased: {formatDateTime(order.created_at)}</span>
              </header>

              <div className="order-meta">
                <p>
                  <strong>Customer:</strong> {order.buyer_username}
                </p>
                <p>
                  <strong>Phone:</strong> {order.buyer_phone || "—"}
                </p>
                <p>
                  <strong>Delivery status:</strong> <StatusBadge status={order.status} />
                </p>
                <p>
                  <strong>Order total:</strong> ${order.total}
                </p>
                <p>
                  <strong>Ship to:</strong> {formatShippingAddress(order)}
                </p>
              </div>

              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Unit price</th>
                    <th>Qty</th>
                    <th>Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>${item.unit_price}</td>
                      <td>{item.quantity}</td>
                      <td>${item.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
