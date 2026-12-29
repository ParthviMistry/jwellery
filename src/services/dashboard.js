import {
  fetchAllPages,
  getProducts,
  getPurchaseReturns,
  getPurchases,
} from "@/services/purchases";
import { orders, revenueTrend, categorySales } from "@/data/mockData";

// Sales figures only. Stock comes from getInventoryAlerts, so a product API failure can't blank these.
export function getDashboardMetrics() {
  const totalRevenue = revenueTrend.reduce(
    (sum, month) => sum + month.revenue,
    0,
  );
  const totalOrders = revenueTrend.reduce(
    (sum, month) => sum + month.orders,
    0,
  );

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
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date) || b.id.localeCompare(a.id),
    )
    .slice(0, limit);
}

export function getCategorySales() {
  return categorySales;
}

// Best sellers by units, from the sample orders. Cancelled orders don't count.
export function getTopProducts(limit = 4) {
  const totals = new Map();
  orders
    .filter((order) => order.status !== "Cancelled")
    .flatMap((order) => order.items)
    .forEach(({ name, qty, price }) => {
      const product = totals.get(name) || { name, units: 0, revenue: 0 };
      totals.set(name, {
        name,
        units: product.units + qty,
        revenue: product.revenue + qty * price,
      });
    });
  return [...totals.values()]
    .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
    .slice(0, limit);
}

export const TRANSACTION_DAYS = 90;

// Latest supplier purchases and returns. The API doesn't promise an order, so sort here.
export async function getRecentTransactions(limit = 4) {
  const start = new Date();
  start.setDate(start.getDate() - TRANSACTION_DAYS);
  const params = { from: start.toISOString().slice(0, 10) };
  const [purchases, returns] = await Promise.all([
    fetchAllPages(getPurchases, params),
    fetchAllPages(getPurchaseReturns, params),
  ]);

  return [
    ...purchases.map((row) => ({
      id: `purchase-${row.id}`,
      type: "Purchase",
      number: row.purchaseNo,
      party: row.supplierName,
      date: row.purchaseDate,
      amount: row.totalAmount,
      to: `/transactions/purchase-master/${row.id}`,
    })),
    ...returns.map((row) => ({
      id: `return-${row.id}`,
      type: "Return",
      number: row.purchaseReturnNo,
      party: row.supplierName,
      date: row.returnDate,
      amount: row.totalAmount,
      to: `/transactions/purchase-return-master/${row.id}`,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

const orderStages = ["Pending", "Processing", "Shipped", "Delivered"];

export function getOrderStages() {
  return orderStages.map((stage) => ({
    stage,
    count: orders.filter((order) => order.status === stage).length,
  }));
}

export async function getStockSummary() {
  const products = await getProducts();
  return {
    productCount: products.length,
    alerts: products
      .filter((product) => product.stockQuantity <= 5)
      .sort((a, b) => a.stockQuantity - b.stockQuantity),
  };
}

export async function getInventoryAlerts() {
  return (await getStockSummary()).alerts;
}
