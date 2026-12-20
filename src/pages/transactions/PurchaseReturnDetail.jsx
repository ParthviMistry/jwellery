import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import { getApiError, getPurchaseReturn } from "@/services/purchases";

export default function PurchaseReturnDetail() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { getPurchaseReturn(id).then(setRecord).catch((requestError) => setError(getApiError(requestError))); }, [id]);
  if (error) return <p role="alert" className="p-4 text-sm text-destructive">{error}</p>;
  if (!record) return <p className="p-4 text-sm text-muted-foreground">Loading purchase return…</p>;
  return <div className="space-y-4">
    <Button variant="ghost" asChild><Link to="/transactions/purchase-return-master"><ArrowLeft className="mr-2 h-4 w-4" />Back to returns</Link></Button>
    <PageHeader title={record.purchaseReturnNo} subtitle={`Supplier: ${record.supplierName} · ${new Date(record.returnDate).toLocaleDateString()}`} />
    <p className="text-sm">Original purchase: <Link className="underline" to={`/transactions/purchase-master/${record.purchaseMasterId}`}>{record.purchaseNo}</Link></p>
    <Card><CardHeader><CardTitle>Returned items</CardTitle></CardHeader><CardContent className="p-0">
      <Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Purchased qty</TableHead><TableHead>Returned qty</TableHead><TableHead>Price</TableHead><TableHead>Subtotal</TableHead><TableHead>Discount</TableHead><TableHead>Tax</TableHead><TableHead>Total</TableHead></TableRow></TableHeader><TableBody>
        {record.details.map((line) => <TableRow key={line.id}><TableCell>{line.productName}</TableCell><TableCell>{line.originalQuantity}</TableCell><TableCell>{line.quantity}</TableCell><TableCell>{formatCurrency(line.unitPrice)}</TableCell><TableCell>{formatCurrency(line.subTotal)}</TableCell><TableCell>{formatCurrency(line.discountAmount)}</TableCell><TableCell>{formatCurrency(line.taxAmount)}</TableCell><TableCell>{formatCurrency(line.totalAmount)}</TableCell></TableRow>)}
      </TableBody></Table>
    </CardContent></Card>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>Refund and reason</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><p><b>Refunded:</b> {formatCurrency(record.refundedAmount)}</p><p><b>Method:</b> {record.refundMethod || "—"}</p><p><b>Refund reference:</b> {record.refundDescription || "—"}</p><p><b>Reason:</b> {record.reason || "—"}</p><p><b>Remarks:</b> {record.remarks || "—"}</p></CardContent></Card>
      <Card><CardHeader><CardTitle>Return summary</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><Summary label="Subtotal" value={record.subTotal} /><Summary label="Discount" value={-record.discountAmount} /><Summary label="Tax" value={record.taxAmount} /><Summary label="Round-off" value={record.roundOff} /><Summary label="Return total" value={record.totalAmount} strong /></CardContent></Card>
    </div>
  </div>;
}

function Summary({ label, value, strong = false }) {
  return <div className={`flex justify-between border-t border-border pt-2 ${strong ? "font-semibold" : ""}`}><span>{label}</span><span>{formatCurrency(value)}</span></div>;
}
