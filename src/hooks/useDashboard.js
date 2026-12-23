import { useCallback, useEffect, useMemo, useState } from "react";
import { getApiError } from "@/services/purchases";
import {
  getDashboardMetrics,
  getOrderStages,
  getRecentOrders,
  getStockSummary,
  getTopProducts,
} from "@/services/dashboard";

export function useDashboard() {
  const sales = useMemo(
    () => ({ ...getDashboardMetrics(), recentOrders: getRecentOrders(8), topProducts: getTopProducts(), orderStages: getOrderStages() }),
    [],
  );
  const [stock, setStock] = useState({ productCount: 0, alerts: [] });
  const [stockLoading, setStockLoading] = useState(true);
  const [stockError, setStockError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStockLoading(true);
    setStockError("");
    getStockSummary()
      .then((summary) => active && setStock(summary))
      .catch((requestError) => active && setStockError(getApiError(requestError)))
      .finally(() => active && setStockLoading(false));
    return () => { active = false; };
  }, [attempt]);

  const retryStock = useCallback(() => setAttempt((count) => count + 1), []);

  return { ...sales, productCount: stock.productCount, inventoryAlerts: stock.alerts, stockLoading, stockError, retryStock };
}
