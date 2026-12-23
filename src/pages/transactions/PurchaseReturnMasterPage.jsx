import React from "react";
import { Link, Outlet } from "react-router-dom";
import { Eye, ReceiptText } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { useServerTableList } from "@/hooks/useServerTableList";
import { useSuppliers } from "@/hooks/useSuppliers";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPurchaseReturns } from "@/services/purchases";

const columns = [
  {
    id: "purchaseReturnNo",
    name: "Return no.",
    cellClassName: "whitespace-nowrap",
    render: (row) => (
      <Link className="font-medium text-primary hover:underline" to={`/transactions/purchase-return-master/${row.id}`}>{row.purchaseReturnNo}</Link>
    ),
  },
  {
    id: "purchaseNo",
    name: "Purchase",
    render: (row) => (
      <Link className="text-primary hover:underline" to={`/transactions/purchase-master/${row.purchaseMasterId}`}>{row.purchaseNo}</Link>
    ),
  },
  { id: "supplierName", name: "Supplier" },
  { id: "returnDate", name: "Date", cellClassName: "whitespace-nowrap", render: (row) => formatDate(row.returnDate) },
  {
    id: "totalAmount",
    name: "Total return",
    align: "right",
    render: (row) => <span className="font-medium">{formatCurrency(row.totalAmount)}</span>,
  },
  { id: "refundedAmount", name: "Refunded amount", align: "right", render: (row) => formatCurrency(row.refundedAmount) },
  { id: "refundMethod", name: "Refund method" },
];

export default function PurchaseReturnMasterPage() {
  const suppliers = useSuppliers();
  const list = useServerTableList({
    fetchPage: getPurchaseReturns,
    columns,
    filters: [{ id: "supplierId", label: "Supplier", server: true, options: suppliers }],
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Purchase Returns"
        subtitle="Record returns against original purchases. Each return reduces stock."
        action={<ListActions list={list} exportName="purchase-returns" addLabel="New return" addTo="/transactions/purchase-return-master/new" />}
      />
      <DataTable
        list={list}
        searchPlaceholder="Search return, purchase, supplier"
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={{ title: "No purchase returns yet" }}
        actions={(row) => ({
          name: row.purchaseReturnNo,
          view: `/transactions/purchase-return-master/${row.id}`,
          menu: [
            { label: "View details", icon: Eye, to: `/transactions/purchase-return-master/${row.id}` },
            { label: "View purchase", icon: ReceiptText, to: `/transactions/purchase-master/${row.purchaseMasterId}` },
          ],
        })}
      />
      <Outlet />
    </div>
  );
}
