import React from "react";
import { Copy, Eye, UserRound } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import FilterTabs from "@/components/common/FilterTabs";
import KpiStrip from "@/components/common/KpiStrip";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import { Badge } from "@/components/ui/badge";
import { customers, orders, statusStyles } from "@/data/mockData";
import { useTableList } from "@/hooks/useTableList";
import { formatCurrency, formatDate } from "@/lib/utils";

const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const getCity = (order) => customers.find((customer) => customer.id === order.customerId)?.location.split(",")[0] ?? "";

const openOrders = orders.filter((order) => ["Pending", "Processing", "Shipped"].includes(order.status));
const unpaidOrders = orders.filter((order) => order.payment === "Unpaid" && order.status !== "Cancelled");

const summary = [
  { label: "Open orders", value: openOrders.length },
  { label: "In processing", value: orders.filter((order) => order.status === "Processing").length },
  { label: "Payment pending", value: unpaidOrders.length },
  { label: "Balance to collect", value: formatCurrency(unpaidOrders.reduce((sum, order) => sum + order.total, 0)) },
];

const columns = [
  {
    id: "id",
    name: "Order ID",
    cellClassName: "whitespace-nowrap",
    render: (order) => <Link to={`/orders/${order.id}`} className="font-medium text-primary hover:underline">{order.id}</Link>,
  },
  {
    id: "customer",
    name: "Customer",
    render: (order) => (
      <>
        {order.customer}
        <span className="block text-xs text-muted-foreground">{getCity(order)}</span>
      </>
    ),
  },
  { id: "city", name: "City", value: getCity, exportOnly: true },
  {
    id: "product",
    name: "Product",
    value: (order) => order.items.map((item) => item.name).join(", "),
    render: (order) => (
      <span className="flex items-center gap-3 md:min-w-52">
        <ProductThumbnail product={order.items[0]} />
        <span>
          {order.items[0].name}
          {order.items.length > 1 && (
            <span className="block text-xs text-muted-foreground">and {order.items.length - 1} more</span>
          )}
        </span>
      </span>
    ),
  },
  { id: "date", name: "Order date", cellClassName: "whitespace-nowrap", render: (order) => formatDate(order.date) },
  { id: "payment", name: "Payment", render: (order) => <Badge variant={statusStyles[order.payment]}>{order.payment}</Badge> },
  { id: "status", name: "Order status", render: (order) => <Badge variant={statusStyles[order.status]}>{order.status}</Badge> },
  { id: "total", name: "Total", align: "right", render: (order) => <span className="font-medium">{formatCurrency(order.total)}</span> },
];

const filters = [
  { id: "status", label: "Status", value: (order) => order.status, options: statuses },
  { id: "payment", label: "Payment", value: (order) => order.payment, options: ["Paid", "Unpaid", "Refunded"] },
];

async function copyOrderId(id) {
  try {
    await navigator.clipboard.writeText(id);
    toast.success(`${id} copied`);
  } catch {
    toast.error("Couldn't copy. Your browser blocked clipboard access.");
  }
}

export default function Orders() {
  const list = useTableList({
    rows: orders,
    columns,
    filters,
    dateOf: (order) => order.date,
    initialSort: { id: "date", ascending: false },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Orders"
        subtitle="Track payment and delivery for every order."
        action={<ListActions list={list} exportName="orders" />}
      />
      <KpiStrip items={summary} />

      <DataTable
        list={list}
        searchPlaceholder="Search order, customer, product"
        hiddenFilters={["status"]}
        tabs={
          <FilterTabs
            label="Filter orders by status"
            value={list.filterValues.status || ""}
            onChange={(status) => list.setFilter("status", status)}
            items={["", ...statuses].map((status) => ({
              id: status,
              label: status || "All",
              count: list.countFor("status", status),
            }))}
          />
        }
        actions={(order) => ({
          name: order.id,
          view: `/orders/${order.id}`,
          menu: [
            { label: "View details", icon: Eye, to: `/orders/${order.id}` },
            { label: "View customer", icon: UserRound, to: `/customers/${order.customerId}` },
            { label: "Copy order ID", icon: Copy, onSelect: () => copyOrderId(order.id) },
          ],
        })}
      />
      <Outlet />
    </div>
  );
}
