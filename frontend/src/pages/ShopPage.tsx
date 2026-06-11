import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as api from "../api";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types";

const CATEGORIES = ["", "tops", "outerwear", "dresses", "bottoms", "accessories"];

export default function ShopPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [ordering, setOrdering] = useState("name");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.fetchProducts({
        search: search || undefined,
        ordering,
        category: category || undefined,
      });
      setProducts(data.results);
    } finally {
      setLoading(false);
    }
  }, [search, ordering, category]);

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function handleAdd(product: Product) {
    if (!isAuthenticated) {
      setMessage("Sign in to add items to your bag.");
      return;
    }
    try {
      await api.addToCart(product.id, 1);
      setMessage(`Added "${product.name}" to your bag.`);
    } catch {
      setMessage("Could not add to bag. Check stock or try again.");
    }
  }

  return (
    <div className="page shop-page">
      <div className="page-header">
        <h1>Shop</h1>
        <p className="muted">Essentials and statement pieces for everyday wear.</p>
      </div>

      <div className="shop-filters">
        <input
          type="search"
          placeholder="Search collection…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input search-input"
        />
        <div className="filter-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat || "all"}
              type="button"
              className={`pill ${category === cat ? "pill-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "All"}
            </button>
          ))}
        </div>
        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="select sort-select"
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
        <div className="product-grid product-grid-loading">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="empty-state">No pieces match your filters.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={handleAdd} />
          ))}
        </div>
      )}
    </div>
  );
}
