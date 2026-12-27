import React, { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, TextField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { coupons as initialCoupons } from "@/data/mockData";
import { useTableList } from "@/hooks/useTableList";
import { validateFields } from "@/lib/form";
import { formatDate, formatCurrency } from "@/lib/utils";

const emptyForm = { code: "", type: "Percentage", value: "", minOrder: "", expiry: "" };
const statusVariants = { Active: "success", Expired: "destructive", Paused: "secondary" };

const getOffer = (coupon) =>
  coupon.type === "Percentage" ? `${coupon.value}% off` : `${formatCurrency(coupon.value)} off`;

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
    id: "minOrder",
    name: "Minimum order",
    align: "right",
    render: (coupon) => (coupon.minOrder ? formatCurrency(coupon.minOrder) : "—"),
  },
  {
    id: "uses",
    name: "Used",
    align: "right",
    render: (coupon) => `${coupon.uses}${coupon.limit ? ` of ${coupon.limit}` : ""}`,
  },
  { id: "expiry", name: "Valid to", render: (coupon) => (coupon.expiry ? formatDate(coupon.expiry) : "—") },
  { id: "status", name: "Status", render: (coupon) => <Badge variant={statusVariants[coupon.status]}>{coupon.status}</Badge> },
];

const filters = [
  { id: "type", label: "Type", value: (coupon) => coupon.type, options: ["Percentage", "Flat"] },
  { id: "status", label: "Status", value: (coupon) => coupon.status, options: Object.keys(statusVariants) },
];

export default function Coupons() {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [couponToDelete, setCouponToDelete] = useState(null);
  const list = useTableList({ rows: coupons, columns, filters });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function openForm(coupon) {
    setEditing(coupon);
    setErrors({});
    setForm(coupon
      ? { code: coupon.code, type: coupon.type, value: coupon.value, minOrder: coupon.minOrder || "", expiry: coupon.expiry }
      : emptyForm);
    setOpen(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const fieldErrors = validateFields(
      [
        { key: "code", label: "Coupon code", required: true },
        { key: "value", label: "Discount", required: true, type: "number" },
        { key: "minOrder", label: "Minimum order", type: "number" },
        { key: "expiry", label: "Expiry date", required: true },
      ],
      form,
    );
    if (form.type === "Percentage" && Number(form.value) > 100) fieldErrors.value = "Percent off can't be more than 100.";
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    const details = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      expiry: form.expiry,
    };
    setCoupons((prev) => editing
      ? prev.map((coupon) => (coupon.id === editing.id ? { ...coupon, ...details } : coupon))
      : [{ id: `CPN-${Date.now()}`, ...details, uses: 0, limit: null, status: "Active" }, ...prev]);
    toast.success(`${details.code} ${editing ? "updated" : "created"}`);
    setOpen(false);
  }

  function handleDelete() {
    setCoupons((prev) => prev.filter((coupon) => coupon.id !== couponToDelete.id));
    toast.success(`${couponToDelete.code} deleted`);
    setCouponToDelete(null);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Coupons"
        subtitle="Discount codes for your storefront."
        action={<ListActions list={list} exportName="coupons" addLabel="Add coupon" onAdd={() => openForm(null)} />}
      />

      <DataTable
        list={list}
        searchPlaceholder="Search coupons"
        actions={(coupon) => ({
          name: coupon.code,
          edit: () => openForm(coupon),
          onDelete: () => setCouponToDelete(coupon),
        })}
      />

      <FormDialog
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit coupon" : "Add coupon"}
        description="Set the discount, minimum order and expiry date."
        onSubmit={handleSave}
        submitLabel="Save coupon"
      >
        <TextField id="code" label="Coupon code" required className="md:col-span-2" placeholder="SUMMER20" error={errors.code} value={form.code} onChange={(e) => update("code", e.target.value)} />
        <SelectField
          id="type"
          label="Discount type"
          required
          options={[{ value: "Percentage", label: "Percentage" }, { value: "Flat", label: "Flat amount" }]}
          value={form.type}
          onChange={(value) => update("type", value)}
        />
        <TextField
          id="value"
          label={form.type === "Percentage" ? "Percent off" : "Amount off (₹)"}
          required
          type="number"
          min="0"
          error={errors.value}
          value={form.value}
          onChange={(e) => update("value", e.target.value)}
        />
        <TextField id="minOrder" label="Minimum order (₹)" type="number" min="0" error={errors.minOrder} value={form.minOrder} onChange={(e) => update("minOrder", e.target.value)} />
        <TextField id="expiry" label="Expiry date" required type="date" error={errors.expiry} value={form.expiry} onChange={(e) => update("expiry", e.target.value)} />
      </FormDialog>

      <DeleteDialog
        open={Boolean(couponToDelete)}
        onOpenChange={(next) => !next && setCouponToDelete(null)}
        onConfirm={handleDelete}
        itemName="coupon"
      />
    </div>
  );
}
