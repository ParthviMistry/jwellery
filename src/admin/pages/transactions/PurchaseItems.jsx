import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DeleteDialog from "@/components/common/DeleteDialog";
import { SearchSelectField, TextField } from "@/components/common/FormField";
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
  bindField,
  bindSelect,
  focusFirstError,
  showErrorsOnSubmit,
} from "@/lib/form";
import {
  addPurchaseLine,
  deletePurchaseLine,
  getApiError,
  updatePurchaseLine,
} from "@/services/purchases";
import {
  blankLine,
  getDiscountFields,
  getLineAmounts,
  limitDiscount,
  toLineForm,
  toLinePayload,
  toMoney,
  validateLine,
} from "@/utils/purchase";

// Calculated amounts are read-only, but stay at full contrast so they are easy to read.
const amountClass =
  "bg-muted font-medium tabular-nums disabled:cursor-default disabled:opacity-100";

// Each item is saved as soon as it is added, changed or deleted.
//   onEntryChange  called with true while an item is being entered or edited but isn't saved yet
//   onChanged      reloads the items and totals after a save
export default function PurchaseItems({
  purchaseMasterId,
  lines,
  products,
  onEntryChange,
  onChanged,
  disabled,
}) {
  const [purchaseDetailId, setPurchaseDetailId] = useState(null); // The saved item being edited
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const lineForm = showErrorsOnSubmit(
    useFormik({
      initialValues: blankLine,
      validate: validateLine,
      onSubmit: saveLine,
    }),
  );
  const form = lineForm.values;
  const isEntering = Boolean(purchaseDetailId || form.productId);
  useEffect(() => onEntryChange(isEntering), [isEntering, onEntryChange]);

  const editedLine = lines.find(
    (line) => line.purchaseDetailId === purchaseDetailId,
  );
  const amounts = getLineAmounts(form);
  const discountFields = getDiscountFields(form);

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

  function selectProduct(value) {
    const product = products.find((item) => String(item.id) === value);
    lineForm.setValues({
      ...form,
      productId: value,
      unitPrice: String(product?.unitPrice ?? form.unitPrice),
    });
  }

  // The percentage and the amount are linked: typing in one works out the other.
  // The typed one stays fixed when the quantity or price changes later.
  const bindDiscount = (discountType) => ({
    name: "discount",
    value: discountFields[discountType],
    onChange: (event) =>
      lineForm.setValues({
        ...form,
        discountType,
        discount: limitDiscount(form, discountType, event.target.value),
      }),
    onBlur: lineForm.handleBlur,
    error:
      form.discountType === discountType
        ? bindField(lineForm, "discount").error
        : undefined,
  });

  function startEntry(line = null) {
    setError("");
    setPurchaseDetailId(line?.purchaseDetailId ?? null);
    lineForm.resetForm({ values: line ? toLineForm(line) : blankLine });
  }

  function submit(event) {
    setError("");
    lineForm.handleSubmit(event);
    focusFirstError(event.currentTarget);
  }

  async function saveLine(values) {
    setSaving(true);
    try {
      if (purchaseDetailId)
        await updatePurchaseLine({
          purchaseDetailId,
          ...toLinePayload(values),
        });
      else await addPurchaseLine({ purchaseMasterId, ...toLinePayload(values) });
      toast.success(purchaseDetailId ? "Item updated." : "Item added.");
      startEntry();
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
      if (toDelete.purchaseDetailId === purchaseDetailId) startEntry();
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
          onSubmit={submit}
          noValidate
          className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <SearchSelectField
            id="line-product"
            label="Product"
            required
            className="sm:col-span-2"
            placeholder="Select product"
            searchPlaceholder="Search name or SKU"
            emptyText="No product matches your search."
            options={productOptions}
            {...bindSelect(lineForm, "productId")}
            onChange={selectProduct}
          />
          <TextField
            id="line-quantity"
            label="Quantity"
            required
            type="number"
            min="0.001"
            step="0.001"
            {...bindField(lineForm, "quantity")}
          />
          <TextField
            id="line-price"
            label="Unit price"
            required
            type="number"
            min="0"
            step="0.01"
            {...bindField(lineForm, "unitPrice")}
          />
          <div className="grid grid-cols-[2fr_3fr] gap-3 sm:col-span-2">
            <TextField
              id="line-discount-percentage"
              label="Discount %"
              type="number"
              min="0"
              max="100"
              step="0.01"
              placeholder="0"
              {...bindDiscount("percentage")}
            />
            <TextField
              id="line-discount-amount"
              label="Discount amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              {...bindDiscount("amount")}
            />
            <p className="col-span-2 -mt-1.5 text-xs text-muted-foreground">
              Enter either the discount percentage or the discount amount. The
              other field updates automatically.
            </p>
          </div>
          <TextField
            id="line-tax"
            label="Tax amount"
            type="number"
            min="0"
            step="0.01"
            {...bindField(lineForm, "taxAmount")}
          />
          <TextField
            id="line-remarks"
            label="Item remarks"
            maxLength={500}
            {...bindField(lineForm, "remarks")}
          />
          <TextField
            id="line-subtotal"
            label="Subtotal"
            inputClassName={amountClass}
            value={toMoney(amounts.subTotal)}
            disabled
          />
          <TextField
            id="line-net"
            label="Amount after discount"
            inputClassName={amountClass}
            value={toMoney(amounts.subTotal - amounts.discount)}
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
            {isEntering && (
              <Button
                type="button"
                variant="outline"
                className="flex-1 px-2"
                onClick={() => startEntry()}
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
                      onClick={() => startEntry(line)}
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
