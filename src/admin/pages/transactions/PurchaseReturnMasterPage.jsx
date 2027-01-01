import React, { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Eye, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { useServerTableList } from "@/hooks/useServerTableList";
import { useSuppliers } from "@/hooks/useSuppliers";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deletePurchaseReturn, getApiError, getPurchaseReturns } from "@/services/purchases";
import { purchasePaymentMethods } from "@/utils/constant";

const columns = [
  {
    id: "purchaseReturnNo",
    name: "Return no.",
    cellClassName: "whitespace-nowrap",
    render: (row) => (
      <Link className="font-medium text-primary hover:underline" to={`/transactions/purchase-return-master/${row.purchaseReturnMasterId}`}>{row.purchaseReturnNo}</Link>
    ),
  },
  {
    id: "invoiceNo",
    name: "Purchase",
    render: (row) => (
      <Link className="text-primary hover:underline" to={`/transactions/purchase-master/${row.purchaseMasterId}`}>{row.invoiceNo}</Link>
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
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const list = useServerTableList({
    fetchPage: getPurchaseReturns,
    columns,
    localSearch: true,
    filters: [
      { id: "supplierId", label: "Supplier", server: true, options: suppliers },
      { id: "refundMethod", label: "Refund method", server: true, options: purchasePaymentMethods },
    ],
  });

  async function confirmDelete() {
    if (!selected) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deletePurchaseReturn(selected.purchaseReturnMasterId);
      toast.success("Purchase return deleted.");
      setSelected(null);
      list.reload();
    } catch (requestError) {
      setDeleteError(getApiError(requestError));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Purchase Returns"
        subtitle="Record returns against original purchases."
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
          view: `/transactions/purchase-return-master/${row.purchaseReturnMasterId}`,
          menu: [
            { label: "View details", icon: Eye, to: `/transactions/purchase-return-master/${row.purchaseReturnMasterId}` },
            { label: "View purchase", icon: ReceiptText, to: `/transactions/purchase-master/${row.purchaseMasterId}` },
            { label: "Edit", icon: Pencil, to: `/transactions/purchase-return-master/${row.purchaseReturnMasterId}/edit` },
            {
              label: "Delete return",
              icon: Trash2,
              danger: true,
              onSelect: () => {
                setDeleteError("");
                setSelected(row);
              },
            },
          ],
        })}
      />
      <DeleteDialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && !deleting && setSelected(null)}
        onConfirm={confirmDelete}
        itemName="purchase return"
        description="This deletes the return, and its items can be returned again. If a refund is recorded, edit the return and set the refund to 0 first."
        confirmDisabled={deleting}
        error={deleteError}
      />
      <Outlet />
    </div>
  );
}
