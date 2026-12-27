import React from "react";
import KpiStrip from "@/components/common/KpiStrip";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { CategorySalesCard, SalesTrendCard } from "@/components/common/SalesCharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTableList } from "@/hooks/useTableList";
import { formatCurrency } from "@/lib/utils";
import { getDashboardMetrics } from "@/services/dashboard";

// "positive" says whether the change is good news, not which way it went.
const metrics = [
  { label: "Gross sales", value: "₹ 18.4L", delta: "+12.4%", positive: true },
  { label: "Net profit", value: "₹ 6.9L", delta: "+8.1%", positive: true },
  { label: "Purchase value", value: "₹ 11.2L", hint: "-2.3%" },
  { label: "Return rate", value: "1.8%", hint: "+0.4%", hintTone: "destructive" },
];

const operations = [
  { label: "Outstanding invoices", value: "24" },
  { label: "Inventory turnover", value: "3.7x" },
  { label: "Pending approvals", value: "11" },
];

const getAverage = ({ orders, revenue }) => (orders ? Math.round(revenue / orders) : 0);

const columns = [
  { id: "month", name: "Month", sortable: false },
  { id: "orders", name: "Orders", align: "right" },
  { id: "average", name: "Average order", align: "right", value: getAverage },
  { id: "revenue", name: "Revenue", align: "right" },
];

export default function ReportsPage() {
  const { revenueTrend, categorySales, totalRevenue, totalOrders } = getDashboardMetrics();
  const list = useTableList({ rows: revenueTrend, columns });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Reports"
        subtitle="Business performance snapshot across transactions and inventory."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline">Sample data</Badge>
            <ListActions list={list} exportName="sales-by-month" />
          </div>
        }
      />

      <KpiStrip lead items={metrics} />

      <div className="grid gap-4 xl:grid-cols-3">
        <SalesTrendCard data={revenueTrend} className="min-w-0 xl:col-span-2" />
        <CategorySalesCard data={categorySales} />
      </div>

      <KpiStrip items={operations} />

      <Card className="overflow-hidden">
        <CardHeader><CardTitle>Sales by month</CardTitle></CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Orders</TableHead>
              <TableHead className="text-right">Average order</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {revenueTrend.map(({ month, orders, revenue }) => (
              <TableRow key={month}>
                <TableCell className="font-medium">{month}</TableCell>
                <TableCell className="text-right tabular-nums">{orders}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(getAverage({ orders, revenue }))}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{formatCurrency(revenue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right tabular-nums">{totalOrders}</TableCell>
              <TableCell className="text-right tabular-nums">{formatCurrency(totalOrders ? totalRevenue / totalOrders : 0)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatCurrency(totalRevenue)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Card>
    </div>
  );
}
