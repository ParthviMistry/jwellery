import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Header from "@/storefront/components/Header";
import ApiStatus from "@/storefront/components/ApiStatus";
import CartDrawer from "@/storefront/pages/cart/CartDrawer";
import { getCustomerSession } from "@/storefront/services/auth";

// Wraps every page except login and registration. Signed-out visitors go to the login page,
// which returns them here afterwards.
export default function StoreLayout() {
  const location = useLocation();
  if (!getCustomerSession())
    return <Navigate to="/login" replace state={{ from: location }} />;

  return (
    <>
      <Header />
      <ApiStatus />
      <Outlet />
      <CartDrawer />
    </>
  );
}
