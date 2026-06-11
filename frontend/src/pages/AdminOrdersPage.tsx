import { useCallback, useEffect, useState } from "react";
import * as api from "../api";
import StatusBadge from "../components/StatusBadge";
import type { Order, OrderStatus } from "../types";
import { formatDateTime, formatShippingAddress } from "../utils/format";

const STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.fetchAdminOrders({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function updateStatus(orderId: number, status: OrderStatus) {
    await api.updateOrderStatus(orderId, status);
    await load();
  }

  return (
    <section className="admin-section">
      <p className="muted">Track orders, customer info, and delivery status.</p>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search customer, phone, or address…"
          className="input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="loading">Loading orders…</p>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <article key={o.id} className="card order-card">
              <header className="order-header">
                <span>Order #{o.id}</span>
                <StatusBadge status={o.status} />
                <span className="muted">{formatDateTime(o.created_at)}</span>
              </header>
              <div className="order-meta">
                <p>
                  <strong>Customer:</strong> {o.buyer_username}
                </p>
                <p>
                  <strong>Phone:</strong> {o.buyer_phone || "—"}
                </p>
                <p>
                  <strong>Total:</strong> ${o.total}
                </p>
                <p>
                  <strong>Address:</strong> {formatShippingAddress(o)}
                </p>
              </div>
              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {o.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>${item.unit_price}</td>
                      <td>{item.quantity}</td>
                      <td>${item.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <label className="status-update">
                Update delivery status
                <select
                  className="select select-sm"
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
          {orders.length === 0 && <p className="muted">No orders match your filters.</p>}
        </div>
      )}
    </section>
  );
}
