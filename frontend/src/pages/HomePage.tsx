import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types";

const CATEGORIES = [
  { slug: "tops", label: "Tops", image: "/images/linen-shirt.png" },
  { slug: "outerwear", label: "Outerwear", image: "/images/wool-coat.png" },
  { slug: "dresses", label: "Dresses", image: "/images/midi-dress.png" },
  { slug: "bottoms", label: "Bottoms", image: "/images/cargo-pants.png" },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.fetchProducts({ ordering: "-price" }).then((d) => setFeatured(d.results.slice(0, 4)));
  }, []);

  async function handleAdd(product: Product) {
    if (!isAuthenticated) {
      setMessage("Sign in to add items to your bag.");
      return;
    }
    try {
      await api.addToCart(product.id, 1);
      setMessage(`Added "${product.name}" to your bag.`);
    } catch {
      setMessage("Could not add to bag.");
    }
  }

  return (
    <div className="home">
      <section className="hero">
        <img src="/images/hero.png" alt="Loom seasonal collection" className="hero-image" />
        <div className="hero-content">
          <p className="hero-eyebrow">Spring / Summer 2026</p>
          <h1 className="hero-title">Wear less noise.<br />More intention.</h1>
          <p className="hero-sub">
            Clean silhouettes, honest fabrics, pieces made to last beyond the season.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary btn-lg">
              Shop collection
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Create account
            </Link>
          </div>
        </div>
      </section>

      {message && (
        <p className="toast home-toast" role="status">
          {message}
          <button type="button" className="toast-close" onClick={() => setMessage(null)}>
            ×
          </button>
        </p>
      )}

      <section className="section">
        <div className="section-head">
          <h2>Shop by category</h2>
          <p className="muted">Curated edits for every layer.</p>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="category-card"
            >
              <img src={cat.image} alt={cat.label} />
              <div className="category-card-label">
                <span>{cat.label}</span>
                <span className="category-arrow">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-head">
          <h2>Featured pieces</h2>
          <Link to="/shop" className="link-hover">
            View all
          </Link>
        </div>
        <div className="product-grid">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={handleAdd} />
          ))}
        </div>
      </section>

      <section className="cta-banner">
        <div>
          <h2>Free shipping on orders over $100</h2>
          <p className="muted">Thoughtfully packed. Delivered to your door.</p>
        </div>
        <Link to="/shop" className="btn btn-primary">
          Start shopping
        </Link>
      </section>
    </div>
  );
}
