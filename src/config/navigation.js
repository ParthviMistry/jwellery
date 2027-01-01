import {
  LayoutDashboard,
  Gem,
  ShoppingBag,
  Users,
  Boxes,
  Settings,
  BarChart3,
  Map,
  Sparkles,
  ShieldCheck,
  ReceiptText,
  Ticket,
} from "lucide-react";

// "section" is the caption shown above the first item that carries it.
export const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  {
    section: "Catalogue",
    label: "Products",
    icon: Gem,
    children: [
      { to: "/products", label: "All Products" },
      { to: "/masters/category", label: "Categories" },
      { to: "/masters/subcategory", label: "Subcategories" },
      { to: "/masters/product-type", label: "Product Type" },
      { to: "/masters/product-style", label: "Product Style" },
      { to: "/masters/brand", label: "Brand" },
    ],
  },
  {
    section: "Catalogue",
    label: "Stone",
    icon: Sparkles,
    children: [
      { to: "/stone/stone-master", label: "Stone Master" },
      { to: "/stone/shape-master", label: "Shape Master" },
    ],
  },
  {
    section: "Catalogue",
    label: "Metal Master",
    icon: ShieldCheck,
    children: [
      { to: "/metal/metal-type", label: "Metal Type" },
      { to: "/metal/metal-color", label: "Metal Color" },
      { to: "/metal/metal-carat", label: "Metal Carat" },
    ],
  },
  {
    section: "Trade and stock",
    label: "Transaction",
    icon: ReceiptText,
    children: [
      { to: "/transactions/purchase-master", label: "Purchase Master" },
      {
        to: "/transactions/purchase-return-master",
        label: "Purchase Return Master",
      },
      { to: "/transactions/sales-master", label: "Sales Master" },
      { to: "/transactions/sales-return-master", label: "Sales Return Master" },
    ],
  },
  {
    section: "Trade and stock",
    to: "/orders",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    section: "Trade and stock",
    to: "/inventory",
    label: "Inventory",
    icon: Boxes,
  },
  {
    section: "Trade and stock",
    to: "/coupons",
    label: "Coupons",
    icon: Ticket,
  },
  { section: "Manage", to: "/reports", label: "Reports", icon: BarChart3 },
  {
    section: "Manage",
    label: "Users",
    icon: Users,
    children: [
      { to: "/users/customer", label: "Customer" },
      { to: "/users/admin-user", label: "Admin User" },
    ],
  },
  {
    section: "Manage",
    label: "Location",
    icon: Map,
    children: [
      { to: "/location/country", label: "Country" },
      { to: "/location/state", label: "State" },
      { to: "/location/city", label: "City" },
    ],
  },
  {
    section: "Manage",
    label: "Settings",
    icon: Settings,
    children: [
      { to: "/settings", label: "Settings" },
      { to: "/settings/financial-year", label: "Financial Year" },
      { to: "/settings/media", label: "Media" },
      { to: "/settings/ui-components", label: "UI Components" },
    ],
  },
];

export const pageTitles = {
  "/": "Dashboard",
  "/orders": "Orders",
  "/reports": "Reports",
  "/inventory": "Inventory",
  "/settings": "Setting",
  "/settings/financial-year": "Financial Year",
  "/settings/media": "Media",
  "/settings/ui-components": "UI Components",
  "/customers": "Customers",
  "/products": "Products",
  "/masters/category": "Categories",
  "/masters/subcategory": "Subcategories",
  "/masters/brand": "Brands",
  "/masters/product-style": "Product Style",
  "/masters/product-type": "Product Type",
  "/transactions": "Transactions",
  "/masters": "Masters",
  "/stone": "Stone",
  "/metal": "Metal",
  "/location": "Location",
  "/users": "Users",
};

const entries = navigation.flatMap((item) =>
  item.children
    ? item.children.map((child) => ({
        to: child.to,
        crumbs: [item.label, child.label],
      }))
    : [{ to: item.to, crumbs: [item.label] }],
);

// The navigation entry a path belongs to; the most specific one wins.
function findEntry(pathname) {
  return entries
    .filter(
      ({ to }) =>
        pathname === to || (to !== "/" && pathname.startsWith(`${to}/`)),
    )
    .sort((a, b) => b.to.length - a.to.length)[0];
}

export function resolveActivePath(pathname) {
  return findEntry(pathname)?.to;
}

// Breadcrumb trail for the topbar, e.g. ["Metal Master", "Metal Type"].
export function resolveCrumbs(pathname) {
  const match = findEntry(pathname);
  if (match) return [...new Set(match.crumbs)];

  const title = pageTitles[`/${pathname.split("/")[1]}`];
  return title ? [title] : [];
}
