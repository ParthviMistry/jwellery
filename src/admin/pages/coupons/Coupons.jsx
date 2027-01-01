import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { useFormik } from "formik";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import FormDialog from "@/components/common/FormDialog";
import { DateField, SelectField, SwitchField, TextField } from "@/components/common/FormField";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { useTableList } from "@/hooks/useTableList";
import { bindField, bindSelect, validateFields } from "@/lib/form";
import { formatDate } from "@/lib/utils";
import { createCoupon, deleteCoupon, getCoupons, updateCoupon } from "@/services/coupons";

// The server works the status out from the dates and the active switch.
const statusVariants = { Active: "success", Scheduled: "warning", Paused: "secondary", Expired: "destructive" };

const discountTypes = [
  { value: "Percentage", label: "Percentage" },
  { value: "Flat", label: "Flat amount" },
];

const getToday = () => format(new Date(), "yyyy-MM-dd");

// Dates are calendar days. Read them as local so they never shift by a day.
const formatDay = (day) => formatDate(`${day}T00:00:00`);

// Shows paise when there are any, so an offer of ₹99.50 never reads as ₹100.
const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);

function getOffer({ discountType, discountValue, maxDiscount }) {
  if (discountType === "Flat") return `${formatAmount(discountValue)} off`;
  return `${discountValue}% off${maxDiscount ? `, up to ${formatAmount(maxDiscount)}` : ""}`;
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    toast.success(`${code} copied`);
  } catch {
    toast.error("Couldn't copy. Your browser blocked clipboard access.");
  }
}

const columns = [
  {
    id: "code",
    name: "Code",
    render: (coupon) => (
      <button
        type="button"
        className="flex items-center gap-1.5 rounded font-medium hover:text-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        onClick={() => copyCode(coupon.code)}
        title="Copy code"
      >
        {coupon.code} <Copy aria-hidden="true" className="h-3 w-3 text-muted-foreground" />
      </button>
    ),
  },
  { id: "offer", name: "Offer", value: getOffer },
  {
    id: "minOrderAmount",
    name: "Minimum order",
    align: "right",
    render: (coupon) => (coupon.minOrderAmount ? formatAmount(coupon.minOrderAmount) : "—"),
  },
  {
    id: "usedCount",
    name: "Used",
    align: "right",
    render: (coupon) => `${coupon.usedCount}${coupon.usageLimit ? ` of ${coupon.usageLimit}` : ""}`,
  },
  { id: "startDate", name: "Valid from", render: (coupon) => formatDay(coupon.startDate) },
  { id: "expiryDate", name: "Valid to", render: (coupon) => formatDay(coupon.expiryDate) },
  {
    id: "status",
    name: "Status",
    render: (coupon) => <Badge variant={statusVariants[coupon.status]}>{coupon.status}</Badge>,
  },
];

const filters = [
  { id: "type", label: "Type", value: (coupon) => coupon.discountType, options: discountTypes.map(({ value }) => value) },
  { id: "status", label: "Status", value: (coupon) => coupon.status, options: Object.keys(statusVariants) },
];

const getFormValues = (coupon) => ({
  code: coupon?.code ?? "",
  discountType: coupon?.discountType ?? "Percentage",
  discountValue: coupon?.discountValue ?? "",
  maxDiscount: coupon?.maxDiscount ?? "",
  minOrderAmount: coupon?.minOrderAmount || "",
  startDate: coupon?.startDate ?? getToday(),
  expiryDate: coupon?.expiryDate ?? "",
  usageLimit: coupon?.usageLimit ?? "",
  isActive: coupon?.isActive ?? true,
});

function validate(values, isNew) {
  const isPercentage = values.discountType === "Percentage";
  const errors = validateFields(
    [
      { key: "code", label: "Coupon code", required: true },
      { key: "discountValue", label: "Discount", required: true, type: "number" },
      { key: "minOrderAmount", label: "Minimum order", type: "number" },
      { key: "startDate", label: "Start date", required: true },
      { key: "expiryDate", label: "Expiry date", required: true },
    ],
    values,
  );
  const isBelow = (value, minimum) => value !== "" && Number(value) < minimum;

  if (!errors.code && !/^[a-z0-9_-]+$/i.test(values.code.trim()))
    errors.code = "Use only letters, numbers, hyphens and underscores.";
  if (!errors.discountValue && isBelow(values.discountValue, 0.01))
    errors.discountValue = "Discount must be more than 0.";
  if (isPercentage && Number(values.discountValue) > 100)
    errors.discountValue = "Percent off can't be more than 100.";
  if (isPercentage && isBelow(values.maxDiscount, 0.01))
    errors.maxDiscount = "Maximum discount must be more than 0.";
  if (values.usageLimit !== "" && !(Number.isInteger(Number(values.usageLimit)) && Number(values.usageLimit) > 0))
    errors.usageLimit = "Usage limit must be a whole number, 1 or more.";
  if (!errors.expiryDate && values.expiryDate < values.startDate)
    errors.expiryDate = "Expiry date can't be before the start date.";
  else if (!errors.expiryDate && isNew && values.expiryDate < getToday())
    errors.expiryDate = "Expiry date can't be in the past.";
  return errors;
}

