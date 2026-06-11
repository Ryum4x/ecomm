import { Link } from "react-router-dom";
import type { Product } from "../types";

interface Props {
  product: Product;
  onAdd?: (product: Product) => void;
  showAdd?: boolean;
}

export default function ProductCard({ product, onAdd, showAdd = true }: Props) {
  const img = product.image_url || "/images/tee-white.png";

  return (
    <article className="product-card">
      <Link to={`/shop?highlight=${product.id}`} className="product-card-image-wrap">
        <img src={img} alt={product.name} className="product-card-image" loading="lazy" />
        <div className="product-card-overlay">
          <span className="product-card-view">View details</span>
        </div>
        {product.stock_quantity === 0 && (
          <span className="product-card-badge sold-out">Sold out</span>
        )}
      </Link>
      <div className="product-card-body">
        <p className="product-card-category">{product.category || "Collection"}</p>
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-desc">{product.description}</p>
        <div className="product-card-footer">
          <span className="product-card-price">${product.price}</span>
          {showAdd && onAdd && (
            <button
              type="button"
              className="btn btn-primary btn-add"
              disabled={product.stock_quantity === 0}
              onClick={() => onAdd(product)}
            >
              Add to bag
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
