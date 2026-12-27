import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import BackLink from "@/components/common/BackLink";
import { SelectField, TextField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { getApiError, getPurchase, getPurchaseReturns, getPurchases, savePurchaseReturn } from "@/services/purchases";

const today = new Date().toISOString().slice(0, 10);
const paymentMethods = ["Zelle", "ACH", "Wire", "Cheque"];
const round = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export default function PurchaseReturnForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [purchase, setPurchase] = useState(null);
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState({});
  const [priorDiscount, setPriorDiscount] = useState(0);
  const [form, setForm] = useState({ returnDate: today, roundOff: "0", refundedAmount: "0", refundMethod: "", refundDescription: "", reason: "", remarks: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPurchases({ pageNumber: 1, pageSize: 100, search: search || undefined })
      .then((result) => active && setPurchases(result.items || []))
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search]);

  async function loadPurchase(id) {
    if (!id) { setPurchase(null); return; }
    setLoading(true);
    setError("");
    try {
      const selectedPurchase = await getPurchase(id);
      const relatedReturns = await getPurchaseReturns({ search: selectedPurchase.purchaseNo, pageNumber: 1, pageSize: 100 });
      setPurchase(selectedPurchase);
      setPriorDiscount((relatedReturns.items || []).reduce((sum, item) => sum + Number(item.discountAmount || 0), 0));
      setLines(Object.fromEntries(selectedPurchase.details.map((line) => [line.id, "0"])));
    } catch (requestError) {
      setError(getApiError(requestError));
      setPurchase(null);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    const purchaseId = searchParams.get("purchaseId");
    if (purchaseId) loadPurchase(purchaseId);
  }, [searchParams]);

  const selectedLines = useMemo(() => (purchase?.details || []).filter((line) => Number(lines[line.id] || 0) > 0), [purchase, lines]);
  const lineAmounts = selectedLines.map((line) => {
    const quantity = Number(lines[line.id]);
    return {
      line,
      quantity,
      subtotal: round(quantity * line.unitPrice),
      discount: round(quantity * line.discountAmount / line.quantity),
      tax: round(quantity * line.taxAmount / line.quantity),
    };
  });
  const originalNet = purchase ? purchase.subTotal - purchase.details.reduce((sum, line) => sum + line.discountAmount, 0) : 0;
  const priorNet = purchase ? purchase.details.reduce((sum, line) => {
    const returned = Number(line.previouslyReturnedQuantity || 0);
    return sum + round(returned * line.unitPrice - returned * line.discountAmount / line.quantity);
  }, 0) : 0;
  const currentNet = lineAmounts.reduce((sum, item) => sum + item.subtotal - item.discount, 0);
  const overallDiscount = originalNet > 0 && purchase
    ? round(purchase.discountAmount * (priorNet + currentNet) / originalNet) - priorDiscount
    : 0;
  const tax = lineAmounts.reduce((sum, item) => sum + item.tax, 0);
  const total = round(currentNet - overallDiscount + tax + Number(form.roundOff || 0));

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!purchase) { setError("Select an original purchase."); return; }
    if (!selectedLines.length) { setError("Enter a return quantity for at least one item."); return; }
    const excess = selectedLines.find((line) => Number(lines[line.id]) > line.remainingReturnableQuantity);
    if (excess) { setError(`Return quantity exceeds the ${excess.remainingReturnableQuantity} remaining for ${excess.productName}.`); return; }
    if (total < 0 || Number(form.refundedAmount) > total) { setError("Return total must be non-negative; refunded amount cannot exceed it."); return; }
    setSaving(true);
    try {
      const result = await savePurchaseReturn({
        purchaseMasterId: purchase.id,
        returnDate: new Date(`${form.returnDate}T00:00:00.000Z`).toISOString(),
        roundOff: Number(form.roundOff || 0),
        refundedAmount: Number(form.refundedAmount || 0),
        refundMethod: form.refundMethod || null,
        refundDescription: form.refundDescription || null,
        reason: form.reason || null,
        remarks: form.remarks || null,
        details: selectedLines.map((line) => ({ purchaseDetailId: line.id, quantity: Number(lines[line.id]) })),
      });
      toast.success("Purchase return recorded and stock updated.");
      navigate(`/transactions/purchase-return-master/${result.id}`);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally { setSaving(false); }
  }

  return <div className="space-y-4">
    <BackLink to="/transactions/purchase-return-master">Back to returns</BackLink>
    <PageHeader title="New Purchase Return" subtitle="Select an original purchase. The server validates remaining quantities and applies original purchase terms." />
    {error && <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>}
    <form className="space-y-4" onSubmit={submit}>
      <Card><CardHeader><CardTitle>Original purchase</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
        <TextField id="purchase-search" label="Search purchase" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Purchase number, invoice, supplier" />
        <SelectField id="purchase" label="Select purchase" required placeholder="Choose purchase" options={purchases.map((item) => ({ value: String(item.id), label: `${item.purchaseNo} · ${item.supplierName} · ${new Date(item.purchaseDate).toLocaleDateString()}` }))} value={purchase ? String(purchase.id) : ""} onChange={loadPurchase} />
        {purchase && <div className="text-sm text-muted-foreground sm:col-span-2">Supplier: {purchase.supplierName} · Invoice: {purchase.invoiceNo || "—"} · Original date: {new Date(purchase.purchaseDate).toLocaleDateString()}</div>}
      </CardContent></Card>
      {purchase && <Card><CardHeader><CardTitle>Returnable items</CardTitle></CardHeader><CardContent className="space-y-3">
        {purchase.details.every((line) => line.remainingReturnableQuantity <= 0) && <p className="rounded-md bg-muted p-3 text-sm">All quantities on this purchase have already been returned.</p>}
        {purchase.details.map((line) => {
          const quantity = Number(lines[line.id] || 0);
          const previewSubtotal = round(quantity * line.unitPrice);
          const previewDiscount = round(quantity * line.discountAmount / line.quantity);
          const previewTax = round(quantity * line.taxAmount / line.quantity);
          return <div key={line.id} className="grid items-center gap-3 rounded-md border p-3 md:grid-cols-7">
          <div className="md:col-span-2"><p className="font-medium">{line.productName}</p><p className="text-xs text-muted-foreground">{line.productSku}</p></div>
          <p className="text-sm">Purchased: {line.quantity}</p><p className="text-sm">Returned: {line.previouslyReturnedQuantity}</p><p className="text-sm font-medium">Remaining: {line.remainingReturnableQuantity}</p>
          <p className="text-sm">Price: {formatCurrency(line.unitPrice)}</p>
          <TextField id={`return-${line.id}`} label="Return qty" type="number" min="0" max={line.remainingReturnableQuantity} step="0.001" disabled={line.remainingReturnableQuantity <= 0} value={lines[line.id] || "0"} onChange={(e) => setLines((current) => ({ ...current, [line.id]: e.target.value }))} />
          {quantity > 0 && <p className="text-xs text-muted-foreground md:col-span-7">Line preview · subtotal {formatCurrency(previewSubtotal)} · allocated discount {formatCurrency(previewDiscount)} · allocated tax {formatCurrency(previewTax)} · line total {formatCurrency(previewSubtotal - previewDiscount + previewTax)}</p>}
        </div>;
        })}
      </CardContent></Card>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Return and refund information</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
          <TextField id="return-date" label="Return date" type="date" required value={form.returnDate} onChange={(e) => setForm((v) => ({ ...v, returnDate: e.target.value }))} />
          <TextField id="return-roundoff" label="Round-off (+/-)" type="number" step="0.01" value={form.roundOff} onChange={(e) => setForm((v) => ({ ...v, roundOff: e.target.value }))} />
          <TextField id="refunded" label="Refund received (optional)" hint="Only enter an amount already refunded by the supplier." type="number" min="0" step="0.01" value={form.refundedAmount} onChange={(e) => setForm((v) => ({ ...v, refundedAmount: e.target.value }))} />
          <SelectField id="refund-method" label="Refund method" emptyLabel="Not refunded" options={paymentMethods} value={form.refundMethod} onChange={(value) => setForm((v) => ({ ...v, refundMethod: value }))} />
          <TextField id="refund-reference" label="Refund reference" className="sm:col-span-2" maxLength={500} value={form.refundDescription} onChange={(e) => setForm((v) => ({ ...v, refundDescription: e.target.value }))} />
          <TextareaField id="reason" label="Return reason" className="sm:col-span-2" maxLength={500} value={form.reason} onChange={(e) => setForm((v) => ({ ...v, reason: e.target.value }))} />
          <TextareaField id="return-remarks" label="Remarks" className="sm:col-span-2" maxLength={500} value={form.remarks} onChange={(e) => setForm((v) => ({ ...v, remarks: e.target.value }))} />
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Return summary</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
          <Summary label="Subtotal" value={lineAmounts.reduce((sum, item) => sum + item.subtotal, 0)} />
          <Summary label="Product discount" value={-lineAmounts.reduce((sum, item) => sum + item.discount, 0)} />
          <Summary label="Overall discount allocation" value={-overallDiscount} />
          <Summary label="Tax allocation" value={tax} /><Summary label="Round-off" value={Number(form.roundOff || 0)} />
          <Summary label="Estimated return total" value={total} strong />
          <p className="pt-2 text-xs text-muted-foreground">The displayed amount is a preview. The server calculates the persisted return using original terms and cumulative allocation.</p>
        </CardContent></Card>
      </div>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" asChild><Link to="/transactions/purchase-return-master">Cancel</Link></Button><Button type="submit" variant="gold" disabled={saving || loading || !purchase || purchase.details.every((line) => line.remainingReturnableQuantity <= 0)}>{saving ? "Saving…" : "Save return"}</Button></div>
    </form>
  </div>;
}

function Summary({ label, value, strong = false }) {
  return <div className={`flex justify-between border-t border-border pt-2 ${strong ? "font-semibold" : ""}`}><span>{label}</span><span>{formatCurrency(value)}</span></div>;
}
