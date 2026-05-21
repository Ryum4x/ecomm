import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="page">
      <h1>Admin</h1>
      <nav className="admin-tabs">
        <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? "active" : "")}>
          Orders
        </NavLink>
        <NavLink to="/admin/products" className={({ isActive }) => (isActive ? "active" : "")}>
          Products
        </NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
