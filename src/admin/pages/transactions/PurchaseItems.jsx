import React, { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DeleteDialog from "@/components/common/DeleteDialog";
import { SelectField, TextField } from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  addPurchaseLine,
  deletePurchaseLine,
  getApiError,
  updatePurchaseLine,
} from "@/services/purchases";
import {
  blankLine,
  getLineAmounts,
  getLineError,
  toLineForm,
  toLinePayload,
  toMoney,
} from "@/utils/purchase";

const discountTypes = [
  { value: "percentage", label: "Percentage" },
  { value: "amount", label: "Fixed amount" },
];

// Calculated amounts are read-only, but stay at full contrast so they are easy to read.
const amountClass =
  "bg-muted font-medium tabular-nums disabled:cursor-default disabled:opacity-100";

// Each item is saved as soon as it is added, changed or deleted.
//   draft, setDraft  the item being entered: { purchaseDetailId, form }, with no ID for a new item
//   onChanged        reloads the items and totals after a save
export default function PurchaseItems({
  purchaseMasterId,
  lines,
  products,
  draft,
  setDraft,
  onChanged,
  disabled,
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const { purchaseDetailId, form } = draft;
  const editedLine = lines.find(
    (line) => line.purchaseDetailId === purchaseDetailId,
  );
  const amounts = getLineAmounts(form);

  // Only active products are listed. Keep the item's own product selectable if it was deactivated.
  const productOptions = products.map((product) => ({
    value: String(product.id),
    label: `${product.name} · ${product.sku}`,
  }));
  if (
    editedLine &&
    !productOptions.some(
      (option) => option.value === String(editedLine.productId),
    )
  ) {
    productOptions.unshift({
      value: String(editedLine.productId),
      label: `${editedLine.productName} · ${editedLine.productSku}`,
    });
  }

  function setField(key, value) {
    setDraft((current) => ({
      ...current,
      form: { ...current.form, [key]: value },
    }));
  }

  function selectProduct(value) {
    const product = products.find((item) => String(item.id) === value);
    setDraft((current) => ({
      ...current,
      form: {
        ...current.form,
        productId: value,
        unitPrice: String(product?.unitPrice ?? current.form.unitPrice),
      },
    }));
  }

  function resetDraft() {
    setError("");
    setDraft({ purchaseDetailId: null, form: blankLine });
  }

  async function saveLine(event) {
    event.preventDefault();
    const invalid = getLineError(form);
    setError(invalid);
    if (invalid) return;

    setSaving(true);
    try {
      if (purchaseDetailId)
        await updatePurchaseLine({ purchaseDetailId, ...toLinePayload(form) });
      else await addPurchaseLine({ purchaseMasterId, ...toLinePayload(form) });
      toast.success(purchaseDetailId ? "Item updated." : "Item added.");
      resetDraft();
      await onChanged();
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deletePurchaseLine(toDelete.purchaseDetailId);
      toast.success("Item deleted.");
      if (toDelete.purchaseDetailId === purchaseDetailId) resetDraft();
      setToDelete(null);
      await onChanged();
    } catch (requestError) {
      setDeleteError(getApiError(requestError));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Items</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={saveLine}
          noValidate
          className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <SelectField
            id="line-product"
            label="Product"
            required
            className="sm:col-span-2"
            placeholder="Select product"
            options={productOptions}
            value={form.productId}
            onChange={selectProduct}
          />
          <TextField
            id="line-quantity"
            label="Quantity"
            required
            type="number"
            min="0.001"
            step="0.001"
            value={form.quantity}
            onChange={(e) => setField("quantity", e.target.value)}
          />
          <TextField
            id="line-price"
            label="Unit price"
            required
            type="number"
            min="0"
            step="0.01"
            value={form.unitPrice}
            onChange={(e) => setField("unitPrice", e.target.value)}
          />
          <SelectField
            id="line-discount-type"
            label="Discount type"
            emptyLabel={null}
            options={discountTypes}
            value={form.discountType}
            onChange={(value) => setField("discountType", value)}
          />
          <TextField
            id="line-discount"
            label={
              form.discountType === "percentage"
                ? "Discount %"
                : "Discount amount"
            }
            type="number"
            min="0"
            step="0.01"
            value={form.discount}
            onChange={(e) => setField("discount", e.target.value)}
          />
          <TextField
            id="line-tax"
            label="Tax amount"
            type="number"
            min="0"
            step="0.01"
            value={form.taxAmount}
            onChange={(e) => setField("taxAmount", e.target.value)}
          />
          <TextField
            id="line-remarks"
            label="Item remarks"
            maxLength={500}
            value={form.remarks}
            onChange={(e) => setField("remarks", e.target.value)}
          />
          <TextField
            id="line-subtotal"
            label="Subtotal"
            inputClassName={amountClass}
            value={toMoney(amounts.subTotal)}
            disabled
          />
          <TextField
            id="line-discount-total"
            label="Discount"
            inputClassName={amountClass}
            value={toMoney(amounts.discount)}
            disabled
          />
          <TextField
            id="line-total"
            label="Item total"
            inputClassName={`${amountClass} text-base font-semibold`}
            value={toMoney(amounts.total)}
            disabled
          />
          <div className="flex flex-wrap items-end gap-2">
            {(purchaseDetailId || form.productId) && (
              <Button
                type="button"
                variant="outline"
                className="flex-1 px-2"
                onClick={resetDraft}
                disabled={saving}
              >
                {purchaseDetailId ? "Cancel" : "Clear"}
              </Button>
            )}
            <Button
              type="submit"
              variant="gold"
              className="flex-1 px-2"
              disabled={saving || disabled}
            >
              {purchaseDetailId ? <Pencil /> : <Plus />}{" "}
              {saving
                ? "Saving…"
                : purchaseDetailId
                  ? "Update item"
                  : "Add item"}
            </Button>
          </div>
          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-destructive sm:col-span-2 lg:col-span-4"
            >
              {error}
            </p>
          )}
        </form>

        {lines.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No items yet. Add the first item from the supplier's bill.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                {["Quantity", "Unit price", "Discount", "Tax", "Total"].map(
                  (name) => (
                    <TableHead key={name} className="text-right">
                      {name}
                    </TableHead>
                  ),
                )}
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((line) => (
                <TableRow
                  key={line.purchaseDetailId}
                  className={
                    line.purchaseDetailId === purchaseDetailId
                      ? "bg-muted"
                      : undefined
                  }
                >
                  <TableCell>
                    <span className="block font-medium">
                      {line.productName}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {[line.productSku, line.remarks]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {line.quantity}
                  </TableCell>
                  {[
                    "unitPrice",
                    "discountAmount",
                    "taxAmount",
                    "totalAmount",
                  ].map((key) => (
                    <TableCell key={key} className="text-right tabular-nums">
                      {toMoney(line[key])}
                    </TableCell>
                  ))}
                  <TableCell className="whitespace-nowrap text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${line.productName}`}
                      disabled={saving || disabled}
                      onClick={() => {
                        setError("");
                        setDraft({
                          purchaseDetailId: line.purchaseDetailId,
                          form: toLineForm(line),
                        });
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${line.productName}`}
                      disabled={saving || disabled}
                      onClick={() => {
                        setDeleteError("");
                        setToDelete(line);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      <DeleteDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        itemName="item"
        description={`${toDelete?.productName} will be removed from this purchase and the totals will be updated.`}
        confirmDisabled={deleting}
        error={deleteError}
      />
    </Card>
  );
}
