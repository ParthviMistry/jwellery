import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  PackageCheck,
  PackageX,
  Plus,
  RotateCw,
  ShoppingBag,
  Users,
} from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { statusStyles } from "@/data/mockData";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { useDashboard } from "@/hooks/useDashboard";

const MAX_ALERTS = 4;

const CATEGORY_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const trendMetrics = {
  revenue: {
    label: "Revenue",
    format: formatCurrency,
    tick: (value) => (value === 0 ? "₹0" : `₹${value / 100000}L`),
  },
  orders: {
    label: "Orders",
    format: (value) => value.toLocaleString("en-IN"),
    tick: (value) => value,
  },
};

// Change between the last two months, e.g. { delta: "+13.8%", deltaLabel: "Jun vs May" }.
function monthlyChange(trend, key) {
  const [previous, current] = trend.slice(-2);
  if (!current || !previous[key]) return {};

  const change = ((current[key] - previous[key]) / previous[key]) * 100;
  return {
    delta: `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`,
    deltaLabel: `${current.month} vs ${previous.month}`,
    positive: change >= 0,
  };
}

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ChartTooltip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground shadow-overlay">
      <p className="text-xs text-muted-foreground">{label ?? payload[0].name}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{format(payload[0].value)}</p>
    </div>
  );
}

