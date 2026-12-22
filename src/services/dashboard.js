import { getProducts } from "@/services/purchases";
import { orders, revenueTrend, categorySales } from "@/data/mockData";

// Sales figures only. Stock comes from getInventoryAlerts, so a product API failure can't blank these.
export function getDashboardMetrics() {
  const totalRevenue = revenueTrend.reduce((sum, month) => sum + month.revenue, 0);
  const totalOrders = revenueTrend.reduce((sum, month) => sum + month.orders, 0);

  return {
    totalRevenue,
    totalOrders,
    activeCustomers: 1248,
    revenueTrend,
    categorySales,
  };
}

export function getRecentOrders(limit = 5) {
  return [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id.localeCompare(a.id))
    .slice(0, limit);
}

export function getCategorySales() {
  return categorySales;
}

export async function getInventoryAlerts() {
  const products = await getProducts();
  return products
    .filter((product) => product.stockQuantity <= 5)
    .sort((a, b) => a.stockQuantity - b.stockQuantity);
}
