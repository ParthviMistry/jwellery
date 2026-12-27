import React from "react";
import { Navigate, useRoutes } from "react-router-dom";
import { storefrontRoutes } from "@/routes/storefront";

export default function StorefrontApp() {
  return useRoutes([
    ...storefrontRoutes,
    { path: "*", element: <Navigate to="/" replace /> },
  ]);
}
