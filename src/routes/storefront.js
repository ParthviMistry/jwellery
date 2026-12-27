import { createElement } from "react";
import HomePage from "@/storefront/pages/home/HomePage";
import ShopPage from "@/storefront/pages/shop/ShopPage";
import ProductDetailPage from "@/storefront/pages/product/ProductDetailPage";
import CartPage from "@/storefront/pages/cart/CartPage";
import WishlistPage from "@/storefront/pages/wishlist/WishlistPage";
import AccountPage from "@/storefront/pages/account/AccountPage";
import WholesalePage from "@/storefront/pages/wholesale/WholesalePage";
import ContentPage from "@/storefront/pages/content/ContentPage";
import NotFoundPage from "@/storefront/pages/content/NotFoundPage";

const contentPages = ["our-story", "contact", "shipping", "faq", "privacy", "journal"];

// Client site routes, served from "/". Admin routes are in ./index.js, served from "/admin".
// Do not add a route starting with "/admin" or "/api" here.
export const storefrontRoutes = [
  { path: "/", element: createElement(HomePage) },
  { path: "/shop", element: createElement(ShopPage) },
  { path: "/product/:id", element: createElement(ProductDetailPage) },
  { path: "/cart", element: createElement(CartPage) },
  { path: "/wishlist", element: createElement(WishlistPage) },
  { path: "/account", element: createElement(AccountPage, { key: "signin" }) },
  {
    path: "/register",
    element: createElement(AccountPage, { key: "register", initialMode: "register" }),
  },
  { path: "/wholesale", element: createElement(WholesalePage) },
  ...contentPages.map((kind) => ({
    path: `/${kind}`,
    element: createElement(ContentPage, { kind }),
  })),
  { path: "*", element: createElement(NotFoundPage) },
];
