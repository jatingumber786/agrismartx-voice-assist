import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { hasRoleAccess } from "../../lib/roles";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="card">Loading AgriSmartX...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!hasRoleAccess(profile?.role, allowedRoles)) {
    return (
      <div className="card stack">
        <h2>Access limited for this role</h2>
        <p className="muted">
          Your current role is <strong>{profile?.role || "unknown"}</strong>. This page is protected by route-level role rules.
        </p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
