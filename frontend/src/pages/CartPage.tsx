import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as api from "../api";
import type { Cart } from "../types";
import { getApiErrorMessage } from "../utils/apiError";

interface CheckoutFormState {
  phone_number: string;
  shipping_line1: string;
  shipping_line2: string;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country: string;
  save_to_profile: boolean;
}

const emptyCheckout = (): CheckoutFormState => ({
  phone_number: "",
  shipping_line1: "",
  shipping_line2: "",
  shipping_city: "",
  shipping_state: "",
  shipping_postal_code: "",
  shipping_country: "",
  save_to_profile: true,
});

export default function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [form, setForm] = useState(emptyCheckout());
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [cartData, profile] = await Promise.all([api.fetchCart(), api.fetchMe()]);
      setCart(cartData);
      setForm({
        phone_number: profile.phone_number || "",
        shipping_line1: profile.address_line1 || "",
        shipping_line2: profile.address_line2 || "",
        shipping_city: profile.city || "",
        shipping_state: profile.state || "",
        shipping_postal_code: profile.postal_code || "",
        shipping_country: profile.country || "",
        save_to_profile: true,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeQty(itemId: number, quantity: number) {
    if (quantity < 1) return;
    await api.updateCartItem(itemId, quantity);
    await load();
  }

  async function remove(itemId: number) {
    await api.removeCartItem(itemId);
    await load();
  }

  async function useProfileAddress() {
    const profile = await api.fetchMe();
    setForm((f) => ({
      ...f,
      phone_number: profile.phone_number || f.phone_number,
      shipping_line1: profile.address_line1 || "",
      shipping_line2: profile.address_line2 || "",
      shipping_city: profile.city || "",
      shipping_state: profile.state || "",
      shipping_postal_code: profile.postal_code || "",
      shipping_country: profile.country || "",
    }));
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setCheckingOut(true);
    setError(null);
    try {
      await api.checkout({
        phone_number: form.phone_number.trim(),
        shipping_line1: form.shipping_line1.trim(),
        shipping_line2: form.shipping_line2.trim(),
        shipping_city: form.shipping_city.trim(),
        shipping_state: form.shipping_state.trim(),
        shipping_postal_code: form.shipping_postal_code.trim(),
        shipping_country: form.shipping_country.trim(),
        save_to_profile: form.save_to_profile,
      });
      navigate("/orders");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Checkout failed."));
    } finally {
      setCheckingOut(false);
    }
  }

  if (loading) return <p className="loading">Loading cart…</p>;

  const items = cart?.items ?? [];
  const total = cart?.total ?? "0";

  return (
    <div className="page">
      <h1>Your bag</h1>
      <p className="muted">
        Saved until you checkout · Updated{" "}
        {cart?.updated_at ? new Date(cart.updated_at).toLocaleString() : "—"}
      </p>

      {items.length === 0 ? (
        <p className="muted">
          Your bag is empty. <Link to="/shop">Continue shopping</Link>
        </p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.product.image_url || "/images/tee-white.png"}
                  alt={item.product.name}
                  className="cart-item-image"
                />
                <div className="cart-item-info">
                  <h3 className="cart-item-name">{item.product.name}</h3>
                  <p className="cart-item-price">${item.product.price}</p>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => changeQty(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => changeQty(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p>
                    <strong>${item.line_total}</strong>
                  </p>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => remove(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <p className="cart-total">
              Subtotal: <strong>${total}</strong>
            </p>
          </div>

          <form className="checkout-form card" onSubmit={handleCheckout}>
            <h2>Checkout details</h2>
            <p className="muted">
              <Link to="/profile">Edit saved profile</Link> or fill shipping below.
            </p>

            <label>
              Phone number
              <input
                className="input"
                value={form.phone_number}
                onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                required
              />
            </label>

            <div className="checkout-actions">
              <button type="button" className="btn btn-ghost" onClick={useProfileAddress}>
                Use profile address for shipping
              </button>
            </div>

            <label>
              Shipping address line 1
              <input
                className="input"
                value={form.shipping_line1}
                onChange={(e) => setForm({ ...form, shipping_line1: e.target.value })}
                required
              />
            </label>
            <label>
              Shipping address line 2
              <input
                className="input"
                value={form.shipping_line2}
                onChange={(e) => setForm({ ...form, shipping_line2: e.target.value })}
              />
            </label>
            <div className="form-grid">
              <label>
                City
                <input
                  className="input"
                  value={form.shipping_city}
                  onChange={(e) => setForm({ ...form, shipping_city: e.target.value })}
                  required
                />
              </label>
              <label>
                State / region
                <input
                  className="input"
                  value={form.shipping_state}
                  onChange={(e) => setForm({ ...form, shipping_state: e.target.value })}
                />
              </label>
              <label>
                Postal code
                <input
                  className="input"
                  value={form.shipping_postal_code}
                  onChange={(e) => setForm({ ...form, shipping_postal_code: e.target.value })}
                  required
                />
              </label>
              <label>
                Country
                <input
                  className="input"
                  value={form.shipping_country}
                  onChange={(e) => setForm({ ...form, shipping_country: e.target.value })}
                  required
                />
              </label>
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.save_to_profile}
                onChange={(e) => setForm({ ...form, save_to_profile: e.target.checked })}
              />
              Save phone and shipping address to my profile
            </label>

            {error && <p className="error">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={checkingOut}>
              {checkingOut ? "Placing order…" : "Place order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
