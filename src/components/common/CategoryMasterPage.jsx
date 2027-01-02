import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import FormDialog from "@/components/common/FormDialog";
import ImageField from "@/components/common/ImageField";
import { SelectField, SwitchField, TextField, TextareaField } from "@/components/common/FormField";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import { useTableList } from "@/hooks/useTableList";
import { validateFields } from "@/lib/form";
import { getImageLinkError } from "@/lib/images";
import { cn } from "@/lib/utils";
import { deleteCategoryItem, getCategoryItems, saveCategoryItem } from "@/services/categories";
import { getApiError, getProducts } from "@/services/purchases";
import { uploadImage } from "@/services/uploads";
import { statusFilter } from "@/utils/constant";

const emptyForm = { name: "", description: "", image: "", logo: "", website: "", categoryId: "", isActive: true };

const isImageField = (field) => ["image", "logo"].includes(field.key);

// Which product field names the record, so each screen can show how many products use it.
const productFields = {
  categories: "category",
  subcategories: "subcategory",
  "product-types": "productType",
  styles: "productStyle",
  brands: "brand",
};

function ProductCountCard({ records }) {
  const largest = [...records].filter((record) => record.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount)
    .slice(0, 8);
  if (largest.length === 0) return null;

  return (
    <Card>
      <CardHeader><CardTitle>Products in each</CardTitle></CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {largest.map((record) => (
            <li key={record.id} className="grid h-8 grid-cols-[minmax(0,6.5rem)_1fr_2rem] items-center gap-3 text-[13px]">
              <span className="truncate" title={record.name}>{record.name}</span>
              <span
                aria-hidden="true"
                className="h-3.5 min-w-0.5 rounded-r bg-primary"
                style={{ width: `${(record.productCount / largest[0].productCount) * 100}%` }}
              />
              <span className="text-right font-semibold tabular-nums">{record.productCount}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function CategoryMasterPage({ resource, title, subtitle, fields = [] }) {
  const [records, setRecords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  async function loadRecords() {
    setLoading(true);
    setLoadError("");
    try {
      const [items, categoryItems] = await Promise.all([
        getCategoryItems(resource),
        resource === "subcategories" ? getCategoryItems("categories") : Promise.resolve([]),
      ]);
      setRecords(items);
      setCategories(categoryItems);
    } catch (requestError) {
      setLoadError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, [resource]);

  // Product counts are an extra, so the list still works when they can't be loaded.
  useEffect(() => {
    let active = true;
    getProducts(undefined, true)
      .then((items) => active && setProducts(items))
      .catch(() => active && setProducts(null));
    return () => { active = false; };
  }, []);

  const productField = productFields[resource];
  const rows = products
    ? records.map((record) => ({
        ...record,
        productCount: products.filter(
          (product) =>
            product[productField] === record.name &&
            // Two categories can have a subcategory with the same name.
            (resource !== "subcategories" || !record.categoryName || product.category === record.categoryName),
        ).length,
      }))
    : records;

  const formFields = fields.filter((field) => field.form !== false);
  const shownFields = fields.filter((field) => field.list !== false);
  const imageField = formFields.find(isImageField);
  const nameField = shownFields.find((field) => field.key === "name");
  const list = useTableList({
    rows,
    columns: [
      ...shownFields.filter(isImageField).map((field) => ({
        key: field.key,
        title: "Image",
        image: true,
        render: (record) => <ProductThumbnail product={{ images: [record[field.key] || record.image].filter(Boolean) }} />,
      })),
      { key: "name", title: nameField.label, primary: true },
      ...shownFields
        .filter((field) => field !== nameField && !isImageField(field))
        .map((field) => ({ key: field.key, title: field.label })),
      ...(products ? [{ key: "productCount", title: "Products" }] : []),
    ],
    filters: [
      ...(resource === "subcategories"
        ? [{ id: "category", label: "Category", value: (record) => record.categoryName }]
        : []),
      statusFilter,
    ],
  });
  const showCounts = Boolean(products) && !loading && !loadError && rows.some((record) => record.productCount > 0);

  function openCreate() {
    setSelected(null);
    setForm({ ...emptyForm, categoryId: categories[0] ? String(categories[0].id) : "" });
    setError("");
    setFieldErrors({});
    setDialogOpen(true);
  }

  function openEdit(record) {
    setSelected(record);
    setForm({
      ...emptyForm,
      ...record,
      image: record.image || "",
      logo: record.logo || "",
      website: record.website || "",
      categoryId: record.categoryId ? String(record.categoryId) : "",
      isActive: record.isActive ?? true,
    });
    setError("");
    setFieldErrors({});
    setDialogOpen(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    const errors = validateFields(formFields, form);
    const imageError = imageField && getImageLinkError(form[imageField.key]);
    if (imageError) errors[imageField.key] = imageError;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setError("");
    try {
      let image = imageField ? form[imageField.key] : "";
      if (image instanceof File) {
        image = await uploadImage(image, resource);
        // If saving fails below, trying again doesn't upload the image twice.
        update(imageField.key, image);
      }
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        // Brands return their logo as "image" too. Sending both would bring a removed logo back.
        ...(imageField && { [imageField.key]: image || null }),
        website: form.website.trim() || null,
        categoryId: resource === "subcategories" ? Number(form.categoryId) : null,
        isActive: Boolean(form.isActive),
      };
      const saved = await saveCategoryItem(resource, payload, selected?.id);
      setRecords((current) => selected
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setDialogOpen(false);
      toast.success(`${title} ${selected ? "updated" : "created"}.`);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteCategoryItem(resource, toDelete.id);
      setRecords((current) => current.filter((item) => item.id !== toDelete.id));
      setToDelete(null);
      toast.success(`${title} deleted.`);
    } catch (requestError) {
      setDeleteError(getApiError(requestError));
    } finally {
      setDeleting(false);
    }
  }

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  }

  function renderField(field) {
    const props = {
      id: field.key,
      label: field.label,
      required: field.required,
      error: fieldErrors[field.key],
      className: field.fullWidth ? "md:col-span-2" : undefined,
      value: form[field.key] || "",
    };
    if (field.key === "categoryId") {
      return (
        <SelectField
          key={field.key}
          {...props}
          placeholder="Choose a category"
          options={categories
            .filter((item) => item.isActive || String(item.id) === form.categoryId)
            .map((item) => ({ value: String(item.id), label: item.name }))}
          onChange={(value) => update(field.key, value)}
        />
      );
    }
    if (isImageField(field)) {
      return (
        <ImageField
          key={field.key}
          id={field.key}
          label={field.label}
          className="md:col-span-2"
          disabled={saving}
          value={form[field.key]}
          error={fieldErrors[field.key]}
          onChange={(image) => update(field.key, image)}
        />
      );
    }
    const onChange = (event) => update(field.key, event.target.value);
    if (field.key === "description") {
      return <TextareaField key={field.key} {...props} maxLength={1000} onChange={onChange} />;
    }
    return <TextField key={field.key} {...props} type={field.type || "text"} maxLength={field.maxLength} onChange={onChange} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <ListActions
            list={list}
            exportName={resource}
            addLabel={`Add ${title.toLowerCase()}`}
            onAdd={openCreate}
            addDisabled={loading}
          />
        }
      />
      <div className={cn("grid items-start gap-4", showCounts && "xl:grid-cols-[minmax(0,1fr)_300px]")}>
        <DataTable
          list={list}
          searchPlaceholder={`Search ${title.toLowerCase()}`}
          loading={loading}
          error={loadError}
          onRetry={loadRecords}
          onEdit={openEdit}
          onDelete={(record) => {
            setToDelete(record);
            setDeleteError("");
          }}
        />
        {showCounts && <ProductCountCard records={rows} />}
      </div>

      <FormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={`${selected ? "Edit" : "Add"} ${title.toLowerCase()}`}
        description="Enter the catalog details and status."
        onSubmit={handleSave}
        saving={saving}
        error={error}
      >
        {formFields.map(renderField)}
        <SwitchField
          id="isActive"
          label="Active"
          hint="Inactive items cannot be selected for new products."
          className="md:col-span-2"
          checked={Boolean(form.isActive)}
          onChange={(checked) => update("isActive", checked)}
        />
      </FormDialog>

      <DeleteDialog open={Boolean(toDelete)} onOpenChange={(open) => { if (!deleting && !open) { setToDelete(null); setDeleteError(""); } }} onConfirm={handleDelete} itemName={title.toLowerCase()} description="This item will be deactivated. Items linked to products cannot be deleted." confirmDisabled={deleting} error={deleteError} />
    </div>
  );
}
