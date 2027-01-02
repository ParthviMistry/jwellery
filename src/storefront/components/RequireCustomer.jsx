import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getCustomerSession } from "@/storefront/services/auth";

// Wraps the pages that belong to one customer. Signed-out visitors go to the login page,
// which returns them here afterwards.
export default function RequireCustomer() {
  const location = useLocation();
  return getCustomerSession() ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
