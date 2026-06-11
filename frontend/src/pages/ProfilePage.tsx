import { FormEvent, useEffect, useState } from "react";
import * as api from "../api";
import { useAuth } from "../context/AuthContext";
import type { ProfileInput } from "../types";
import { getApiErrorMessage } from "../utils/apiError";

const emptyProfile: ProfileInput = {
  phone_number: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState<ProfileInput>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshUser()
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setForm({
        phone_number: user.phone_number || "",
        address_line1: user.address_line1 || "",
        address_line2: user.address_line2 || "",
        city: user.city || "",
        state: user.state || "",
        postal_code: user.postal_code || "",
        country: user.country || "",
      });
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.updateProfile(form);
      await refreshUser();
      setMessage("Profile saved. Checkout will pre-fill these details.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not save profile."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="loading">Loading profile…</p>;

  return (
    <div className="page page-narrow">
      <h1>My profile</h1>
      <p className="muted">
        Saved address and phone are used at checkout. Orders still store a snapshot when you buy.
      </p>

      <div className="card profile-summary">
        <p>
          <strong>Username:</strong> {user?.username}
        </p>
        <p>
          <strong>Member since:</strong>{" "}
          {user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : "—"}
        </p>
      </div>

      <form className="card form" onSubmit={handleSubmit}>
        <h2>Contact &amp; shipping</h2>
        <label>
          Phone number
          <input
            className="input"
            value={form.phone_number}
            onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
            required
          />
        </label>
        <label>
          Address line 1
          <input
            className="input"
            value={form.address_line1}
            onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
            required
          />
        </label>
        <label>
          Address line 2
          <input
            className="input"
            value={form.address_line2}
            onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label>
            City
            <input
              className="input"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </label>
          <label>
            State / region
            <input
              className="input"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </label>
          <label>
            Postal code
            <input
              className="input"
              value={form.postal_code}
              onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
              required
            />
          </label>
          <label>
            Country
            <input
              className="input"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              required
            />
          </label>
        </div>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
