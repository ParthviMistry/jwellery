import React from "react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, { DetailList, DetailSection } from "@/components/common/DetailPanel";
import { Badge } from "@/components/ui/badge";
import { customers, orders, statusStyles } from "@/data/mockData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { tierVariants } from "@/utils/constant";

export default function CustomerDetail() {
  const { id } = useParams();
  const customer = customers.find((item) => item.id === id);
  if (!customer) return <DetailPanel error="This customer doesn't exist." />;

  const customerOrders = orders.filter((order) => order.customerId === id);

  return (
    <DetailPanel
      title={customer.name}
      subtitle={`Customer since ${formatDate(customer.joined)}`}
      badges={<Badge variant={tierVariants[customer.tier]}>{customer.tier}</Badge>}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-ink p-4 text-white">
          <p className="text-[13px] text-white/80">Total spent</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-gold">{formatCurrency(customer.totalSpent)}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-[13px] text-muted-foreground">Lifetime orders</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{customer.orders}</p>
        </div>
      </div>

      <DetailSection title="Contact">
        <DetailList
          single
          rows={[
            ["Email", <a href={`mailto:${customer.email}`} className="text-primary hover:underline">{customer.email}</a>],
            ["Phone", <a href={`tel:${customer.phone.replace(/\s/g, "")}`} className="text-primary hover:underline">{customer.phone}</a>],
            ["City", customer.location],
          ]}
        />
      </DetailSection>

      <DetailSection title="Recent orders">
        {customerOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {customerOrders.map((order) => (
              <li key={order.id} className="flex items-center gap-3 py-2.5 text-[13px]">
                <div className="min-w-0 flex-1">
                  <Link to={`/orders/${order.id}`} className="font-medium text-primary hover:underline">{order.id}</Link>
                  <p className="text-xs text-muted-foreground">{formatDate(order.date)}</p>
                </div>
                <Badge variant={statusStyles[order.status]}>{order.status}</Badge>
                <span className="w-24 text-right font-semibold tabular-nums">{formatCurrency(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </DetailSection>
    </DetailPanel>
  );
}
