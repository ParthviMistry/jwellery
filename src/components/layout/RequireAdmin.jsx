import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getAdminSession } from "@/services/auth";

// Sends signed-out visitors to the login page, which returns them here afterwards.
export default function RequireAdmin({ children }) {
  const location = useLocation();
  return getAdminSession() ? (
    children
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
