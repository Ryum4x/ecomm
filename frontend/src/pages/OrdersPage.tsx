import { useEffect, useState } from "react";
import * as api from "../api";
import StatusBadge from "../components/StatusBadge";
import type { Order } from "../types";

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
      <p className="muted">Purchase history and delivery status.</p>

      {orders.length === 0 ? (
        <p className="muted">You have not placed any orders yet.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="card order-card">
              <header className="order-header">
                <span>Order #{order.id}</span>
                <StatusBadge status={order.status} />
                <span className="muted">{new Date(order.created_at).toLocaleString()}</span>
              </header>
              <p>
                <strong>Total:</strong> ${order.total}
              </p>
              <p>
                <strong>Ship to:</strong> {order.shipping_address}
              </p>
              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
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
