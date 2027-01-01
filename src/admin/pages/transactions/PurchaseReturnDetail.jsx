import React from "react";
import { Pencil, ReceiptText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, { DetailItems, DetailList, DetailSection } from "@/components/common/DetailPanel";
import { Button } from "@/components/ui/button";
import { useRecord } from "@/hooks/useRecord";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPurchaseReturn } from "@/services/purchases";

function ReturnBody({ record }) {
  return (
    <>
      <DetailSection title="Returned items">
        <DetailItems
          items={record.details.map((line) => ({
            id: line.purchaseReturnDetailId,
            name: line.productName,
            note: `${line.quantity} of ${line.purchasedQuantity} returned`,
            quantity: line.quantity,
            price: formatCurrency(line.unitPrice),
            amount: formatCurrency(line.totalAmount),
            extra: `Discount ${formatCurrency(line.discountAmount)}, tax ${formatCurrency(line.taxAmount)}`,
          }))}
        />
      </DetailSection>
      <DetailSection title="Return summary">
        <DetailList
          single
          rows={[
            ["Subtotal", formatCurrency(record.subTotal)],
            ["Discount", formatCurrency(-record.discountAmount)],
            ["Tax", formatCurrency(record.taxAmount)],
            ["Round-off", formatCurrency(record.roundOff)],
            ["Return total", formatCurrency(record.totalAmount), true],
          ]}
        />
      </DetailSection>
      <DetailSection title="Refund and reason">
        <DetailList
          single
          rows={[
            ["Refunded", formatCurrency(record.refundedAmount)],
            ["Method", record.refundMethod],
            ["Refund reference", record.refundDescription],
            ["Reason", record.reason],
            ["Remarks", record.remarks],
          ]}
        />
      </DetailSection>
    </>
  );
}

export default function PurchaseReturnDetail() {
  const { id } = useParams();
  const { record, error, retry } = useRecord(getPurchaseReturn, id);

  return (
    <DetailPanel
      title={record?.purchaseReturnNo}
      subtitle={record && `${record.supplierName}, ${formatDate(record.returnDate)}`}
      loading={!record}
      error={error}
      onRetry={retry}
      actions={record && (
        <>
          <Button variant="outline" asChild>
            <Link to={`/transactions/purchase-return-master/${id}/edit`}><Pencil /> Edit</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/transactions/purchase-master/${record.purchaseMasterId}`}><ReceiptText /> View purchase {record.invoiceNo}</Link>
          </Button>
        </>
      )}
    >
      {record && <ReturnBody record={record} />}
    </DetailPanel>
  );
}
