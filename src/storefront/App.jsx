import React from "react";
import { useRoutes } from "react-router-dom";
import { storefrontRoutes } from "@/routes/storefront";
import { StoreProvider } from "@/storefront/context/StoreProvider";
import Header from "@/storefront/components/Header";
import ApiStatus from "@/storefront/components/ApiStatus";
import CartDrawer from "@/storefront/pages/cart/CartDrawer";
import "@/storefront/storefront.css";

// Every rule in storefront.css is scoped to "storefront-shell", so it cannot reach the admin.
export default function StorefrontApp() {
  const page = useRoutes(storefrontRoutes);

  return (
    <div className="storefront-shell">
      <StoreProvider>
        <Header />
        <ApiStatus />
        {page}
        <CartDrawer />
      </StoreProvider>
    </div>
  );
}
