import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50">
        <div className="skeleton h-8 w-48 rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const expanded = roles.flatMap((r) => {
      if (r === "platform_admin") return ["platform_admin", "super_admin"];
      if (r === "manager") return ["manager", "lead_editor"];
      if (r === "staff") return ["staff", "photographer"];
      return [r];
    });

    if (!expanded.includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
