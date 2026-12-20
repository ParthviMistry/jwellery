import { useEffect, useState } from "react";
import { getApiError } from "@/services/purchases";
import { getDashboardMetrics, getRecentOrders } from "@/services/dashboard";

export function useDashboard() {
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeCustomers: 1248,
    inventoryAlertsCount: 0,
    revenueTrend: [],
    categorySales: [],
    inventoryAlerts: [],
  });
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardMetrics()
      .then((result) => active && setMetrics(result))
      .catch((requestError) => active && setError(getApiError(requestError)));
    return () => { active = false; };
  }, []);

  return {
    ...metrics,
    error,
    recentOrders: getRecentOrders(5),
  };
}
