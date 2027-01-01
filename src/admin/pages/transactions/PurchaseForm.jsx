import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Pencil } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import PurchaseItems from "@/admin/pages/transactions/PurchaseItems";
import BackLink from "@/components/common/BackLink";
import {
  DateField,
  SearchSelectField,
  SelectField,
  TextField,
  TextareaField,
} from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  bindField,
  bindSelect,
  focusFirstError,
  hasErrors,
  showErrorsOnSubmit,
} from "@/lib/form";
import {
  createPurchase,
  getApiError,
  getInvoiceNo,
  getProducts,
  getPurchase,
  getPurchaseDetails,
  getPurchaseTotals,
  getSuppliers,
  updatePurchaseBill,
  updatePurchasePayment,
} from "@/services/purchases";
import { purchasePaymentMethods } from "@/utils/constant";
import {
  blankBill,
  blankPayment,
  toMoney,
  validateBill,
  validatePayment,
} from "@/utils/purchase";

const listUrl = "/transactions/purchase-master";

const toBillPayload = (bill) => ({
  supplierId: Number(bill.supplierId),
  billNo: bill.billNo.trim(),
  billDate: bill.billDate,
});

function getErrorBox(error) {
  return (
    error && (
      <div
        role="alert"
        className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
      >
        {error}
      </div>
    )
  );
}

function BillFields({ invoiceNo, suppliers, form, disabled }) {
  return (
    <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <TextField
        id="invoice-no"
        label="Invoice number"
        value={invoiceNo}
        placeholder="Generated when saved"
        disabled
      />
      <SearchSelectField
        id="supplier"
        label="Supplier"
        required
        placeholder="Select supplier"
        searchPlaceholder="Search supplier"
        emptyText="No supplier matches your search."
        options={suppliers}
        disabled={disabled}
        {...bindSelect(form, "supplierId")}
      />
      <TextField
        id="bill-no"
        label="Supplier bill number"
        required
        maxLength={100}
        disabled={disabled}
        {...bindField(form, "billNo")}
      />
      <DateField
        id="bill-date"
        label="Bill date"
        required
        disabled={disabled}
        {...bindSelect(form, "billDate")}
      />
    </CardContent>
  );
}

