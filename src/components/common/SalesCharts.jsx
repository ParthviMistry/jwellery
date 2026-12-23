import React, { useState } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";

const trendMetrics = {
  revenue: {
    label: "Revenue",
    format: formatCurrency,
    tick: (value) => (value === 0 ? "₹0" : `₹${value / 100000} L`),
  },
  orders: {
    label: "Orders",
    format: (value) => value.toLocaleString("en-IN"),
    tick: (value) => value,
  },
};

function NoSales() {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-md bg-muted text-sm text-muted-foreground">
      No sales data to show yet
    </div>
  );
}

function ChartTooltip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-popover-foreground shadow-overlay">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{format(payload[0].value)}</p>
    </div>
  );
}

export function SalesTrendCard({ data, className }) {
  const [metricKey, setMetricKey] = useState("revenue");
  const metric = trendMetrics[metricKey];
  const average = data.length
    ? Math.round(data.reduce((sum, month) => sum + month[metricKey], 0) / data.length)
    : 0;

  return (
    <Card className={className}>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Sales trend</CardTitle>
          <CardDescription className="flex items-center gap-2 text-[13px]">
            <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-gold" />
            Monthly average {metric.format(average)}
          </CardDescription>
        </div>
        <div role="group" aria-label="Chart measure" className="flex rounded-md bg-foreground/5 p-0.5">
          {Object.entries(trendMetrics).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={metricKey === key}
              onClick={() => setMetricKey(key)}
              className={cn(
                "rounded px-3 py-1 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                metricKey === key ? "bg-card text-foreground shadow-facet" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <NoSales />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
                tickFormatter={metric.tick}
                width={48}
              />
              <Tooltip
                content={<ChartTooltip format={metric.format} />}
                cursor={{ fill: "hsl(var(--foreground))", fillOpacity: 0.05 }}
              />
              <Bar dataKey={metricKey} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={44} animationDuration={500} />
              <ReferenceLine y={average} stroke="hsl(var(--gold))" strokeWidth={2} strokeDasharray="6 4" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function CategorySalesCard({ data, className }) {
  const highest = Math.max(...data.map((item) => item.value), 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Sales by category</CardTitle>
        <CardDescription className="text-[13px]">Share of units sold, last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <NoSales />
        ) : (
          <ul className="space-y-1">
            {data.map((item) => (
              <li key={item.name} className="grid h-10 grid-cols-[84px_1fr_40px] items-center gap-3 text-[13px]">
                <span className="truncate">{item.name}</span>
                <span
                  aria-hidden="true"
                  className="h-3.5 min-w-0.5 rounded-r bg-primary"
                  style={{ width: `${(item.value / highest) * 100}%` }}
                />
                <span className="text-right font-semibold tabular-nums">{item.value}%</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
