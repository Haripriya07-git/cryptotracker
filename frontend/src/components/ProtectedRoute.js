import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role, hydrating } = useAuth();

  if (hydrating) {
    return <div className="route-loader">Checking your session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }

  return children;
}

export function PublicRoute({ children }) {
  const { token, hydrating } = useAuth();

  if (hydrating) {
    return <div className="route-loader">Checking your session...</div>;
  }

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
