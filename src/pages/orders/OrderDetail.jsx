import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, { DetailItems, DetailList, DetailSection } from "@/components/common/DetailPanel";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { orders, statusStyles } from "@/data/mockData";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const stages = ["Pending", "Processing", "Shipped", "Delivered"];
const statuses = [...stages, "Cancelled"];

function Progress({ status }) {
  if (status === "Cancelled") {
    return (
      <p className="flex items-center gap-2 text-sm text-destructive">
        <X className="h-4 w-4" /> This order was cancelled.
      </p>
    );
  }

  const current = stages.indexOf(status);
  return (
    <ol className="grid grid-cols-4">
      {stages.map((stage, index) => {
        const reached = index <= current;
        return (
          <li
            key={stage}
            aria-current={index === current ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn("absolute right-1/2 top-3.5 h-0.5 w-full", reached ? "bg-gold" : "bg-border")}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold",
                reached ? "border-gold bg-gold text-ink" : "border-border bg-card text-muted-foreground",
              )}
            >
              {index < current || status === "Delivered" ? <Check className="h-4 w-4" /> : index + 1}
            </span>
            <span className={cn("text-xs", reached ? "font-medium" : "text-muted-foreground")}>{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderPanel({ order }) {
  const [status, setStatus] = useState(order.status);
  const units = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <DetailPanel
      title={order.id}
      subtitle={`${order.customer}, ${formatDate(order.date)}`}
      badges={
        <>
          <Badge variant={statusStyles[status]}>{status}</Badge>
          <Badge variant={statusStyles[order.payment]}>{order.payment}</Badge>
        </>
      }
      actions={
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Order status</span>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Order status" className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statuses.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      }
    >
      <Progress status={status} />

      <DetailSection title="Items">
        <DetailItems
          items={order.items.map((item) => ({
            id: item.name,
            name: item.name,
            quantity: item.qty,
            price: formatCurrency(item.price),
            amount: formatCurrency(item.price * item.qty),
          }))}
        />
        <div className="mt-3 flex items-center justify-between gap-4 rounded-lg bg-ink p-4 text-white">
          <div>
            <p className="font-medium">Order total</p>
            <p className="text-xs text-white/80">
              {units} {units === 1 ? "unit" : "units"}, payment {order.payment.toLowerCase()}
            </p>
          </div>
          <p className="text-2xl font-semibold tabular-nums text-gold">{formatCurrency(order.total)}</p>
        </div>
      </DetailSection>

      <DetailSection title="Customer and delivery">
        <DetailList
          single
          rows={[
            ["Customer", <Link to={`/customers/${order.customerId}`} className="text-primary hover:underline">{order.customer}</Link>],
            ["Shipping address", order.shippingAddress],
          ]}
        />
      </DetailSection>
    </DetailPanel>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const order = orders.find((item) => item.id === id);
  if (!order) return <DetailPanel error="This order doesn't exist." />;
  return <OrderPanel key={id} order={order} />;
}
