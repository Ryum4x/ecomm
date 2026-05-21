import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as api from "../api";
import type { Cart } from "../types";

export default function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setCart(await api.fetchCart());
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

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    if (!address.trim()) {
      setError("Shipping address is required.");
      return;
    }
    setCheckingOut(true);
    setError(null);
    try {
      await api.checkout(address.trim());
      navigate("/orders");
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        "Checkout failed.";
      setError(detail);
    } finally {
      setCheckingOut(false);
    }
  }

  if (loading) return <p className="loading">Loading cart…</p>;

  const items = cart?.items ?? [];
  const total = cart?.total ?? "0";

  return (
    <div className="page">
      <h1>Cart</h1>

      {items.length === 0 ? (
        <p className="muted">
          Your cart is empty. <Link to="/">Browse the shop</Link>
        </p>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit price</th>
                  <th>Qty</th>
                  <th>Line total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product.name}</td>
                    <td>${item.product.price}</td>
                    <td>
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
                    </td>
                    <td>${item.line_total}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => remove(item.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="cart-total">
            Total: <strong>${total}</strong>
          </p>

          <form className="checkout-form card" onSubmit={handleCheckout}>
            <h2>Checkout</h2>
            <label>
              Shipping address
              <textarea
                className="input"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </label>
            {error && <p className="error">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={checkingOut}>
              {checkingOut ? "Placing order…" : "Place order"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
