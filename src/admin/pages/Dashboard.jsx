import React from "react";
import {
  AlertTriangle,
  Boxes,
  ChevronRight,
  CircleX,
  Gem,
  IndianRupee,
  PackagePlus,
  Plus,
  ShoppingBag,
  Ticket,
  Undo2,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import KpiStrip from "@/components/common/KpiStrip";
import PageHeader from "@/components/common/PageHeader";
import {
  CategorySalesCard,
  SalesTrendCard,
} from "@/components/common/SalesCharts";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import RecentTransactions from "@/components/common/RecentTransactions";
import StockAlertList from "@/components/common/StockAlertList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusStyles } from "@/data/mockData";
import { useDashboard } from "@/hooks/useDashboard";
import { formatCurrency, formatDate } from "@/lib/utils";

const quickActions = [
  { to: "/products/new", label: "Add product", icon: Plus },
  {
    to: "/transactions/purchase-master/new",
    label: "New purchase",
    icon: PackagePlus,
  },
  {
    to: "/transactions/purchase-return-master/new",
    label: "New purchase return",
    icon: Undo2,
  },
  { to: "/inventory", label: "Check stock", icon: Boxes },
  { to: "/coupons", label: "Manage coupons", icon: Ticket },
];

// Change between the last two months in words, e.g. "Up 13.8%, Jun vs May".
function monthlyChange(trend, key) {
  const [previous, current] = trend.slice(-2);
  if (!current || !previous[key]) return {};

  const change = ((current[key] - previous[key]) / previous[key]) * 100;
  return {
    delta: `${change >= 0 ? "Up" : "Down"} ${Math.abs(change).toFixed(1)}%, ${current.month} vs ${previous.month}`,
    positive: change >= 0,
  };
}

function CardLink({ to, children }) {
  return (
    <Link
      to={to}
      className="flex shrink-0 items-center gap-0.5 rounded text-[13px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {children} <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
    </Link>
  );
}

function OrderStagesCard({ stages }) {
  const highest = Math.max(...stages.map(({ count }) => count), 1);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Orders by stage</CardTitle>
        <CardLink to="/orders">Orders</CardLink>
      </CardHeader>
      <CardContent className="flex flex-1 items-end">
        <ul className="grid w-full grid-cols-4 gap-3">
          {stages.map(({ stage, count }) => (
            <li
              key={stage}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span className="flex h-40 w-full flex-col items-center justify-end gap-1.5">
                <span className="text-lg font-semibold tabular-nums">
                  {count}
                </span>
                <span
                  aria-hidden="true"
                  className="w-9 rounded-t bg-gold"
                  style={{
                    height: `${Math.max(2, (count / highest) * 120)}px`,
                  }}
                />
              </span>
              <span className="text-xs text-muted-foreground">{stage}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function RecentOrdersCard({ orders }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent orders</CardTitle>
        <CardLink to="/orders">All orders</CardLink>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead className="hidden sm:table-cell">Date</TableHead>
            <TableHead className="hidden md:table-cell">Payment</TableHead>
            <TableHead className="hidden sm:table-cell">Status</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-10 text-center text-muted-foreground"
              >
                No orders yet
              </TableCell>
            </TableRow>
          )}
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="whitespace-nowrap">
                <Link
                  to={`/orders/${order.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {order.id}
                </Link>
              </TableCell>
              <TableCell>
                {order.customer}
                <span className="mt-1 block sm:hidden">
                  <Badge variant={statusStyles[order.status]}>
                    {order.status}
                  </Badge>
                </span>
              </TableCell>
              <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                {formatDate(order.date)}
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <Badge variant={statusStyles[order.payment]}>
                  {order.payment}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <Badge variant={statusStyles[order.status]}>
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCurrency(order.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

function TopProductsCard({ products }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top-selling products</CardTitle>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No sales yet
          </p>
        ) : (
          <ol className="divide-y divide-border">
            {products.map((product) => (
              <li
                key={product.name}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <ProductThumbnail product={product} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">
                    {product.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {product.units} sold
                  </span>
                </span>
                <span className="shrink-0 text-[13px] font-semibold tabular-nums">
                  {formatCurrency(product.revenue)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const {
    totalRevenue,
    totalOrders,
    activeCustomers,
    productCount,
    revenueTrend,
    categorySales,
    recentOrders,
    topProducts,
    orderStages,
    inventoryAlerts,
    stockLoading,
    stockError,
    retryStock,
  } = useDashboard();

  const stockKnown = !stockLoading && !stockError;
  const outOfStock = inventoryAlerts.filter(
    (product) => product.stockQuantity <= 0,
  ).length;
  const lowStock = inventoryAlerts.length - outOfStock;
  const stockValue = (value) =>
    stockKnown ? value.toLocaleString("en-IN") : "—";
  const stockHint = (text) =>
    stockLoading ? "Checking stock…" : stockError ? "Unavailable" : text;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        subtitle="Sales, orders and stock at a glance."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/products/new">
                <Plus /> Add product
              </Link>
            </Button>
            <Button asChild>
              <Link to="/transactions/purchase-master/new">
                <Plus /> New purchase
              </Link>
            </Button>
          </div>
        }
      />

      <KpiStrip
        lead
        items={[
          {
            label: `${revenueTrend.length}-month revenue`,
            value: formatCurrency(totalRevenue),
            icon: IndianRupee,
            ...monthlyChange(revenueTrend, "revenue"),
          },
          {
            label: `${revenueTrend.length}-month orders`,
            value: totalOrders.toLocaleString("en-IN"),
            icon: ShoppingBag,
            ...monthlyChange(revenueTrend, "orders"),
          },
          {
            label: "Active products",
            value: stockValue(productCount),
            icon: Gem,
            hint: stockHint("In the catalogue"),
          },
          {
            label: "Active customers",
            value: activeCustomers.toLocaleString("en-IN"),
            icon: Users,
            hint: (
              <Link
                to="/customers"
                className="font-medium text-primary hover:underline"
              >
                View customers
              </Link>
            ),
          },
          {
            label: "Low stock",
            value: stockValue(lowStock),
            icon: AlertTriangle,
            hint: stockHint("5 or fewer left"),
            hintTone: stockKnown && lowStock > 0 ? "warning" : undefined,
          },
          {
            label: "Out of stock",
            value: stockValue(outOfStock),
            icon: CircleX,
            hint: stockHint(
              outOfStock > 0 ? "Needs restocking" : "Nothing sold out",
            ),
            hintTone: stockKnown && outOfStock > 0 ? "destructive" : undefined,
          },
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <SalesTrendCard data={revenueTrend} className="min-w-0 xl:col-span-2" />
        <CategorySalesCard data={categorySales} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[1.1fr_1.2fr_0.8fr]">
        <OrderStagesCard stages={orderStages} />

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Stock alerts</CardTitle>
            <CardLink to="/inventory">
              {inventoryAlerts.length > 4
                ? `All ${inventoryAlerts.length}`
                : "Inventory"}
            </CardLink>
          </CardHeader>
          <CardContent>
            <StockAlertList
              alerts={inventoryAlerts}
              loading={stockLoading}
              error={stockError}
              onRetry={retryStock}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {quickActions.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex h-9 items-center gap-3 rounded-md bg-foreground/5 px-3 text-[13px] font-medium transition-colors hover:bg-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Icon className="h-4 w-4 text-primary" /> {label}
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentOrdersCard orders={recentOrders} />
        </div>
        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <TopProductsCard products={topProducts} />
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Recent transactions</CardTitle>
              <CardLink to="/transactions/purchase-master">Purchases</CardLink>
            </CardHeader>
            <CardContent>
              <RecentTransactions />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