const toNumberOrNull = (value) => (value === "" ? null : Number(value));

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const firstInputRef = useRef(null);
  const list = useTableList({ rows: coupons, columns, filters });

  const formik = useFormik({
    initialValues: getFormValues(),
    validate: (values) => validate(values, !selected),
    onSubmit: save,
  });
  const isPercentage = formik.values.discountType === "Percentage";

  async function loadCoupons() {
    setLoading(true);
    setLoadError("");
    try {
      setCoupons(await getCoupons());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCoupons();
  }, []);

  function openForm(coupon = null) {
    setSelected(coupon);
    setSaveError("");
    formik.resetForm({ values: getFormValues(coupon) });
    setDialogOpen(true);
  }

  async function save(values) {
    const payload = {
      code: values.code.trim(),
      discountType: values.discountType,
      discountValue: Number(values.discountValue),
      maxDiscount: isPercentage ? toNumberOrNull(values.maxDiscount) : null,
      minOrderAmount: Number(values.minOrderAmount),
      startDate: values.startDate,
      expiryDate: values.expiryDate,
      usageLimit: toNumberOrNull(values.usageLimit),
      isActive: values.isActive,
    };

    setSaving(true);
    setSaveError("");
    try {
      const saved = selected
        ? await updateCoupon(selected.id, payload)
        : await createCoupon(payload);
      setCoupons((current) =>
        selected
          ? current.map((coupon) => (coupon.id === saved.id ? saved : coupon))
          : [saved, ...current],
      );
      setDialogOpen(false);
      toast.success(`${saved.code} ${selected ? "updated" : "added"}.`);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteCoupon(toDelete.id);
      setCoupons((current) => current.filter((coupon) => coupon.id !== toDelete.id));
      setToDelete(null);
      toast.success(`${toDelete.code} deleted.`);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Coupons"
        subtitle="Discount codes for your storefront."
        action={
          <ListActions
            list={list}
            exportName="coupons"
            addLabel="Add coupon"
            onAdd={() => openForm()}
            addDisabled={loading}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search coupons"
        loading={loading}
        error={loadError}
        onRetry={loadCoupons}
        actions={(coupon) => ({
          name: coupon.code,
          edit: () => openForm(coupon),
          onDelete: () => {
            setDeleteError("");
            setToDelete(coupon);
          },
        })}
      />

      <FormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={selected ? "Edit coupon" : "Add coupon"}
        description="The discount applies to the whole bag, one coupon per order."
        onSubmit={formik.handleSubmit}
        submitLabel="Save coupon"
        saving={saving}
        error={saveError}
        initialFocusRef={firstInputRef}
      >
        <TextField
          ref={firstInputRef}
          id="coupon-code"
          label="Coupon code"
          required
          maxLength={30}
          placeholder="SUMMER20"
          inputClassName="uppercase placeholder:normal-case"
          disabled={saving}
          {...bindField(formik, "code")}
        />
        <SelectField
          id="coupon-type"
          label="Discount type"
          required
          options={discountTypes}
          disabled={saving}
          {...bindSelect(formik, "discountType")}
        />
        <TextField
          id="coupon-value"
          label={isPercentage ? "Percent off" : "Amount off (₹)"}
          required
          type="number"
          min="0"
          step="any"
          className={isPercentage ? undefined : "md:col-span-2"}
          disabled={saving}
          {...bindField(formik, "discountValue")}
        />
        {isPercentage && (
          <TextField
            id="coupon-max-discount"
            label="Maximum discount (₹)"
            type="number"
            min="0"
            step="any"
            placeholder="No maximum"
            disabled={saving}
            {...bindField(formik, "maxDiscount")}
          />
        )}
        <DateField
          id="coupon-start"
          label="Start date"
          required
          disabled={saving}
          {...bindSelect(formik, "startDate")}
        />
        <DateField
          id="coupon-expiry"
          label="Expiry date"
          required
          hint="Valid until the end of this day, India time."
          min={formik.values.startDate}
          disabled={saving}
          {...bindSelect(formik, "expiryDate")}
        />
        <TextField
          id="coupon-min-order"
          label="Minimum order (₹)"
          type="number"
          min="0"
          step="any"
          placeholder="No minimum"
          disabled={saving}
          {...bindField(formik, "minOrderAmount")}
        />
        <TextField
          id="coupon-usage-limit"
          label="Usage limit"
          type="number"
          min="1"
          placeholder="No limit"
          hint="Saved now, applied once orders are connected."
          disabled={saving}
          {...bindField(formik, "usageLimit")}
        />
        <SwitchField
          id="coupon-active"
          label="Active"
          hint="Turn off to pause the coupon."
          className="md:col-span-2"
          disabled={saving}
          checked={formik.values.isActive}
          onChange={(checked) => formik.setFieldValue("isActive", checked)}
        />
      </FormDialog>

      <DeleteDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        itemName="coupon"
        description={`${toDelete?.code} will stop working for customers.`}
        confirmDisabled={deleting}
        error={deleteError}
      />
    </div>
  );
}
