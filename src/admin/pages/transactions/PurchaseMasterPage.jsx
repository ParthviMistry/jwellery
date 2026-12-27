import React, { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Ban, Eye, Pencil, Undo2 } from "lucide-react";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import KpiStrip from "@/components/common/KpiStrip";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { useServerTableList } from "@/hooks/useServerTableList";
import { useSuppliers } from "@/hooks/useSuppliers";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deletePurchase, fetchAllPages, getApiError, getPurchases } from "@/services/purchases";
import { getPaymentStatus, paymentVariants } from "@/utils/constant";

const money = (id, name, options) => ({
  id,
  name,
  align: "right",
  render: (purchase) => formatCurrency(purchase[id]),
  ...options,
});

const columns = [
  {
    id: "purchaseNo",
    name: "Purchase no.",
    cellClassName: "whitespace-nowrap",
    render: (purchase) => (
      <Link className="font-medium text-primary hover:underline" to={`/transactions/purchase-master/${purchase.id}`}>{purchase.purchaseNo}</Link>
    ),
  },
  { id: "supplierName", name: "Supplier" },
  { id: "invoiceNo", name: "Invoice no." },
  { id: "purchaseDate", name: "Purchase date", cellClassName: "whitespace-nowrap", render: (purchase) => formatDate(purchase.purchaseDate) },
  money("subTotal", "Subtotal", { exportOnly: true }),
  money("discountAmount", "Discount", { exportOnly: true }),
  money("taxAmount", "Tax", { exportOnly: true }),
  money("roundOff", "Round-off", { exportOnly: true }),
  money("totalAmount", "Total amount", { render: (purchase) => <span className="font-medium">{formatCurrency(purchase.totalAmount)}</span> }),
  money("paidAmount", "Paid amount"),
  {
    id: "payment",
    name: "Payment",
    value: getPaymentStatus,
    render: (purchase) => <Badge variant={paymentVariants[getPaymentStatus(purchase)]}>{getPaymentStatus(purchase)}</Badge>,
  },
  { id: "paymentMethod", name: "Method" },
];

// Indian financial year: 1 April to 31 March.
function getFinancialYearStart() {
  const today = new Date();
  return `${today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1}-04-01`;
}

function useYearSummary(refreshKey) {
  const [purchases, setPurchases] = useState(null);
  useEffect(() => {
    let active = true;
    fetchAllPages(getPurchases, { from: getFinancialYearStart() })
      .then((rows) => active && setPurchases(rows))
      .catch(() => active && setPurchases(null));
    return () => { active = false; };
  }, [refreshKey]);

  const sum = (getAmount) => (purchases ? formatCurrency(purchases.reduce((total, purchase) => total + getAmount(purchase), 0)) : "—");
  const getDue = (purchase) => Math.max(0, purchase.totalAmount - purchase.paidAmount);
  return [
    { label: "Purchased this year", value: sum((purchase) => purchase.totalAmount) },
    { label: "Paid", value: sum((purchase) => purchase.paidAmount) },
    { label: "Outstanding", value: sum(getDue) },
    { label: "Purchases to pay", value: purchases ? purchases.filter((purchase) => getDue(purchase) > 0).length : "—" },
  ];
}

export default function PurchaseMasterPage() {
  const suppliers = useSuppliers();
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [changes, setChanges] = useState(0);
  const summary = useYearSummary(changes);

  const list = useServerTableList({
    fetchPage: getPurchases,
    columns,
    filters: [
      { id: "supplierId", label: "Supplier", server: true, options: suppliers },
      { id: "payment", label: "Payment", value: getPaymentStatus, options: Object.keys(paymentVariants) },
    ],
  });

  async function confirmDelete() {
    if (!selected) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deletePurchase(selected.id);
      toast.success("Purchase cancelled and stock reversed.");
      setSelected(null);
      setChanges((count) => count + 1);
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
        title="Purchase Management"
        subtitle="Record supplier purchases and stock receipts."
        action={<ListActions list={list} exportName="purchases" addLabel="New purchase" addTo="/transactions/purchase-master/new" />}
      />
      <KpiStrip items={summary} />
      <DataTable
        list={list}
        searchPlaceholder="Search purchase, supplier, invoice"
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={{ title: "No purchases yet", description: "Record a supplier purchase to add stock." }}
        actions={(purchase) => ({
          name: purchase.purchaseNo,
          view: `/transactions/purchase-master/${purchase.id}`,
          menu: [
            { label: "View details", icon: Eye, to: `/transactions/purchase-master/${purchase.id}` },
            { label: "Edit", icon: Pencil, to: `/transactions/purchase-master/${purchase.id}/edit` },
            { label: "Return items", icon: Undo2, to: `/transactions/purchase-return-master/new?purchaseId=${purchase.id}` },
            {
              label: "Cancel purchase",
              icon: Ban,
              danger: true,
              onSelect: () => {
                setDeleteError("");
                setSelected(purchase);
              },
            },
          ],
        })}
      />
      <DeleteDialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && !deleting && setSelected(null)}
        onConfirm={confirmDelete}
        itemName="purchase"
        description="This cancels the purchase and reverses its stock receipt. Purchases with returns or insufficient stock cannot be cancelled."
        confirmDisabled={deleting}
        error={deleteError}
      />
      <Outlet />
    </div>
  );
}
