import React from "react";
import { Pencil, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, { DetailItems, DetailList, DetailSection } from "@/components/common/DetailPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRecord } from "@/hooks/useRecord";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPurchase, getPurchaseReturns } from "@/services/purchases";
import { getPaymentStatus, paymentVariants } from "@/utils/constant";

async function loadPurchase(id) {
  const purchase = await getPurchase(id);
  const related = await getPurchaseReturns({ search: purchase.purchaseNo, pageNumber: 1, pageSize: 100 });
  return { purchase, returns: related.items || [] };
}

function PurchaseBody({ purchase, returns }) {
  const due = Math.max(0, purchase.totalAmount - purchase.paidAmount);
  const paidShare = purchase.totalAmount > 0 ? Math.min(100, (purchase.paidAmount / purchase.totalAmount) * 100) : 0;

  return (
    <>
      <DetailSection title="Items">
        <DetailItems
          items={purchase.details.map((line) => ({
            id: line.id,
            name: line.productName,
            note: line.productSku,
            quantity: line.quantity,
            price: formatCurrency(line.unitPrice),
            amount: formatCurrency(line.totalAmount),
            extra: `Discount ${formatCurrency(line.discountAmount)} (${line.discountPercentage}%), tax ${formatCurrency(line.taxAmount)}. ${line.remainingReturnableQuantity} can be returned.`,
          }))}
        />
      </DetailSection>

      <DetailSection title="Bill">
        <div aria-hidden="true" className="mb-3 h-2 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full bg-success" style={{ width: `${paidShare}%` }} />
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

      <DetailSection title="Payment and notes">
        <DetailList
          single
          rows={[
            ["Supplier invoice", purchase.invoiceNo],
            ["Payment method", purchase.paymentMethod],
            ["Reference", purchase.paymentDescription],
            ["Remarks", purchase.remarks],
          ]}
        />
      </DetailSection>

      <DetailSection title="Purchase returns">
        {returns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No returns recorded.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border text-[13px]">
            {returns.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                <span>
                  <Link className="font-medium text-primary hover:underline" to={`/transactions/purchase-return-master/${item.id}`}>
                    {item.purchaseReturnNo}
                  </Link>
                  <span className="block text-xs text-muted-foreground">{formatDate(item.returnDate)}</span>
                </span>
                <span className="font-semibold tabular-nums">{formatCurrency(item.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </DetailSection>
    </>
  );
}

export default function PurchaseDetail() {
  const { id } = useParams();
  const { record, error, retry } = useRecord(loadPurchase, id);
  const purchase = record?.purchase;
  const canEdit = record?.returns.length === 0;
  const canReturn = purchase?.details.some((line) => line.remainingReturnableQuantity > 0);

  return (
    <DetailPanel
      title={purchase?.purchaseNo}
      subtitle={purchase && `${purchase.supplierName}, ${formatDate(purchase.purchaseDate)}`}
      badges={purchase && <Badge variant={paymentVariants[getPaymentStatus(purchase)]}>{getPaymentStatus(purchase)}</Badge>}
      loading={!record}
      error={error}
      onRetry={retry}
      actions={(canEdit || canReturn) && (
        <>
          {canReturn && (
            <Button asChild><Link to={`/transactions/purchase-return-master/new?purchaseId=${id}`}><Undo2 /> Create return</Link></Button>
          )}
          {canEdit && (
            <Button variant="outline" asChild><Link to={`/transactions/purchase-master/${id}/edit`}><Pencil /> Edit</Link></Button>
          )}
        </>
      )}
    >
      {record && <PurchaseBody {...record} />}
    </DetailPanel>
  );
}
