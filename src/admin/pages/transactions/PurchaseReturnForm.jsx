import React, { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import BackLink from "@/components/common/BackLink";
import { DateField, SelectField, TextField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { matchesWords } from "@/lib/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  fetchAllPages,
  getApiError,
  getPurchase,
  getPurchaseReturn,
  getPurchaseReturnDetails,
  getPurchaseReturns,
  getPurchases,
  savePurchaseReturn,
  updatePurchaseReturn,
} from "@/services/purchases";
import { purchasePaymentMethods } from "@/utils/constant";


// The purchase with the quantity, discount and tax already returned from each line.
// Leave out the return being edited, because its own quantities can change.
async function loadReturnablePurchase(purchaseMasterId, editedReturnId) {
  const [purchase, returns] = await Promise.all([
    getPurchase(purchaseMasterId),
    fetchAllPages(getPurchaseReturns, { purchaseMasterId }),
  ]);
  const returnedLines = (
    await Promise.all(
      returns
        .filter((item) => item.purchaseReturnMasterId !== editedReturnId)
        .map((item) => getPurchaseReturnDetails(item.purchaseReturnMasterId)),
    )
  ).flat();
  const details = purchase.details.map((line) => {
    const returned = returnedLines.filter((item) => item.purchaseDetailId === line.purchaseDetailId);
    const sum = (key) => returned.reduce((total, item) => total + item[key], 0);
    const returnedQuantity = Number(sum("quantity").toFixed(3));
    return {
      ...line,
      returnedQuantity,
      returnedDiscount: sum("discountAmount"),
      returnedTax: sum("taxAmount"),
      remainingQuantity: Number((line.quantity - returnedQuantity).toFixed(3)),
    };
  });
  return { ...purchase, details };
}

// Same rule as the server: discount and tax are shared by quantity, less what was already returned.
function getLineAmounts(line, quantity) {
  const share = (amount, returned) =>
    Math.max((amount * (line.returnedQuantity + quantity)) / line.quantity - returned, 0);
  const subtotal = quantity * line.unitPrice;
  const discount = Math.min(share(line.discountAmount, line.returnedDiscount), subtotal);
  const tax = share(line.taxAmount, line.returnedTax);
  return { line, quantity, subtotal, discount, tax };
}

// The key starts a fresh form when moving between "new" and "edit".
export default function PurchaseReturnForm() {
  const { id } = useParams();
  return <ReturnForm key={id || "new"} id={id} />;
}

function ReturnForm({ id }) {
  const [purchaseReturn, setPurchaseReturn] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [purchase, setPurchase] = useState(null);
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState({});
  const [form, setForm] = useState(() => ({ returnDate: format(new Date(), "yyyy-MM-dd"), roundOff: "0", refundedAmount: "0", refundMethod: "", refundDescription: "", reason: "", remarks: "" }));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    (async () => {
      const record = await getPurchaseReturn(id);
      const original = await loadReturnablePurchase(record.purchaseMasterId, record.purchaseReturnMasterId);
      if (!active) return;
      setLines(Object.fromEntries(record.details.map((line) => [line.purchaseDetailId, String(line.quantity)])));
      setForm({
        returnDate: record.returnDate.slice(0, 10),
        roundOff: String(record.roundOff),
        refundedAmount: String(record.refundedAmount),
        refundMethod: record.refundMethod || "",
        refundDescription: record.refundDescription || "",
        reason: record.reason || "",
        remarks: record.remarks || "",
      });
      setPurchase(original);
      setPurchaseReturn(record);
    })()
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (id) return undefined;
    let active = true;
    fetchAllPages(getPurchases)
      .then((rows) => active && setPurchases(rows))
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  async function loadPurchase(purchaseId) {
    if (!purchaseId) { setPurchase(null); return; }
    setLoading(true);
    setError("");
    try {
      const selectedPurchase = await loadReturnablePurchase(purchaseId);
      setPurchase(selectedPurchase);
      setLines({});
    } catch (requestError) {
      setError(getApiError(requestError));
      setPurchase(null);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    const purchaseId = searchParams.get("purchaseId");
    if (purchaseId && !id) loadPurchase(purchaseId);
  }, [id, searchParams]);

  // The API can't search purchases, so filter them here. The selected one always stays in the list.
  const purchaseOptions = useMemo(
    () =>
      purchases
        .filter(
          (item) =>
            item.purchaseMasterId === purchase?.purchaseMasterId ||
            matchesWords([item.invoiceNo, item.billNo, item.supplierName].join(" "), search),
        )
        .map((item) => ({
          value: String(item.purchaseMasterId),
          label: `${item.invoiceNo} · ${item.supplierName} · ${formatDate(item.purchaseDate)}`,
        })),
    [purchases, purchase, search],
  );

  const lineAmounts = (purchase?.details || [])
    .map((line) => getLineAmounts(line, Number(lines[line.purchaseDetailId] || 0)))
    .filter((item) => item.quantity > 0);
  const sumOf = (key) => lineAmounts.reduce((sum, item) => sum + item[key], 0);
  const subtotal = sumOf("subtotal");
  const discount = sumOf("discount");
  const tax = sumOf("tax");
  const total = subtotal - discount + tax + Number(form.roundOff || 0);
  const nothingLeft = Boolean(purchase) && purchase.details.every((line) => line.remainingQuantity <= 0);

  async function submit(event) {
    event.preventDefault();
    // Blocks a second click that arrives before the button is disabled.
    if (savingRef.current) return;
    setError("");
    if (!purchase) { setError("Select an original purchase."); return; }
    if (!lineAmounts.length) { setError("Enter a return quantity for at least one item."); return; }
    const excess = lineAmounts.find((item) => item.quantity > item.line.remainingQuantity)?.line;
    if (excess) { setError(`Return quantity exceeds the ${excess.remainingQuantity} remaining for ${excess.productName}.`); return; }
    if (Number(form.refundedAmount) > 0 && !form.refundMethod) { setError("Select a refund method for the refunded amount."); return; }
    // Allow for floating-point error only: the server compares exact amounts.
    if (total < -1e-6 || Number(form.refundedAmount) > total + 1e-6) { setError("Return total must be non-negative; refunded amount cannot exceed it."); return; }
    savingRef.current = true;
    setSaving(true);
    let returnId = id;
    try {
      const values = {
        header: {
          returnDate: `${form.returnDate}T00:00:00Z`,
          reason: form.reason || null,
        },
        lines: lineAmounts.map(({ line, quantity }) => ({ purchaseDetailId: line.purchaseDetailId, quantity })),
        refund: {
          roundOff: Number(form.roundOff || 0),
          refundedAmount: Number(form.refundedAmount || 0),
          refundMethod: form.refundMethod || null,
          refundDescription: form.refundDescription || null,
          remarks: form.remarks || null,
        },
      };
      if (id) {
        await updatePurchaseReturn(Number(id), values);
      } else {
        const { purchaseMasterId } = purchase;
        const result = await savePurchaseReturn({ ...values, header: { purchaseMasterId, ...values.header } });
        returnId = result.purchaseReturnMasterId;
      }
      toast.success(id ? "Purchase return updated." : "Purchase return recorded.");
      navigate(`/transactions/purchase-return-master/${returnId}`);
    } catch (requestError) {
      const message = getApiError(requestError);
      // An edit is saved in steps, so the steps before the error are already stored.
      setError(id ? `${message} Some changes may already be saved. Save again to finish.` : message);
    } finally { savingRef.current = false; setSaving(false); }
  }

  // Show the form only with the saved values in it.
  if (id && !purchaseReturn) return <div className="space-y-4">
    <BackLink to="/transactions/purchase-return-master">Back to returns</BackLink>
    {error
      ? <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>
      : <p className="p-6 text-sm text-muted-foreground">Loading return…</p>}
  </div>;

  const cancelTo = `/transactions/purchase-return-master${id ? `/${id}` : ""}`;

  return <div className="space-y-4">
    <BackLink to="/transactions/purchase-return-master">Back to returns</BackLink>
    <PageHeader
      title={id ? `Edit Return ${purchaseReturn.purchaseReturnNo}` : "New Purchase Return"}
      subtitle={id ? "Change the quantities, refund or details. Set a quantity to 0 to take an item off the return." : "Select an original purchase. The server validates remaining quantities and applies original purchase terms."}
    />
    {error && <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>}
    <form className="space-y-4" onSubmit={submit}>
      <Card><CardHeader><CardTitle>Original purchase</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
        {id && <p className="font-medium sm:col-span-2">{purchase.invoiceNo}</p>}
        {!id && <TextField id="purchase-search" label="Search purchase" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Invoice, bill, supplier" />}
        {!id && <SelectField id="purchase" label="Select purchase" required placeholder="Choose purchase" options={purchaseOptions} value={purchase ? String(purchase.purchaseMasterId) : ""} onChange={loadPurchase} />}
        {purchase && <div className="text-sm text-muted-foreground sm:col-span-2">Supplier: {purchase.supplierName} · Bill: {purchase.billNo || "—"} · Original date: {new Date(purchase.purchaseDate).toLocaleDateString()}</div>}
      </CardContent></Card>
      {purchase && <Card><CardHeader><CardTitle>Returnable items</CardTitle></CardHeader><CardContent className="space-y-3">
        {nothingLeft && <p className="rounded-md bg-muted p-3 text-sm">{purchase.details.length ? "All quantities on this purchase have already been returned." : "This purchase has no items to return."}</p>}
        {purchase.details.map((line) => {
          const { quantity, subtotal: lineSubtotal, discount: lineDiscount, tax: lineTax } = getLineAmounts(line, Number(lines[line.purchaseDetailId] || 0));
          return <div key={line.purchaseDetailId} className="grid items-center gap-3 rounded-md border p-3 md:grid-cols-7">
          <div className="md:col-span-2"><p className="font-medium">{line.productName}</p><p className="text-xs text-muted-foreground">{line.productSku}</p></div>
          <p className="text-sm">Purchased: {line.quantity}</p><p className="text-sm">Returned: {line.returnedQuantity}</p><p className="text-sm font-medium">Remaining: {line.remainingQuantity}</p>
          <p className="text-sm">Price: {formatCurrency(line.unitPrice)}</p>
          <TextField id={`return-${line.purchaseDetailId}`} label="Return qty" type="number" min="0" max={line.remainingQuantity} step="0.001" disabled={line.remainingQuantity <= 0} placeholder="0" value={lines[line.purchaseDetailId] || ""} onChange={(e) => setLines((current) => ({ ...current, [line.purchaseDetailId]: e.target.value }))} />
          {quantity > 0 && <p className="text-xs text-muted-foreground md:col-span-7">Line preview · subtotal {formatCurrency(lineSubtotal)} · allocated discount {formatCurrency(lineDiscount)} · allocated tax {formatCurrency(lineTax)} · line total {formatCurrency(lineSubtotal - lineDiscount + lineTax)}</p>}
        </div>;
        })}
      </CardContent></Card>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Return and refund information</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
          <DateField id="return-date" label="Return date" required value={form.returnDate} onChange={(value) => setForm((v) => ({ ...v, returnDate: value }))} />
          <TextField id="return-roundoff" label="Round-off (+/-)" type="number" step="0.01" value={form.roundOff} onChange={(e) => setForm((v) => ({ ...v, roundOff: e.target.value }))} />
          <TextField id="refunded" label="Refund received (optional)" hint="Only enter an amount already refunded by the supplier." type="number" min="0" step="0.01" value={form.refundedAmount} onChange={(e) => setForm((v) => ({ ...v, refundedAmount: e.target.value }))} />
          <SelectField id="refund-method" label="Refund method" emptyLabel="Not refunded" options={purchasePaymentMethods} value={form.refundMethod} onChange={(value) => setForm((v) => ({ ...v, refundMethod: value }))} />
          <TextField id="refund-reference" label="Refund reference" className="sm:col-span-2" maxLength={500} value={form.refundDescription} onChange={(e) => setForm((v) => ({ ...v, refundDescription: e.target.value }))} />
          <TextareaField id="reason" label="Return reason" className="sm:col-span-2" maxLength={500} value={form.reason} onChange={(e) => setForm((v) => ({ ...v, reason: e.target.value }))} />
          <TextareaField id="return-remarks" label="Remarks" className="sm:col-span-2" maxLength={500} value={form.remarks} onChange={(e) => setForm((v) => ({ ...v, remarks: e.target.value }))} />
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Return summary</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
          <Summary label="Subtotal" value={subtotal} />
          <Summary label="Product discount" value={-discount} />
          <Summary label="Tax allocation" value={tax} /><Summary label="Round-off" value={Number(form.roundOff || 0)} />
          <Summary label="Estimated return total" value={total} strong />
          <p className="pt-2 text-xs text-muted-foreground">The displayed amount is a preview. The server calculates the saved amounts from the original purchase.</p>
        </CardContent></Card>
      </div>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" asChild><Link to={cancelTo}>Cancel</Link></Button><Button type="submit" variant="gold" disabled={saving || loading || !purchase || nothingLeft}>{saving ? "Saving…" : id ? "Save changes" : "Save return"}</Button></div>
    </form>
  </div>;
}

function Summary({ label, value, strong = false }) {
  return <div className={`flex justify-between border-t border-border pt-2 ${strong ? "font-semibold" : ""}`}><span>{label}</span><span>{formatCurrency(value)}</span></div>;
}