function TrendCard({ data }) {
  const [metricKey, setMetricKey] = useState("revenue");
  const fillId = React.useId().replace(/:/g, "");
  const metric = trendMetrics[metricKey];
  const best = data.reduce(
    (top, month) => (!top || month[metricKey] > top[metricKey] ? month : top),
    null,
  );
  const average = data.length
    ? Math.round(data.reduce((sum, month) => sum + month[metricKey], 0) / data.length)
    : 0;

  return (
    <Card className="xl:col-span-2">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Sales trend</CardTitle>
          <CardDescription>
            {best
              ? `Averaging ${metric.format(average)} a month. Best month: ${best.month}.`
              : "Monthly sales across all channels"}
          </CardDescription>
        </div>
        <div role="group" aria-label="Chart measure" className="flex rounded-lg bg-foreground/5 p-1">
          {Object.entries(trendMetrics).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={metricKey === key}
              onClick={() => setMetricKey(key)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                metricKey === key
                  ? "bg-card text-foreground shadow-facet"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center rounded-lg bg-muted/60 text-sm text-muted-foreground">
            No sales data to show yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
                tickFormatter={metric.tick}
                width={44}
              />
              <Tooltip
                content={<ChartTooltip format={metric.format} />}
                cursor={{ stroke: "hsl(var(--muted-foreground))", strokeOpacity: 0.4 }}
              />
              <Area
                type="monotone"
                dataKey={metricKey}
                stroke="hsl(var(--chart-1))"
                strokeWidth={2}
                activeDot={{ r: 5, stroke: "hsl(var(--card))", strokeWidth: 2 }}
                fill={`url(#${fillId})`}
                animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

function CategoryCard({ data }) {
  const top = data.reduce((best, item) => (!best || item.value > best.value ? item : best), null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales by category</CardTitle>
        <CardDescription>Share of units sold, last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        {!top ? (
          <div className="flex h-[280px] items-center justify-center rounded-lg bg-muted/60 text-sm text-muted-foreground">
            No sales data to show yet
          </div>
        ) : (
          <>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold leading-none tracking-tight">{top.value}%</span>
                <span className="mt-1 text-xs text-muted-foreground">{top.name}</span>
              </div>
              <ResponsiveContainer width="100%" height={176}>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={82}
                    startAngle={90}
                    endAngle={-270}
                    cornerRadius={3}
                    paddingAngle={2}
                    stroke="none"
                    animationDuration={600}
                  >
                    {data.map((item, index) => (
                      <Cell key={item.name} fill={CATEGORY_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<ChartTooltip format={(value) => `${value}%`} />}
                    wrapperStyle={{ zIndex: 10 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 space-y-2">
              {data.map((item, index) => (
                <li key={item.name} className="flex items-center gap-2 text-[13px] leading-none">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: CATEGORY_COLORS[index] }}
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="ml-auto font-medium tabular-nums">{item.value}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RecentOrdersCard({ orders }) {
  return (
    <Card className="overflow-hidden xl:col-span-2">
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>Your five newest orders</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/orders">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Customer</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-5 text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No orders yet
                </TableCell>
              </TableRow>
            )}
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="pl-5">
                  <div className="flex items-center gap-3">
                    <Avatar className="hidden h-9 w-9 sm:flex">
                      <AvatarFallback>{initials(order.customer)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{order.customer}</p>
                      <Link
                        to={`/orders/${order.id}`}
                        className="whitespace-nowrap text-xs text-muted-foreground underline-offset-2 hover:text-gold-deep hover:underline"
                      >
                        {order.id}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                  {formatDate(order.date)}
                </TableCell>
                <TableCell>
                  <Badge variant={statusStyles[order.status]}>{order.status}</Badge>
                </TableCell>
                <TableCell className="pr-5 text-right font-medium tabular-nums">
                  {formatCurrency(order.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function StockAlertList({ alerts, loading, error, onRetry }) {
  if (loading) {
    return (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading stock alerts</span>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex animate-pulse items-center justify-between gap-3 motion-reduce:animate-none">
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-muted" />
              <div className="h-3 w-1/3 rounded bg-muted" />
            </div>
            <div className="h-5 w-16 rounded-full bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center px-2 py-6 text-center">
        <AlertTriangle className="h-7 w-7 text-destructive" />
        <p className="mt-3 text-sm font-medium">Couldn't load stock levels</p>
        <p className="mt-1 text-xs text-muted-foreground">{error}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center px-2 py-8 text-center">
        <PackageCheck className="h-7 w-7 text-success" />
        <p className="mt-3 text-sm font-medium">Everything is well stocked</p>
        <p className="mt-1 text-xs text-muted-foreground">Items with 5 or fewer left will appear here.</p>
      </div>
    );
  }

  return (
    <ul className="-mx-2 space-y-1">
      {alerts.slice(0, MAX_ALERTS).map((product) => (
        <li key={product.id}>
          <Link
            to={`/products/${product.id}`}
            className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{product.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{product.sku}</span>
            </span>
            <Badge variant={product.stockQuantity <= 0 ? "destructive" : "warning"}>
              {product.stockQuantity <= 0 ? "Out of stock" : `${product.stockQuantity} left`}
            </Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const {
    totalRevenue,
    totalOrders,
    activeCustomers,
    revenueTrend,
    categorySales,
    recentOrders,
    inventoryAlerts,
    stockLoading,
    stockError,
    retryStock,
  } = useDashboard();

  const outOfStock = inventoryAlerts.filter((product) => product.stockQuantity <= 0).length;
  const stockKnown = !stockLoading && !stockError;
  let stockHint = `${outOfStock} out of stock, ${inventoryAlerts.length - outOfStock} running low`;
  if (stockLoading) stockHint = "Checking stock…";
  else if (stockError) stockHint = "Stock levels unavailable";
  else if (inventoryAlerts.length === 0) stockHint = "Everything is well stocked";

  return (
    <div className="space-y-5">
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`Revenue, last ${revenueTrend.length} months`}
          value={formatCurrency(totalRevenue)}
          icon={IndianRupee}
          {...monthlyChange(revenueTrend, "revenue")}
        />
        <StatCard
          label={`Orders, last ${revenueTrend.length} months`}
          value={totalOrders.toLocaleString("en-IN")}
          icon={ShoppingBag}
          {...monthlyChange(revenueTrend, "orders")}
        />
        <StatCard
          label="Active customers"
          value={activeCustomers.toLocaleString("en-IN")}
          icon={Users}
          hint={
            <Link to="/customers" className="font-medium text-gold-deep underline-offset-2 hover:underline">
              View customers
            </Link>
          }
        />
        <StatCard
          label="Low or out of stock"
          value={stockKnown ? inventoryAlerts.length : "—"}
          icon={PackageX}
          hint={stockHint}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <TrendCard data={revenueTrend} />
        <CategoryCard data={categorySales} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <RecentOrdersCard orders={recentOrders} />

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Stock alerts</CardTitle>
            <CardDescription>Items with 5 or fewer left</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <StockAlertList
              alerts={inventoryAlerts}
              loading={stockLoading}
              error={stockError}
              onRetry={retryStock}
            />
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link to="/inventory">
                {inventoryAlerts.length > MAX_ALERTS
                  ? `View all ${inventoryAlerts.length} in inventory`
                  : "Manage inventory"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
