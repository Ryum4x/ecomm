import { FormEvent, useCallback, useEffect, useState } from "react";
import * as api from "../api";
import type { AdminProduct, AdminProductInput } from "../types";
import { getApiErrorMessage } from "../utils/apiError";

const emptyForm: AdminProductInput = {
  name: "",
  description: "",
  category: "tops",
  image_url: "/images/tee-white.png",
  price: "",
  stock_quantity: 0,
  is_active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminProductInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.fetchAdminProducts({ search: search || undefined });
      setProducts(data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category || "",
      image_url: product.image_url || "",
      price: product.price,
      stock_quantity: product.stock_quantity,
      is_active: product.is_active,
    });
    setError(null);
  }

  function cancelForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await api.updateAdminProduct(editingId, form);
      } else {
        await api.createAdminProduct(form);
      }
      cancelForm();
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not save product."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: AdminProduct) {
    if (
      !window.confirm(
        `Remove "${product.name}" from the shop? (Sets inactive; order history is kept.)`
      )
    ) {
      return;
    }
    setError(null);
    try {
      await api.deleteAdminProduct(product.id);
      if (editingId === product.id) {
        cancelForm();
      }
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not delete product."));
    }
  }

  async function toggleActive(product: AdminProduct) {
    setError(null);
    try {
      await api.updateAdminProduct(product.id, {
        name: product.name,
        description: product.description,
        category: product.category || "",
        image_url: product.image_url || "",
        price: product.price,
        stock_quantity: product.stock_quantity,
        is_active: !product.is_active,
      });
      await load();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not update product."));
    }
  }

  return (
    <section className="admin-section">
      <p className="muted">Add, edit, or deactivate catalog items.</p>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search products…"
          className="input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn-primary" onClick={startCreate}>
          Add product
        </button>
      </div>

      <form className="card admin-product-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit product" : "New product"}</h2>
        <div className="form-grid">
          <label>
            Name
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Category
            <input
              className="input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="tops, dresses, outerwear…"
            />
          </label>
          <label>
            Image URL
            <input
              className="input"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/images/tee-white.png"
            />
          </label>
          <label>
            Price ($)
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </label>
          <label>
            Stock
            <input
              type="number"
              min="0"
              className="input"
              value={form.stock_quantity}
              onChange={(e) =>
                setForm({ ...form, stock_quantity: parseInt(e.target.value, 10) || 0 })
              }
              required
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Active (visible in shop)
          </label>
        </div>
        <label>
          Description
          <textarea
            className="input"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : editingId ? "Save changes" : "Create product"}
          </button>
          {(editingId !== null || form.name) && (
            <button type="button" className="btn btn-ghost" onClick={cancelForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="loading">Loading products…</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={!p.is_active ? "row-inactive" : ""}>
                  <td>
                    <div className="cell-strong">{p.name}</div>
                    <div className="cell-muted">{p.description || "—"}</div>
                  </td>
                  <td>${p.price}</td>
                  <td>{p.stock_quantity}</td>
                  <td>{p.is_active ? "Active" : "Inactive"}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-sm" onClick={() => startEdit(p)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => toggleActive(p)}>
                      {p.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(p)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
