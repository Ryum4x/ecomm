import { useCallback, useEffect, useState } from "react";
import * as api from "../api";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types";

export default function ShopPage() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [ordering, setOrdering] = useState("name");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.fetchProducts({ search: search || undefined, ordering });
      setProducts(data.results);
    } finally {
      setLoading(false);
    }
  }, [search, ordering]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function handleAdd(product: Product) {
    if (!isAuthenticated) {
      setMessage("Please log in to add items to your cart.");
      return;
    }
    try {
      await api.addToCart(product.id, 1);
      setMessage(`Added "${product.name}" to cart.`);
    } catch {
      setMessage("Could not add to cart. Check stock or try again.");
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Shop</h1>
        <p className="muted">Dashboard-style catalog — no images, sortable table.</p>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input"
        />
        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="select"
          aria-label="Sort by"
        >
          <option value="name">Name A–Z</option>
          <option value="-price">Price high–low</option>
          <option value="price">Price low–high</option>
        </select>
      </div>

      {message && (
        <p className="toast" role="status">
          {message}
          <button type="button" className="toast-close" onClick={() => setMessage(null)}>
            ×
          </button>
        </p>
      )}

      {loading ? (
        <p className="loading">Loading products…</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Description</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="cell-strong">{p.name}</td>
                  <td className="cell-muted">{p.description}</td>
                  <td>${p.price}</td>
                  <td>{p.stock_quantity}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      disabled={p.stock_quantity === 0}
                      onClick={() => handleAdd(p)}
                    >
                      Add to cart
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
