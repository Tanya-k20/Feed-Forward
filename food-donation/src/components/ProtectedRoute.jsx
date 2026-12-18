import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  const roles = Array.isArray(role) ? role : role ? [role] : null;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container page center">
        <h2>Access denied</h2>
        <p className="muted">You don't have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
