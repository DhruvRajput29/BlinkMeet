
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({
  children,
  adminOnly = false,
  userOnly = false,
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until authentication is checked
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-400">
        Loading session...
      </div>
    );
  }

  // Visitor: redirect to login
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Admin-only pages
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/talk-to-strangers" replace />;
  }

  // Regular-user-only pages
  if (userOnly && user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
