import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  adminOnly?: boolean;
}

/** Redirect guests to login; optionally require staff for admin pages. */
export default function ProtectedRoute({ adminOnly }: Props) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <p className="loading">Loading…</p>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
