import { useCallback, useEffect, useMemo, useState } from "react";
import { getApiError } from "@/services/purchases";
import {
  getDashboardMetrics,
  getInventoryAlerts,
  getRecentOrders,
} from "@/services/dashboard";

export function useDashboard() {
  const sales = useMemo(
    () => ({ ...getDashboardMetrics(), recentOrders: getRecentOrders(5) }),
    [],
  );
  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [stockLoading, setStockLoading] = useState(true);
  const [stockError, setStockError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStockLoading(true);
    setStockError("");
    getInventoryAlerts()
      .then((alerts) => active && setInventoryAlerts(alerts))
      .catch((requestError) => active && setStockError(getApiError(requestError)))
      .finally(() => active && setStockLoading(false));
    return () => { active = false; };
  }, [attempt]);

  const retryStock = useCallback(() => setAttempt((count) => count + 1), []);

  return { ...sales, inventoryAlerts, stockLoading, stockError, retryStock };
}
