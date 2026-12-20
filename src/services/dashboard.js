import { getProducts } from "@/services/purchases";
import { orders, revenueTrend, categorySales } from "@/data/mockData";

export async function getDashboardMetrics() {
  const totalRevenue = revenueTrend.reduce((sum, month) => sum + month.revenue, 0);
  const totalOrders = revenueTrend.reduce((sum, month) => sum + month.orders, 0);
  const products = await getProducts();
  const inventoryAlerts = products.filter((product) => product.stockQuantity <= 5);

  return {
    totalRevenue,
    totalOrders,
    activeCustomers: 1248,
    inventoryAlertsCount: inventoryAlerts.length,
    revenueTrend,
    categorySales,
    inventoryAlerts,
  };
}

export function getRecentOrders(limit = 5) {
  return [...orders].slice(0, limit);
}

export function getCategorySales() {
  return categorySales;
}

export async function getInventoryAlerts() {
  const products = await getProducts();
  return products.filter((product) => product.stockQuantity <= 5);
}
