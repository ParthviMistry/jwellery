import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import Loader from "@/components/common/Loader";
import { appMeta } from "@/config/app";
import { ClientThemeProvider } from "@/context/ClientThemeContext";
import { LoaderProvider } from "@/context/LoaderContext";
import { Toaster } from "@/components/ui/sonner";

// The admin panel and the client site share one domain. Each is its own app with its own
// router, so links inside the admin leave out "/admin", and links between the two apps
// must be plain <a href>, not <Link>.
const { adminBasePath } = appMeta;
const { pathname } = window.location;
const isAdmin = `${pathname.toLowerCase()}/`.startsWith(`${adminBasePath}/`);

const App = isAdmin
  ? lazy(() => import("./admin/App.jsx"))
  : lazy(() => import("./storefront/App.jsx"));

document.title = isAdmin ? appMeta.defaultTitle : appMeta.storefrontTitle;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={isAdmin ? adminBasePath : "/"}>
      <ClientThemeProvider>
        <LoaderProvider>
          <Suspense fallback={<Loader fullscreen size="lg" text="Loading" />}>
            <App />
          </Suspense>
          <Toaster />
        </LoaderProvider>
      </ClientThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