// Step 1: create the purchase header. Its page then takes the items and payment.
function NewPurchase() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState(null);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const billForm = showErrorsOnSubmit(
    useFormik({
      initialValues: blankBill,
      validate: validateBill,
      onSubmit: create,
    }),
  );

  useEffect(() => {
    let active = true;
    getSuppliers()
      .then((rows) => active && setSuppliers(rows))
      .catch((requestError) => active && setError(getApiError(requestError)));
    // The server assigns a number on save if this one is missing or already used.
    getInvoiceNo()
      .then((number) => active && setInvoiceNo(number))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function submit(event) {
    setError("");
    billForm.handleSubmit(event);
    focusFirstError(event.currentTarget);
  }

  async function create(bill) {
    setSaving(true);
    try {
      const created = await createPurchase({
        ...toBillPayload(bill),
        invoiceNo: invoiceNo || null,
      });
      toast.success(
        `Purchase ${created.invoiceNo} created. Now add its items.`,
      );
      navigate(`${listUrl}/${created.purchaseMasterId}/edit`, {
        replace: true,
      });
    } catch (requestError) {
      setError(getApiError(requestError));
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="New Purchase"
        subtitle="Enter the supplier's bill first. Items and payment come next."
      />
      {getErrorBox(error)}
      {suppliers?.length === 0 && (
        <p className="rounded-md bg-muted p-3 text-sm">
          No active supplier accounts are available. Add a supplier in Admin
          Users before recording a purchase.
        </p>
      )}
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Supplier bill</CardTitle>
          </CardHeader>
          <BillFields
            invoiceNo={invoiceNo}
            suppliers={(suppliers || []).map((supplier) => ({
              value: String(supplier.id),
              label: supplier.name,
            }))}
            form={billForm}
          />
        </Card>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to={listUrl}>Cancel</Link>
          </Button>
          <Button
            type="submit"
            variant="gold"
            disabled={saving || !suppliers?.length}
          >
            {saving ? "Creating…" : "Continue to items"}
          </Button>
        </div>
      </form>
    </>
  );
}

// Steps 2 and 3: the bill and each item have their own save; payment saves at the end.
// Save purchase also saves any bill changes that are still open.
function EditPurchase({ id }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [billLocked, setBillLocked] = useState(true);
  const [billSaving, setBillSaving] = useState(false);
  const [billError, setBillError] = useState("");
  const [enteringItem, setEnteringItem] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totals = data?.totals;
  const getTotal = (roundOff) =>
    totals
      ? totals.subTotal -
        totals.discountAmount +
        totals.taxAmount +
        Number(roundOff || 0)
      : 0;
  const billForm = showErrorsOnSubmit(
    useFormik({
      initialValues: blankBill,
      validate: validateBill,
      onSubmit: updateBill,
    }),
  );
  const paymentForm = showErrorsOnSubmit(
    useFormik({
      initialValues: blankPayment,
      validate: (values) => validatePayment(values, getTotal(values.roundOff)),
      onSubmit: savePurchase,
    }),
  );

  // The payment is checked against the total, which changes with the items.
  useEffect(() => {
    if (totals) paymentForm.validateForm();
  }, [totals]);

  useEffect(() => {
    let active = true;
    Promise.all([getPurchase(id), getSuppliers(), getProducts()])
      .then(([purchase, suppliers, products]) => {
        if (!active) return;
        const currentBill = {
          supplierId: String(purchase.supplierId),
          billNo: purchase.billNo || "",
          billDate: purchase.billDate.slice(0, 10),
        };
        billForm.resetForm({ values: currentBill });
        // Older purchases have no bill number, which is needed to save.
        setBillLocked(!hasErrors(validateBill(currentBill)));
        paymentForm.resetForm({
          values: {
            roundOff: String(purchase.roundOff),
            paidAmount: String(purchase.paidAmount),
            paymentMethod: purchase.paymentMethod || "",
            paymentDescription: purchase.paymentDescription || "",
            remarks: purchase.remarks || "",
          },
        });
        setData({
          purchase,
          suppliers,
          products,
          lines: purchase.details,
          totals: purchase,
        });
      })
      .catch(
        (requestError) => active && setLoadError(getApiError(requestError)),
      );
    return () => {
      active = false;
    };
  }, [id]);

  if (loadError) return getErrorBox(loadError);
  if (!data)
    return (
      <p className="p-6 text-sm text-muted-foreground">Loading purchase…</p>
    );

  const { purchase, lines, products } = data;
  const payment = paymentForm.values;
  const total = getTotal(payment.roundOff);
  const paidAmount = Number(payment.paidAmount || 0);

  // Only active suppliers are listed. Keep this purchase's supplier selectable if it was deactivated.
  const suppliers = data.suppliers.map((supplier) => ({
    value: String(supplier.id),
    label: supplier.name,
  }));
  if (
    !suppliers.some((option) => option.value === String(purchase.supplierId))
  ) {
    suppliers.unshift({
      value: String(purchase.supplierId),
      label: purchase.supplierName,
    });
  }

  async function refreshItems() {
    setError("");
    try {
      const [newLines, newTotals] = await Promise.all([
        getPurchaseDetails(id),
        getPurchaseTotals(id),
      ]);
      setData((current) => ({
        ...current,
        lines: newLines,
        totals: newTotals,
      }));
      // The server clears the round-off when the last item is deleted.
      if (newLines.length === 0) paymentForm.setFieldValue("roundOff", "0");
    } catch (requestError) {
      setError(
        `The item was saved, but the page couldn't be refreshed. Reload it to see the new totals. ${getApiError(requestError)}`,
      );
    }
  }

  async function saveBill() {
    if (billForm.dirty) {
      await updatePurchaseBill({
        purchaseMasterId: Number(id),
        ...toBillPayload(billForm.values),
      });
      billForm.resetForm({ values: billForm.values });
    }
    setBillLocked(true);
  }

  function submitBill(event) {
    setBillError("");
    billForm.handleSubmit(event);
    focusFirstError(event.currentTarget);
  }

  async function updateBill() {
    setBillSaving(true);
    try {
      await saveBill();
      toast.success("Supplier bill updated.");
    } catch (requestError) {
      setBillError(getApiError(requestError));
    } finally {
      setBillSaving(false);
    }
  }

  function cancelBill() {
    billForm.resetForm();
    setBillError("");
    setBillLocked(true);
  }

  // Problems outside the payment fields, shown above Save purchase.
  function getPageError() {
    if (enteringItem) return "Save or clear the item you are entering first.";
    if (lines.length === 0) return "Add at least one item.";
    if (hasErrors(validateBill(billForm.values)))
      return "Complete the supplier bill at the top of the page.";
    return "";
  }

  function submit(event) {
    setError(getPageError());
    if (hasErrors(validateBill(billForm.values)))
      billForm.setTouched({ supplierId: true, billNo: true, billDate: true });
    paymentForm.handleSubmit(event);
    focusFirstError(event.currentTarget);
  }

  async function savePurchase() {
    if (getPageError()) return;

    setSaving(true);
    try {
      await saveBill();
      setBillError("");
      await updatePurchasePayment({
        purchaseMasterId: Number(id),
        roundOff: Number(payment.roundOff || 0),
        paidAmount,
        paymentMethod: payment.paymentMethod || null,
        paymentDescription: payment.paymentDescription.trim() || null,
        remarks: payment.remarks.trim() || null,
      });
      toast.success("Purchase saved.");
      navigate(`${listUrl}/${id}`);
    } catch (requestError) {
      setError(getApiError(requestError));
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={`Purchase ${purchase.invoiceNo || id}`}
        subtitle="Items are saved as you add them. Payment details are saved with Save purchase."
      />
      {products.length === 0 && (
        <p className="rounded-md bg-muted p-3 text-sm">
          No active products are available.{" "}
          <Link className="underline" to="/products/new">
            Create a product
          </Link>{" "}
          to add items.
        </p>
      )}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Supplier bill</CardTitle>
          {billLocked && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setBillLocked(false)}
              disabled={saving}
            >
              <Pencil /> Edit bill
            </Button>
          )}
        </CardHeader>
        <form onSubmit={submitBill} noValidate>
          <BillFields
            invoiceNo={purchase.invoiceNo || ""}
            suppliers={suppliers}
            form={billForm}
            disabled={billLocked || billSaving || saving}
          />
          {!billLocked && (
            <CardContent className="space-y-3">
              {getErrorBox(billError)}
              <div className="flex justify-end gap-2">
                {!hasErrors(validateBill(billForm.initialValues)) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelBill}
                    disabled={billSaving || saving}
                  >
                    Cancel
                  </Button>
                )}
                <Button type="submit" disabled={billSaving || saving}>
                  {billSaving ? "Updating…" : "Update bill"}
                </Button>
              </div>
            </CardContent>
          )}
        </form>
      </Card>

      <PurchaseItems
        purchaseMasterId={Number(id)}
        lines={lines}
        products={products}
        onEntryChange={setEnteringItem}
        onChanged={refreshItems}
        disabled={saving}
      />

      <form className="space-y-4" onSubmit={submit} noValidate>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <TextField
                id="paid"
                label="Paid amount"
                type="number"
                min="0"
                step="0.01"
                {...bindField(paymentForm, "paidAmount")}
              />
              <SelectField
                id="payment-method"
                label="Payment method"
                required={paidAmount > 0}
                placeholder="Select method"
                emptyLabel="Not recorded"
                options={purchasePaymentMethods}
                {...bindSelect(paymentForm, "paymentMethod")}
              />
              <TextareaField
                id="payment-reference"
                label="Payment description / reference"
                className="sm:col-span-2"
                maxLength={500}
                placeholder="Transaction reference, cheque number, bank note…"
                {...bindField(paymentForm, "paymentDescription")}
              />
              <TextareaField
                id="remarks"
                label="Remarks"
                className="sm:col-span-2"
                maxLength={500}
                {...bindField(paymentForm, "remarks")}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Bill summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <TextField
                id="roundoff"
                label="Round-off (+/-)"
                type="number"
                step="0.01"
                {...bindField(paymentForm, "roundOff")}
              />
              <Summary label="Subtotal" value={totals.subTotal} />
              <Summary label="Discount" value={-totals.discountAmount} />
              <Summary label="Tax" value={totals.taxAmount} />
              <Summary label="Round-off" value={payment.roundOff} />
              <Summary label="Final total" value={total} strong />
              <Summary label="Balance due" value={total - paidAmount} />
            </CardContent>
          </Card>
        </div>
        {getErrorBox(error)}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to={listUrl}>Close</Link>
          </Button>
          <Button type="submit" variant="gold" disabled={saving || billSaving}>
            {saving ? "Saving…" : "Save purchase"}
          </Button>
        </div>
      </form>
    </>
  );
}

function Summary({ label, value, strong = false }) {
  return (
    <div
      className={`flex justify-between border-t border-border pt-2 tabular-nums ${strong ? "text-base font-semibold" : "text-sm"}`}
    >
      <span>{label}</span>
      <span>{toMoney(value)}</span>
    </div>
  );
}

export default function PurchaseForm() {
  const { id } = useParams();
  return (
    <div className="space-y-4">
      <BackLink to={listUrl}>Back to purchases</BackLink>
      {id ? <EditPurchase key={id} id={id} /> : <NewPurchase />}
    </div>
  );
}
