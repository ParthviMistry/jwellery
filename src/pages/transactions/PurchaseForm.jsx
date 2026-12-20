import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculatePurchase, getApiError, getProducts, getPurchase, getSuppliers, savePurchase } from "@/services/purchases";

const today = new Date().toISOString().slice(0, 10);
const paymentMethods = ["Zelle", "ACH", "Wire", "Cheque"];
const blankLine = () => ({ productId: "", quantity: "1", unitPrice: "", discountMode: "percentage", discountPercentage: "0", discountAmount: "0", taxAmount: "0", remarks: "" });

function isFixedDiscount(subtotal, amount, percentage) {
  return Number(amount) > 0 && Number(amount) !== Math.round(Number(subtotal) * Number(percentage) / 100 * 100) / 100;
}

export default function PurchaseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ supplierId: "", invoiceNo: "", purchaseDate: today, discountMode: "percentage", discountPercentage: "0", discountAmount: "0", roundOff: "0", paidAmount: "0", paymentMethod: "", paymentDescription: "", remarks: "", details: [blankLine()] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getSuppliers(), getProducts(), id ? getPurchase(id) : Promise.resolve(null)])
      .then(([supplierRows, productRows, purchase]) => {
        if (!active) return;
        setSuppliers(supplierRows || []);
        setProducts(productRows || []);
        if (purchase) {
          const lines = purchase.details.map((line) => ({
            productId: String(line.productId),
            quantity: String(line.quantity),
            unitPrice: String(line.unitPrice),
            discountMode: isFixedDiscount(line.subTotal, line.discountAmount, line.discountPercentage) ? "amount" : "percentage",
            discountPercentage: String(line.discountPercentage || 0),
            discountAmount: String(line.discountAmount || 0),
            taxAmount: String(line.taxAmount || 0),
            remarks: line.remarks || "",
          }));
          const net = purchase.subTotal - purchase.details.reduce((sum, line) => sum + line.discountAmount, 0);
          setForm({
            supplierId: String(purchase.supplierId), invoiceNo: purchase.invoiceNo || "",
            purchaseDate: new Date(purchase.purchaseDate).toISOString().slice(0, 10),
            discountMode: isFixedDiscount(net, purchase.discountAmount, purchase.discountPercentage) ? "amount" : "percentage",
            discountPercentage: String(purchase.discountPercentage || 0), discountAmount: String(purchase.discountAmount || 0),
            roundOff: String(purchase.roundOff || 0), paidAmount: String(purchase.paidAmount || 0),
            paymentMethod: purchase.paymentMethod || "", paymentDescription: purchase.paymentDescription || "",
            remarks: purchase.remarks || "", details: lines.length ? lines : [blankLine()],
          });
        }
      })
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const taxAmount = form.details.reduce((sum, line) => sum + Number(line.taxAmount || 0), 0);
  const calculationLines = form.details.map((line) => {
    const subtotal = Number(line.quantity || 0) * Number(line.unitPrice || 0);
    return { ...line, discountAmount: line.discountMode === "amount" ? Number(line.discountAmount || 0) : subtotal * Number(line.discountPercentage || 0) / 100 };
  });
  const totals = useMemo(() => calculatePurchase(
    calculationLines,
    form.discountMode === "percentage" ? form.discountPercentage : 0,
    form.discountMode === "amount" ? form.discountAmount : 0,
    form.roundOff,
    taxAmount,
  ), [form, taxAmount]);

  function setField(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function setLine(index, key, value) {
    setForm((current) => ({ ...current, details: current.details.map((line, i) => {
      if (i !== index) return line;
      const updated = { ...line, [key]: value };
      if (key === "discountPercentage") { updated.discountMode = "percentage"; updated.discountAmount = "0"; }
      if (key === "discountAmount") { updated.discountMode = "amount"; updated.discountPercentage = "0"; }
      if (key === "productId") updated.unitPrice = String(products.find((product) => String(product.id) === value)?.unitPrice ?? "");
      return updated;
    }) }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.supplierId) { setError("Select a supplier."); return; }
    if (!form.details.length || form.details.some((line) => !line.productId || Number(line.quantity) <= 0 || Number(line.unitPrice) < 0)) {
      setError("Add at least one product and enter valid quantities and prices."); return;
    }
    if (totals.total < 0 || Number(form.paidAmount) > totals.total) { setError("Total must be non-negative and paid amount cannot exceed the total."); return; }
    setSaving(true);
    const payload = {
      supplierId: Number(form.supplierId), invoiceNo: form.invoiceNo || null,
      purchaseDate: new Date(`${form.purchaseDate}T00:00:00.000Z`).toISOString(),
      discountPercentage: form.discountMode === "percentage" ? Number(form.discountPercentage || 0) : 0,
      discountAmount: form.discountMode === "amount" ? Number(form.discountAmount || 0) : 0,
      roundOff: Number(form.roundOff || 0),
      paidAmount: Number(form.paidAmount || 0),
      paymentMethod: form.paymentMethod || null,
      paymentDescription: form.paymentDescription || null,
      remarks: form.remarks || null,
      details: form.details.map((line) => ({
        productId: Number(line.productId), quantity: Number(line.quantity), unitPrice: Number(line.unitPrice),
        discountPercentage: line.discountMode === "percentage" ? Number(line.discountPercentage || 0) : 0,
        discountAmount: line.discountMode === "amount" ? Number(line.discountAmount || 0) : 0,
        taxAmount: Number(line.taxAmount || 0), remarks: line.remarks || null,
      })),
    };
    try {
      const result = await savePurchase(payload, id);
      toast.success(id ? "Purchase updated." : "Purchase saved and stock received.");
      navigate(`/transactions/purchase-master/${result.id}`);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="p-6 text-sm text-muted-foreground">Loading purchase form…</p>;

  return (
    <div className="space-y-4">
      <Button variant="ghost" asChild><Link to="/transactions/purchase-master"><ArrowLeft className="mr-2 h-4 w-4" />Back to purchases</Link></Button>
      <PageHeader title={id ? "Edit Purchase" : "New Purchase"} subtitle="Amounts are recalculated and validated by the server before saving." />
      {error && <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>}
      {suppliers.length === 0 && <p className="rounded-md bg-muted p-3 text-sm">No active supplier accounts are available. Add a supplier in Admin Users before recording a purchase.</p>}
      {products.length === 0 && <p className="rounded-md bg-muted p-3 text-sm">No products exist yet. <Link className="underline" to="/products/new">Create a product</Link> before recording a purchase.</p>}
      <form className="space-y-4" onSubmit={submit}>
        <Card><CardHeader><CardTitle>Purchase information</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5"><Label>Purchase number</Label><Input value={id ? "Generated by the server" : "Generated when saved"} disabled /></div>
          <div className="space-y-1.5"><Label htmlFor="supplier">Supplier <span className="text-destructive">*</span></Label>
            <Select value={form.supplierId} onValueChange={(value) => setField("supplierId", value)}><SelectTrigger id="supplier"><SelectValue placeholder="Select supplier" /></SelectTrigger><SelectContent>{suppliers.map((supplier) => <SelectItem key={supplier.id} value={String(supplier.id)}>{supplier.name}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1.5"><Label htmlFor="invoice">Supplier invoice number</Label><Input id="invoice" maxLength={100} value={form.invoiceNo} onChange={(e) => setField("invoiceNo", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="purchase-date">Purchase date <span className="text-destructive">*</span></Label><Input id="purchase-date" type="date" required value={form.purchaseDate} onChange={(e) => setField("purchaseDate", e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="remarks">Remarks</Label><Textarea id="remarks" maxLength={500} value={form.remarks} onChange={(e) => setField("remarks", e.target.value)} /></div>
        </CardContent></Card>
        <Card><CardHeader><div className="flex items-center justify-between"><CardTitle>Purchased items</CardTitle><Button type="button" variant="outline" size="sm" onClick={() => setForm((current) => ({ ...current, details: [...current.details, blankLine()] }))}><Plus className="mr-1 h-4 w-4" />Add item</Button></div></CardHeader>
          <CardContent className="space-y-3">
            {form.details.map((line, index) => {
              const product = products.find((item) => String(item.id) === line.productId);
              const subtotal = Number(line.quantity || 0) * Number(line.unitPrice || 0);
              const discount = line.discountMode === "amount" ? Number(line.discountAmount || 0) : subtotal * Number(line.discountPercentage || 0) / 100;
              return <div key={index} className="grid gap-3 rounded-md border border-border p-3 md:grid-cols-4 lg:grid-cols-8">
                <div className="space-y-1 md:col-span-2"><Label>Product</Label><Select value={line.productId} onValueChange={(value) => setLine(index, "productId", value)}><SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger><SelectContent>{products.map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.name} · {item.sku}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-1"><Label>Quantity</Label><Input type="number" min="0.001" step="0.001" value={line.quantity} onChange={(e) => setLine(index, "quantity", e.target.value)} /></div>
                <div className="space-y-1"><Label>Unit price</Label><Input type="number" min="0" step="0.01" value={line.unitPrice} onChange={(e) => setLine(index, "unitPrice", e.target.value)} /></div>
                <div className="space-y-1"><Label>Discount % {line.discountMode === "percentage" && "(active)"}</Label><Input type="number" min="0" max="100" step="0.01" value={line.discountPercentage} onChange={(e) => setLine(index, "discountPercentage", e.target.value)} /></div>
                <div className="space-y-1"><Label>Discount amount {line.discountMode === "amount" && "(active)"}</Label><Input type="number" min="0" step="0.01" value={line.discountAmount} onChange={(e) => setLine(index, "discountAmount", e.target.value)} /></div>
                <div className="space-y-1"><Label>Tax amount</Label><Input type="number" min="0" step="0.01" value={line.taxAmount} onChange={(e) => setLine(index, "taxAmount", e.target.value)} /></div>
                <div className="flex items-end justify-between md:col-span-4 lg:col-span-8">
                  <p className="text-sm text-muted-foreground">{product?.sku || "Select a product"} · Subtotal {subtotal.toFixed(2)} · Discount {discount.toFixed(2)} · Line total {(subtotal - discount + Number(line.taxAmount || 0)).toFixed(2)}</p>
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove item" disabled={form.details.length === 1} onClick={() => setForm((current) => ({ ...current, details: current.details.filter((_, i) => i !== index) }))}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="space-y-1 md:col-span-4 lg:col-span-8"><Label htmlFor={`purchase-line-remarks-${index}`}>Line remarks</Label><Input id={`purchase-line-remarks-${index}`} maxLength={500} value={line.remarks} onChange={(e) => setLine(index, "remarks", e.target.value)} /></div>
              </div>;
            })}
          </CardContent>
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Payment</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="paid">Paid amount</Label><Input id="paid" type="number" min="0" step="0.01" value={form.paidAmount} onChange={(e) => setField("paidAmount", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Payment method</Label><Select value={form.paymentMethod || "none"} onValueChange={(value) => setField("paymentMethod", value === "none" ? "" : value)}><SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger><SelectContent><SelectItem value="none">Not recorded</SelectItem>{paymentMethods.map((method) => <SelectItem key={method} value={method}>{method}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="payment-reference">Payment description / reference</Label><Textarea id="payment-reference" maxLength={500} placeholder="Transaction reference, cheque number, bank note…" value={form.paymentDescription} onChange={(e) => setField("paymentDescription", e.target.value)} /></div>
          </CardContent></Card>
          <Card><CardHeader><CardTitle>Bill summary</CardTitle></CardHeader><CardContent className="space-y-3">
            <div className="grid grid-cols-2 items-center gap-3"><Label>Overall discount</Label><Select value={form.discountMode} onValueChange={(value) => setForm((current) => ({ ...current, discountMode: value, discountPercentage: value === "percentage" ? current.discountPercentage : "0", discountAmount: value === "amount" ? current.discountAmount : "0" }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="amount">Fixed amount</SelectItem></SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-1"><Label htmlFor="overall-discount">{form.discountMode === "percentage" ? "Discount %" : "Discount amount"}</Label><Input id="overall-discount" type="number" min="0" step="0.01" max={form.discountMode === "percentage" ? 100 : undefined} value={form.discountMode === "percentage" ? form.discountPercentage : form.discountAmount} onChange={(e) => setForm((current) => ({ ...current, [current.discountMode === "percentage" ? "discountPercentage" : "discountAmount"]: e.target.value }))} /></div>
              <div className="space-y-1"><Label htmlFor="roundoff">Round-off (+/-)</Label><Input id="roundoff" type="number" step="0.01" value={form.roundOff} onChange={(e) => setField("roundOff", e.target.value)} /></div></div>
            <Summary label="Subtotal" value={totals.subtotal} /><Summary label="Product discounts" value={-totals.lineDiscounts} /><Summary label="Overall discount" value={-totals.overallDiscount} /><Summary label="Tax" value={totals.tax} /><Summary label="Round-off" value={totals.roundOff} /><Summary label="Final total" value={totals.total} strong />
          </CardContent></Card>
        </div>
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" asChild><Link to="/transactions/purchase-master">Cancel</Link></Button><Button type="submit" variant="gold" disabled={saving || suppliers.length === 0 || products.length === 0}>{saving ? "Saving…" : id ? "Update purchase" : "Save purchase"}</Button></div>
      </form>
    </div>
  );
}

function Summary({ label, value, strong = false }) {
  return <div className={`flex justify-between border-t border-border pt-2 ${strong ? "text-base font-semibold" : "text-sm"}`}><span>{label}</span><span>{Number(value).toFixed(2)}</span></div>;
}
