import { createElement } from "react";
import Home from "@/storefront/pages/Home";

// Client site routes, served from "/". Admin routes are in ./index.js, served from "/admin".
// Do not add a route starting with "/admin" or "/api" here.
export const storefrontRoutes = [{ path: "/", element: createElement(Home) }];
