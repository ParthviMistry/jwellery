import React from "react";
import { Routes, Route, Navigate, useResolvedPath } from "react-router-dom";
import { appRoutes } from "@/routes";

// Starts each page fresh. The key is the page's own path, so opening a details panel
// (a route nested inside the page) keeps the list's search, filters and scroll position.
function Page({ children }) {
  const { pathname } = useResolvedPath(".");
  return <div key={pathname} className="animate-page-in mx-auto max-w-[1600px]">{children}</div>;
}

// Level 0 is the login page and the layout, level 1 the pages, level 2 their details panels.
function renderRoutes(routes, level = 0) {
  return routes.map(({ path, element, children }) => (
    <Route key={path || "root"} path={path} element={level === 1 ? <Page>{element}</Page> : element}>
      {children && renderRoutes(children, level + 1)}
    </Route>
  ));
}

export default function App() {
  return (
    <Routes>
      {renderRoutes(appRoutes)}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
