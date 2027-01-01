import React from "react";
import { Pencil, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, {
  DetailItems,
  DetailList,
  DetailSection,
} from "@/components/common/DetailPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRecord } from "@/hooks/useRecord";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPurchase } from "@/services/purchases";
import {
  getPaymentStatus,
  getPurchaseDue,
  paymentVariants,
} from "@/utils/constant";
import { getBillDay, toMoney } from "@/utils/purchase";

function PurchaseBody({ purchase }) {
  const due = getPurchaseDue(purchase);
  const paidShare =
    purchase.totalAmount > 0
      ? Math.min(100, (purchase.paidAmount / purchase.totalAmount) * 100)
      : 0;

  return (
    <>
      <DetailSection title="Items">
        {purchase.details.length === 0 && (
          <p className="text-sm text-muted-foreground">No items added yet.</p>
        )}
        <DetailItems
          items={purchase.details.map((line) => ({
            id: line.purchaseDetailId,
            name: line.productName,
            note: line.productSku,
            quantity: line.quantity,
            price: formatCurrency(line.unitPrice),
            amount: formatCurrency(line.totalAmount),
            extra: `Discount ${formatCurrency(line.discountAmount)} (${toMoney(line.discountPercentage)}%), tax ${formatCurrency(line.taxAmount)}${line.remarks ? `. ${line.remarks}` : ""}`,
          }))}
        />
      </DetailSection>

      <DetailSection title="Bill">
        <div
          aria-hidden="true"
          className="mb-3 h-2 overflow-hidden rounded-full bg-foreground/10"
        >
          <div
            className="h-full bg-success"
            style={{ width: `${paidShare}%` }}
          />
        </div>
        <DetailList
          single
          rows={[
            ["Subtotal", formatCurrency(purchase.subTotal)],
            ["Discount", formatCurrency(-purchase.discountAmount)],
            ["Tax", formatCurrency(purchase.taxAmount)],
            ["Round-off", formatCurrency(purchase.roundOff)],
            ["Total", formatCurrency(purchase.totalAmount), true],
            ["Paid", formatCurrency(purchase.paidAmount)],
            ["Balance due", formatCurrency(due)],
          ]}
        />
      </DetailSection>

      <DetailSection title="Supplier bill, payment and notes">
        <DetailList
          single
          rows={[
            ["Bill number", purchase.billNo],
            ["Bill date", formatDate(getBillDay(purchase))],
            ["Payment method", purchase.paymentMethod],
            ["Reference", purchase.paymentDescription],
            ["Remarks", purchase.remarks],
          ]}
        />
      </DetailSection>
    </>
  );
}

export default function PurchaseDetail() {
  const { id } = useParams();
  const { record: purchase, error, retry } = useRecord(getPurchase, id);

  return (
    <DetailPanel
      title={purchase && (purchase.invoiceNo || `Purchase ${id}`)}
      subtitle={
        purchase &&
        `${purchase.supplierName}, ${formatDate(purchase.purchaseDate)}`
      }
      badges={
        purchase && (
          <Badge variant={paymentVariants[getPaymentStatus(purchase)]}>
            {getPaymentStatus(purchase)}
          </Badge>
        )
      }
      loading={!purchase}
      error={error}
      onRetry={retry}
      actions={
        <>
          {purchase?.details.length > 0 && (
            <Button asChild>
              <Link
                to={`/transactions/purchase-return-master/new?purchaseId=${id}`}
              >
                <Undo2 /> Create return
              </Link>
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link to={`/transactions/purchase-master/${id}/edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
        </>
      }
    >
      {purchase && <PurchaseBody purchase={purchase} />}
    </DetailPanel>
  );
}
