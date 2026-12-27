import React, { useEffect, useMemo, useState } from "react";

import { useStore } from "@/storefront/context/StoreProvider";

function ApiStatus() {
  const s = useStore();
  return (
    <div className={`api-status ${s.apiState === "connected" ? "ok" : "warn"}`}>
      <span />
      {s.apiState === "connected"
        ? "Catalogue connected to Regnor API"
        : s.apiState === "connected-empty"
          ? "API connected · no active products returned"
          : s.apiState === "loading"
            ? "Connecting to Regnor API…"
            : "Demo catalogue · API unavailable"}
      {s.apiState === "demo" && (
        <span className="api-error">({s.apiError})</span>
      )}
    </div>
  );
}

export default ApiStatus;
