import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { resolveCrumbs } from "@/config/navigation";
import { LoaderSurface } from "@/hooks/use-loader";
import { cn } from "@/lib/utils";

const COLLAPSED_KEY = "admin-sidebar-collapsed";

// Tablets start with the narrow rail until the user picks a width.
function readCollapsed() {
  const stored = localStorage.getItem(COLLAPSED_KEY);
  return stored === null ? window.innerWidth < 1024 : stored === "true";
}

export default function AdminLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);

  function toggleCollapsed() {
    localStorage.setItem(COLLAPSED_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200 motion-reduce:transition-none",
          collapsed ? "md:pl-[60px]" : "md:pl-[232px]",
        )}
      >
        <Topbar crumbs={resolveCrumbs(location.pathname)} />
        <main className="relative min-w-0 flex-1 p-4 sm:p-5">
          <Outlet />
          <LoaderSurface scope="outlet" />
        </main>
      </div>
    </div>
  );
}
