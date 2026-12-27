import React from "react";
import { Link, Outlet } from "react-router-dom";
import DataTable from "@/components/common/DataTable";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { customers } from "@/data/mockData";
import { useTableList } from "@/hooks/useTableList";
import { formatCurrency, getInitials } from "@/lib/utils";
import { tierVariants } from "@/utils/constant";

const columns = [
  {
    id: "name",
    name: "Name",
    render: (customer) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <Link to={`/customers/${customer.id}`} className="font-medium text-primary hover:underline">{customer.name}</Link>
          <p className="text-xs font-normal text-muted-foreground">{customer.email}</p>
        </div>
      </div>
    ),
  },
  { id: "email", name: "Email", exportOnly: true },
  { id: "phone", name: "Phone", cellClassName: "whitespace-nowrap" },
  { id: "location", name: "City" },
  { id: "orders", name: "Orders", align: "right" },
  {
    id: "totalSpent",
    name: "Lifetime value",
    align: "right",
    render: (customer) => <span className="font-medium">{formatCurrency(customer.totalSpent)}</span>,
  },
  { id: "tier", name: "Tier", render: (customer) => <Badge variant={tierVariants[customer.tier]}>{customer.tier}</Badge> },
];

const filters = [
  { id: "city", label: "City", value: (customer) => customer.location },
  { id: "tier", label: "Tier", value: (customer) => customer.tier, options: Object.keys(tierVariants) },
];

export default function Customers() {
  const list = useTableList({ rows: customers, columns, filters });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Customers"
        subtitle="Contact details, order history and lifetime value."
        action={<ListActions list={list} exportName="customers" />}
      />
      <DataTable
        list={list}
        searchPlaceholder="Search customers"
        actions={(customer) => ({ view: `/customers/${customer.id}` })}
      />
      <Outlet />
    </div>
  );
}
