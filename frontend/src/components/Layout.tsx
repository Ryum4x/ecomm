import { Link, NavLink, Outlet } from "react-router-dom";
import CartBadge from "./CartBadge";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            LOOM
          </Link>
          <nav className="nav">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/shop">Shop</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/cart" className="nav-with-badge">
                  Bag <CartBadge />
                </NavLink>
                <NavLink to="/orders">Orders</NavLink>
                <NavLink to="/profile">Profile</NavLink>
              </>
            )}
            {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <span className="user-badge">Hi, {user?.username}</span>
                <button type="button" className="btn btn-ghost" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div>
            <p className="footer-logo">LOOM</p>
            <p className="muted">Modern essentials. Honest materials.</p>
          </div>
          <div className="footer-links">
            <Link to="/shop">Shop</Link>
            <Link to="/login">Account</Link>
          </div>
          <p className="footer-copy muted">© 2026 Loom. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
