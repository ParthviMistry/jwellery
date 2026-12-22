import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { resolveCrumbs } from "@/config/navigation";
import { LoaderSurface } from "@/hooks/use-loader";

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-h-screen flex-col md:pl-64">
        <Topbar crumbs={resolveCrumbs(location.pathname)} />
        <main className="relative flex-1 p-4 sm:p-6 lg:p-8">
          <div key={location.pathname} className="animate-page-in mx-auto max-w-[1500px]">
            <Outlet />
          </div>
          <LoaderSurface scope="outlet" />
        </main>
      </div>
    </div>
  );
}
