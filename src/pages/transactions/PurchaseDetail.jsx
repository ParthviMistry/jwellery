import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import { getApiError, getPurchase, getPurchaseReturns } from "@/services/purchases";

export default function PurchaseDetail() {
  const { id } = useParams();
  const [purchase, setPurchase] = useState(null);
  const [returns, setReturns] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getPurchase(id)
      .then(async (record) => {
        setPurchase(record);
        const related = await getPurchaseReturns({ search: record.purchaseNo, pageNumber: 1, pageSize: 100 });
        setReturns(related.items || []);
      })
      .catch((requestError) => setError(getApiError(requestError)));
  }, [id]);

  if (error) return <p role="alert" className="p-4 text-sm text-destructive">{error}</p>;
  if (!purchase) return <p className="p-4 text-sm text-muted-foreground">Loading purchase…</p>;

  return <div className="space-y-4">
    <Button variant="ghost" asChild><Link to="/transactions/purchase-master"><ArrowLeft className="mr-2 h-4 w-4" />Back to purchases</Link></Button>
    <PageHeader title={purchase.purchaseNo} subtitle={`Supplier: ${purchase.supplierName} · ${new Date(purchase.purchaseDate).toLocaleDateString()}`} />
    <div className="flex justify-end gap-2">
      {returns.length === 0 && <Button variant="outline" asChild><Link to={`/transactions/purchase-master/${id}/edit`}><Pencil className="mr-2 h-4 w-4" />Edit</Link></Button>}
      {purchase.details.some((line) => line.remainingReturnableQuantity > 0) && <Button variant="gold" asChild><Link to={`/transactions/purchase-return-master/new?purchaseId=${id}`}><Plus className="mr-2 h-4 w-4" />Create return</Link></Button>}
    </div>
    <Card><CardHeader><CardTitle>Purchase items</CardTitle></CardHeader><CardContent className="p-0">
      <Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Quantity</TableHead><TableHead>Unit price</TableHead><TableHead>Subtotal</TableHead><TableHead>Discount</TableHead><TableHead>Tax</TableHead><TableHead>Total</TableHead><TableHead>Remaining returnable</TableHead></TableRow></TableHeader>
        <TableBody>{purchase.details.map((line) => <TableRow key={line.id}><TableCell>{line.productName}<div className="text-xs text-muted-foreground">{line.productSku}</div></TableCell><TableCell>{line.quantity}</TableCell><TableCell>{formatCurrency(line.unitPrice)}</TableCell><TableCell>{formatCurrency(line.subTotal)}</TableCell><TableCell>{formatCurrency(line.discountAmount)} ({line.discountPercentage}%)</TableCell><TableCell>{formatCurrency(line.taxAmount)}</TableCell><TableCell>{formatCurrency(line.totalAmount)}</TableCell><TableCell>{line.remainingReturnableQuantity}</TableCell></TableRow>)}</TableBody>
      </Table>
    </CardContent></Card>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>Payment and notes</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><p><b>Supplier invoice:</b> {purchase.invoiceNo || "—"}</p><p><b>Payment:</b> {purchase.paymentMethod || "—"}</p><p><b>Reference:</b> {purchase.paymentDescription || "—"}</p><p><b>Remarks:</b> {purchase.remarks || "—"}</p></CardContent></Card>
      <Card><CardHeader><CardTitle>Bill summary</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
        <Summary label="Subtotal" value={purchase.subTotal} /><Summary label="Discount" value={-purchase.discountAmount} /><Summary label="Tax" value={purchase.taxAmount} /><Summary label="Round-off" value={purchase.roundOff} /><Summary label="Total" value={purchase.totalAmount} strong /><Summary label="Paid" value={purchase.paidAmount} />
      </CardContent></Card>
    </div>
    <Card><CardHeader><CardTitle>Related purchase returns</CardTitle></CardHeader><CardContent className="space-y-2">
      {returns.length ? returns.map((item) => <Link className="flex justify-between rounded-md border p-3 text-sm hover:bg-muted" key={item.id} to={`/transactions/purchase-return-master/${item.id}`}><span>{item.purchaseReturnNo} · {new Date(item.returnDate).toLocaleDateString()}</span><span>{formatCurrency(item.totalAmount)}</span></Link>) : <p className="text-sm text-muted-foreground">No returns recorded.</p>}
    </CardContent></Card>
  </div>;
}

function Summary({ label, value, strong = false }) {
  return <div className={`flex justify-between border-t border-border pt-2 ${strong ? "font-semibold" : ""}`}><span>{label}</span><span>{formatCurrency(value)}</span></div>;
}
