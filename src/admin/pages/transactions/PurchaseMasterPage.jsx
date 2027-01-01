import React, { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Eye, Pencil, Trash2, Undo2 } from "lucide-react";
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
import {
  deletePurchase,
  fetchAllPages,
  getApiError,
  getPurchases,
} from "@/services/purchases";
import {
  getPaymentStatus,
  getPurchaseDue,
  paymentVariants,
  purchasePaymentMethods,
} from "@/utils/constant";
import { getBillDay } from "@/utils/purchase";

const money = (id, name, options) => ({
  id,
  name,
  align: "right",
  render: (purchase) => formatCurrency(purchase[id]),
  ...options,
});

const getPurchaseName = (purchase) =>
  purchase.invoiceNo || `Purchase ${purchase.purchaseMasterId}`;

const columns = [
  {
    id: "invoiceNo",
    name: "Invoice no.",
    cellClassName: "whitespace-nowrap",
    render: (purchase) => (
      <Link
        className="font-medium text-primary hover:underline"
        to={`/transactions/purchase-master/${purchase.purchaseMasterId}`}
      >
        {getPurchaseName(purchase)}
      </Link>
    ),
  },
  { id: "supplierName", name: "Supplier" },
  { id: "billNo", name: "Bill no." },
  {
    id: "billDate",
    name: "Bill date",
    cellClassName: "whitespace-nowrap",
    render: (purchase) => formatDate(getBillDay(purchase)),
  },
  {
    id: "purchaseDate",
    name: "Purchase date",
    cellClassName: "whitespace-nowrap",
    render: (purchase) => formatDate(purchase.purchaseDate),
  },
  money("subTotal", "Subtotal", { exportOnly: true }),
  money("discountAmount", "Discount", { exportOnly: true }),
  money("taxAmount", "Tax", { exportOnly: true }),
  money("roundOff", "Round-off", { exportOnly: true }),
  money("totalAmount", "Total amount", {
    render: (purchase) => (
      <span className="font-medium">
        {formatCurrency(purchase.totalAmount)}
      </span>
    ),
  }),
  money("paidAmount", "Paid amount"),
  {
    id: "payment",
    name: "Payment",
    value: getPaymentStatus,
    render: (purchase) => (
      <Badge variant={paymentVariants[getPaymentStatus(purchase)]}>
        {getPaymentStatus(purchase)}
      </Badge>
    ),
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
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const sum = (getAmount) =>
    purchases
      ? formatCurrency(
          purchases.reduce((total, purchase) => total + getAmount(purchase), 0),
        )
      : "—";
  return [
    {
      label: "Purchased this year",
      value: sum((purchase) => purchase.totalAmount),
    },
    { label: "Paid", value: sum((purchase) => purchase.paidAmount) },
    { label: "Outstanding", value: sum(getPurchaseDue) },
    {
      label: "Purchases to pay",
      value: purchases
        ? purchases.filter((purchase) => getPurchaseDue(purchase) > 0).length
        : "—",
    },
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
    localSearch: true,
    filters: [
      { id: "supplierId", label: "Supplier", server: true, options: suppliers },
      {
        id: "paymentMethod",
        label: "Method",
        server: true,
        options: purchasePaymentMethods,
      },
      {
        id: "payment",
        label: "Payment",
        value: getPaymentStatus,
        options: Object.keys(paymentVariants),
      },
    ],
  });

  async function confirmDelete() {
    if (!selected) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deletePurchase(selected.purchaseMasterId);
      toast.success("Purchase deleted.");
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
        subtitle="Record supplier bills, their items and payments."
        action={
          <ListActions
            list={list}
            exportName="purchases"
            addLabel="New purchase"
            addTo="/transactions/purchase-master/new"
          />
        }
      />
      <KpiStrip items={summary} />
      <DataTable
        list={list}
        searchPlaceholder="Search invoice, supplier, bill"
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={{
          title: "No purchases yet",
          description: "Create a purchase from a supplier bill.",
        }}
        actions={(purchase) => ({
          name: getPurchaseName(purchase),
          view: `/transactions/purchase-master/${purchase.purchaseMasterId}`,
          menu: [
            {
              label: "View details",
              icon: Eye,
              to: `/transactions/purchase-master/${purchase.purchaseMasterId}`,
            },
            {
              label: "Edit",
              icon: Pencil,
              to: `/transactions/purchase-master/${purchase.purchaseMasterId}/edit`,
            },
            {
              label: "Create return",
              icon: Undo2,
              to: `/transactions/purchase-return-master/new?purchaseId=${purchase.purchaseMasterId}`,
            },
            {
              label: "Delete purchase",
              icon: Trash2,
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
        description="This deletes the purchase and all its items. A purchase with a return can't be deleted."
        confirmDisabled={deleting}
        error={deleteError}
      />
      <Outlet />
    </div>
  );
}
