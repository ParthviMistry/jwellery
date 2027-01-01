import { createElement } from "react";
import AdminLayout from "@/admin/layout/AdminLayout";
import RequireAdmin from "@/admin/layout/RequireAdmin";
import Dashboard from "@/admin/pages/Dashboard";
import Login from "@/admin/pages/Login";
import Products from "@/admin/pages/products/Products";
import ProductForm from "@/admin/pages/products/ProductForm";
import ProductDetail from "@/admin/pages/products/ProductDetail";
import Orders from "@/admin/pages/orders/Orders";
import OrderDetail from "@/admin/pages/orders/OrderDetail";
import Customers from "@/admin/pages/customers/Customers";
import CustomerDetail from "@/admin/pages/customers/CustomerDetail";
import Inventory from "@/admin/pages/inventory/Inventory";
import Coupons from "@/admin/pages/coupons/Coupons";
import Settings from "@/admin/pages/settings/Settings";
import FinancialYearPage from "@/admin/pages/settings/FinancialYearPage";
import MediaPage from "@/admin/pages/settings/MediaPage";
import CategoryPage from "@/admin/pages/masters/CategoryPage";
import SubCategoryPage from "@/admin/pages/masters/SubCategoryPage";
import BrandPage from "@/admin/pages/masters/BrandPage";
import ProductStylePage from "@/admin/pages/masters/ProductStylePage";
import ProductTypePage from "@/admin/pages/masters/ProductTypePage";
import ShapePage from "@/admin/pages/masters/ShapePage";
import StonePage from "@/admin/pages/masters/StonePage";
import MetalTypePage from "@/admin/pages/masters/MetalTypePage";
import MetalColorPage from "@/admin/pages/masters/MetalColorPage";
import MetalCaratPage from "@/admin/pages/masters/MetalCaratPage";
import CountryPage from "@/admin/pages/masters/CountryPage";
import StatePage from "@/admin/pages/masters/StatePage";
import CityPage from "@/admin/pages/masters/CityPage";
import CustomerPage from "@/admin/pages/users/CustomerPage";
import AdminUserPage from "@/admin/pages/users/AdminUserPage";
import PurchaseMasterPage from "@/admin/pages/transactions/PurchaseMasterPage";
import PurchaseForm from "@/admin/pages/transactions/PurchaseForm";
import PurchaseDetail from "@/admin/pages/transactions/PurchaseDetail";
import PurchaseReturnMasterPage from "@/admin/pages/transactions/PurchaseReturnMasterPage";
import PurchaseReturnForm from "@/admin/pages/transactions/PurchaseReturnForm";
import PurchaseReturnDetail from "@/admin/pages/transactions/PurchaseReturnDetail";
import SalesMasterPage from "@/admin/pages/transactions/SalesMasterPage";
import SalesReturnMasterPage from "@/admin/pages/transactions/SalesReturnMasterPage";
import ReportsPage from "@/admin/pages/reports/ReportsPage";
import UIComponentsShowcase from "@/admin/pages/settings/UIComponentsShowcase";
import UIComponents from "@/admin/pages/UIComponents";

// A child ":id" route is a details panel that opens over its list.
export const appRoutes = [
  {
    path: "/login",
    element: createElement(Login),
  },
  {
    path: "/",
    element: createElement(RequireAdmin, null, createElement(AdminLayout)),
    children: [
      { path: "", element: createElement(Dashboard) },
      {
        path: "products",
        element: createElement(Products),
        children: [{ path: ":id", element: createElement(ProductDetail) }],
      },
      { path: "products/new", element: createElement(ProductForm) },
      { path: "products/:id/edit", element: createElement(ProductForm) },
      {
        path: "orders",
        element: createElement(Orders),
        children: [{ path: ":id", element: createElement(OrderDetail) }],
      },
      {
        path: "customers",
        element: createElement(Customers),
        children: [{ path: ":id", element: createElement(CustomerDetail) }],
      },
      {
        path: "inventory",
        element: createElement(Inventory),
        children: [{ path: ":id", element: createElement(ProductDetail) }],
      },
      { path: "coupons", element: createElement(Coupons) },
      { path: "settings", element: createElement(Settings) },
      {
        path: "settings/financial-year",
        element: createElement(FinancialYearPage),
      },
      { path: "settings/media", element: createElement(MediaPage) },
      // {
      //   path: "settings/ui-components",
      //   element: createElement(UIComponentsShowcase),
      // },
      {
        path: "settings/ui-components",
        element: createElement(UIComponents),
      },
      { path: "masters/category", element: createElement(CategoryPage) },
      { path: "masters/subcategory", element: createElement(SubCategoryPage) },
      { path: "masters/brand", element: createElement(BrandPage) },
      {
        path: "masters/product-style",
        element: createElement(ProductStylePage),
      },
      { path: "masters/product-type", element: createElement(ProductTypePage) },
      { path: "stone/stone-master", element: createElement(StonePage) },
      {
        path: "stone/stone-master/add-stone",
        element: createElement(StonePage),
      },
      {
        path: "stone/stone-master/edit-stone/:id",
        element: createElement(StonePage),
      },
      { path: "stone/shape-master", element: createElement(ShapePage) },
      { path: "metal/metal-type", element: createElement(MetalTypePage) },
      { path: "metal/metal-color", element: createElement(MetalColorPage) },
      { path: "metal/metal-carat", element: createElement(MetalCaratPage) },
      { path: "location/country", element: createElement(CountryPage) },
      { path: "location/state", element: createElement(StatePage) },
      { path: "location/city", element: createElement(CityPage) },
      { path: "users/customer", element: createElement(CustomerPage) },
      { path: "users/admin-user", element: createElement(AdminUserPage) },
      {
        path: "transactions/purchase-master",
        element: createElement(PurchaseMasterPage),
        children: [{ path: ":id", element: createElement(PurchaseDetail) }],
      },
      {
        path: "transactions/purchase-master/new",
        element: createElement(PurchaseForm),
      },
      {
        path: "transactions/purchase-master/:id/edit",
        element: createElement(PurchaseForm),
      },
      {
        path: "transactions/purchase-return-master",
        element: createElement(PurchaseReturnMasterPage),
        children: [
          { path: ":id", element: createElement(PurchaseReturnDetail) },
        ],
      },
      {
        path: "transactions/purchase-return-master/new",
        element: createElement(PurchaseReturnForm),
      },
      {
        path: "transactions/purchase-return-master/:id/edit",
        element: createElement(PurchaseReturnForm),
      },
      {
        path: "transactions/sales-master",
        element: createElement(SalesMasterPage),
      },
      {
        path: "transactions/sales-return-master",
        element: createElement(SalesReturnMasterPage),
      },
      { path: "reports", element: createElement(ReportsPage) },
    ],
  },
];
