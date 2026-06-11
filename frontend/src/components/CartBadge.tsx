import { useEffect, useState } from "react";
import { fetchCart } from "../api";
import { useAuth } from "../context/AuthContext";

export default function CartBadge() {
  const { isAuthenticated } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }
    fetchCart()
      .then((cart) => setCount(cart.items.reduce((n, i) => n + i.quantity, 0)))
      .catch(() => setCount(0));
  }, [isAuthenticated]);

  if (!isAuthenticated || count === 0) return null;
  return <span className="nav-badge">{count}</span>;
}
