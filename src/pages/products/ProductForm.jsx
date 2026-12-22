import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ImageOff, ImagePlus, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/common/PageHeader";
import { cn } from "@/lib/utils";
import { getCatalogItems } from "@/services/catalog";
import { getApiError, getProduct, saveProduct } from "@/services/purchases";
import { getShapes } from "@/services/shapes";
import { getStones } from "@/services/stones";

const DESCRIPTION_LIMIT = 4000;

const initialForm = {
  name: "",
  sku: "",
  categoryId: "",
  subcategoryId: "",
  productTypeId: "",
  productStyleId: "",
  brandId: "",
  stoneId: "",
  shapeId: "",
  description: "",
  unitPrice: "",
  weight: "",
  images: [],
  isActive: true,
};

const emptyMasters = { categories: [], subcategories: [], types: [], styles: [], brands: [], stones: [], shapes: [] };

// The form still works without these lists, so one failing doesn't block it.
const optionalMasters = [
  { key: "subcategories", label: "subcategories", load: () => getCatalogItems("subcategories") },
  { key: "styles", label: "styles", load: () => getCatalogItems("styles") },
  { key: "brands", label: "brands", load: () => getCatalogItems("brands") },
  { key: "stones", label: "stones", load: getStones },
  { key: "shapes", label: "shapes", load: getShapes },
];

const toId = (value) => (value ? String(value) : "");
const toNumberOrNull = (value) => (value ? Number(value) : null);
const splitLinks = (text) => text.split(/\r?\n/).map((link) => link.trim()).filter(Boolean);
const mergeLinks = (links, text) => [...new Set([...links, ...splitLinks(text)])];

function toForm(product) {
  return {
    name: product.name || "",
    sku: product.sku || "",
    categoryId: toId(product.categoryId),
    subcategoryId: toId(product.subcategoryId),
    productTypeId: toId(product.productTypeId),
    productStyleId: toId(product.productStyleId),
    brandId: toId(product.brandId),
    stoneId: toId(product.stoneId),
    shapeId: toId(product.shapeId),
    description: product.description || "",
    unitPrice: String(product.price ?? product.unitPrice ?? ""),
    weight: String(product.weight ?? ""),
    images: product.images || [],
    isActive: product.isActive ?? true,
  };
}

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter a product name.";
  if (!form.sku.trim()) errors.sku = "Enter a SKU.";
  if (!form.categoryId) errors.categoryId = "Choose a category.";
  if (!form.productTypeId) errors.productTypeId = "Choose a product type.";
  if (form.unitPrice === "") errors.unitPrice = "Enter a price.";
  else if (!(Number(form.unitPrice) >= 0)) errors.unitPrice = "Price can't be negative.";
  if (form.weight !== "" && !(Number(form.weight) >= 0)) errors.weight = "Weight can't be negative.";
  return errors;
}

// Lists selectable items, plus the saved choice if it has since become unavailable.
function buildOptions(items, selectedId, savedName, { isAvailable = (item) => item.isActive, getLabel = (item) => item.name } = {}) {
  const options = items
    .filter(isAvailable)
    .map((item) => ({ value: String(item.id), label: getLabel(item) }));

  if (selectedId && !options.some((option) => option.value === selectedId)) {
    const item = items.find((candidate) => String(candidate.id) === selectedId);
    options.unshift({
      value: selectedId,
      label: item ? `${getLabel(item)} (unavailable)` : savedName || "Current selection",
    });
  }
  return options;
}

function Field({ id, label, required, error, hint, className, children }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-0.5 text-destructive" aria-hidden="true">*</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

const invalidClass = "border-destructive focus:border-destructive focus:ring-destructive/20 focus-visible:border-destructive focus-visible:ring-destructive/20";

const invalidProps = (id, error) =>
  error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

function TextField({ id, label, required, error, hint, className, prefix, suffix, ...props }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
        )}
        <Input
          id={id}
          aria-required={required}
          className={cn(prefix && "pl-7", suffix && "pr-8", error && invalidClass)}
          {...invalidProps(id, error)}
          {...props}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{suffix}</span>
        )}
      </div>
    </Field>
  );
}

function SelectField({ id, label, required, error, hint, placeholder, value, onChange, options, disabled }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <Select
        value={value || (required ? "" : "none")}
        onValueChange={(next) => onChange(next === "none" ? "" : next)}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          aria-required={required}
          className={cn("[&>span]:truncate", error && invalidClass)}
          {...invalidProps(id, error)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {!required && <SelectItem value="none">None</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function Section({ title, description, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2">{children}</CardContent>
    </Card>
  );
}

function ImagePreview({ source, className }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("flex items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground", className)}>
      {failed ? (
        <ImageOff className="h-5 w-5" aria-label="Image couldn't be loaded" />
      ) : (
        <img src={source} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      )}
    </div>
  );
}

function ImagesCard({ images, onChange, draft, onDraftChange }) {
  function add(text) {
    onChange(mergeLinks(images, text));
    onDraftChange("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Images</CardTitle>
        <CardDescription>The main image is shown in the product list.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {images.length === 0 ? (
          <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/40 px-4 text-center">
            <ImagePlus className="h-7 w-7 text-gold-deep opacity-70" />
            <p className="mt-3 text-sm font-medium">No images yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Paste an image link below to add one.</p>
          </div>
        ) : (
          <>
            <ImagePreview key={images[0]} source={images[0]} className="aspect-[4/3] w-full" />
            <ul className="space-y-1">
              {images.map((image, index) => (
                <li key={image} className="flex items-center gap-3 rounded-lg py-1">
                  <ImagePreview source={image} className="h-10 w-10 shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={image}>{image}</span>
                  {index === 0 ? (
                    <Badge variant="gold">Main</Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Make main image"
                      aria-label={`Make image ${index + 1} the main image`}
                      className="text-muted-foreground"
                      onClick={() => onChange([image, ...images.filter((item) => item !== image)])}
                    >
                      <Star />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Remove"
                    aria-label={`Remove image ${index + 1}`}
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onChange(images.filter((item) => item !== image))}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="space-y-2">
          <Label htmlFor="image-link">Image link</Label>
          <div className="flex gap-2">
            <Input
              id="image-link"
              placeholder="https://…"
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                add(draft);
              }}
              onPaste={(event) => {
                const text = event.clipboardData.getData("text");
                if (splitLinks(text).length < 2) return;
                event.preventDefault();
                add(text);
              }}
            />
            <Button type="button" variant="outline" disabled={!draft.trim()} onClick={() => add(draft)}>
              <Plus /> Add
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">To add several at once, paste one link per line.</p>
        </div>
      </CardContent>
    </Card>
  );
}

function FormSkeleton() {
  return (
    <div role="status" className="grid gap-5 xl:grid-cols-3">
      <span className="sr-only">Loading product form</span>
      <div className="space-y-5 xl:col-span-2">
        {[0, 1].map((card) => (
          <Card key={card} className="grid animate-pulse gap-5 p-5 motion-reduce:animate-none sm:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="space-y-2">
                <div className="h-3.5 w-24 rounded bg-muted" />
                <div className="h-9 rounded-md bg-muted" />
              </div>
            ))}
          </Card>
        ))}
      </div>
      <Card className="animate-pulse p-5 motion-reduce:animate-none"><div className="aspect-[4/3] rounded-lg bg-muted" /></Card>
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [form, setForm] = useState(initialForm);
  const [savedForm, setSavedForm] = useState(initialForm);
  const [product, setProduct] = useState(null);
  const [masters, setMasters] = useState(emptyMasters);
  const [missingLists, setMissingLists] = useState([]);
  const [imageDraft, setImageDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [discardOpen, setDiscardOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    Promise.all([
      getCatalogItems("categories"),
      getCatalogItems("product-types"),
      id ? getProduct(id, true) : Promise.resolve(null),
      Promise.allSettled(optionalMasters.map(({ load }) => load())),
    ])
      .then(([categories, types, loadedProduct, optional]) => {
        if (!active) return;
        const nextMasters = { ...emptyMasters, categories, types };
        optional.forEach((result, index) => {
          if (result.status === "fulfilled") nextMasters[optionalMasters[index].key] = result.value || [];
        });
        const nextForm = loadedProduct ? toForm(loadedProduct) : initialForm;
        setMasters(nextMasters);
        setMissingLists(optionalMasters.filter((_, index) => optional[index].status === "rejected").map(({ label }) => label));
        setProduct(loadedProduct);
        setForm(nextForm);
        setSavedForm(nextForm);
        setImageDraft("");
        setShowErrors(false);
        setSaveError("");
      })
      .catch((requestError) => active && setLoadError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id, attempt]);

  const isDirty = Boolean(imageDraft.trim()) || JSON.stringify(form) !== JSON.stringify(savedForm);
  const errors = showErrors ? validate(form) : {};

  // Browser warning when closing or reloading the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const bind = (field) => ({
    value: form[field],
    error: errors[field],
    onChange: (event) => update(field, event.target.value),
  });

  const bindSelect = (field) => ({
    value: form[field],
    error: errors[field],
    onChange: (value) => update(field, value),
  });

  function leave() {
    if (isDirty) setDiscardOpen(true);
    else navigate("/products");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSaveError("");
    setShowErrors(true);
    if (Object.keys(validate(form)).length > 0) {
      // Wait for the error states to render, then move to the first one.
      requestAnimationFrame(() => formRef.current?.querySelector("[aria-invalid=true]")?.focus());
      return;
    }

    setSaving(true);
    try {
      await saveProduct({
        name: form.name.trim(),
        sku: form.sku.trim(),
        categoryId: Number(form.categoryId),
        subcategoryId: toNumberOrNull(form.subcategoryId),
        productTypeId: Number(form.productTypeId),
        productStyleId: toNumberOrNull(form.productStyleId),
        brandId: toNumberOrNull(form.brandId),
        stoneId: toNumberOrNull(form.stoneId),
        shapeId: toNumberOrNull(form.shapeId),
        description: form.description.trim() || null,
        price: Number(form.unitPrice),
        weight: Number(form.weight || 0),
        images: mergeLinks(form.images, imageDraft),
        isActive: form.isActive,
      }, id);
      toast.success(id ? "Product updated." : "Product created. Initial stock is zero.");
      navigate("/products");
    } catch (requestError) {
      setSaveError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  const header = (
    <>
      <button
        type="button"
        onClick={leave}
        className="mb-3 flex items-center gap-1.5 rounded text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </button>
      <PageHeader
        title={id ? "Edit product" : "Add product"}
        subtitle={product ? `${product.name} · ${product.sku}` : id ? undefined : "Fields marked * are required."}
      />
    </>
  );

  if (loading) return <div>{header}<FormSkeleton /></div>;

  if (loadError) {
    return (
      <div>
        {header}
        <Card role="alert" className="flex flex-col items-center px-6 py-16 text-center">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="mt-4 font-medium">Couldn't load the product form</p>
          <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
          <Button variant="outline" className="mt-5" onClick={() => setAttempt((count) => count + 1)}>Try again</Button>
        </Card>
      </div>
    );
  }

  const subcategories = masters.subcategories.filter((item) => String(item.categoryId) === form.categoryId);

  return (
    <div>
      {header}
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        {missingLists.length > 0 && (
          <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">
            <span>Couldn't load {missingLists.join(", ")}. You can still save, and existing choices are kept.</span>
          </div>
        )}

        <div className="grid items-start gap-5 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            <Section title="Basic details">
              <TextField id="name" label="Product name" required maxLength={200} className="sm:col-span-2" placeholder="Rose gold solitaire ring" {...bind("name")} />
              <TextField id="sku" label="SKU" required maxLength={100} placeholder="RGS-101" hint="A unique code for this product." {...bind("sku")} />
              <SelectField id="brand" label="Brand" options={buildOptions(masters.brands, form.brandId, product?.brand)} {...bindSelect("brandId")} />
              <Field
                id="description"
                label="Description"
                hint={`${form.description.length.toLocaleString("en-IN")} of ${DESCRIPTION_LIMIT.toLocaleString("en-IN")} characters`}
                className="sm:col-span-2"
              >
                <Textarea
                  id="description"
                  maxLength={DESCRIPTION_LIMIT}
                  className="min-h-[110px]"
                  value={form.description}
                  onChange={(event) => update("description", event.target.value)}
                />
              </Field>
            </Section>

            <Section title="Classification" description="Where the product appears in your catalog.">
              <SelectField
                id="category"
                label="Category"
                required
                placeholder="Choose a category"
                options={buildOptions(masters.categories, form.categoryId, product?.category)}
                {...bindSelect("categoryId")}
                onChange={(value) => setForm((current) => ({ ...current, categoryId: value, subcategoryId: "" }))}
              />
              <SelectField
                id="subcategory"
                label="Subcategory"
                hint={!form.categoryId ? "Choose a category first." : undefined}
                disabled={!form.categoryId}
                options={buildOptions(subcategories, form.subcategoryId, product?.subcategory)}
                {...bindSelect("subcategoryId")}
              />
              <SelectField
                id="type"
                label="Product type"
                required
                placeholder="Choose a product type"
                options={buildOptions(masters.types, form.productTypeId, product?.productType)}
                {...bindSelect("productTypeId")}
              />
              <SelectField id="style" label="Product style" options={buildOptions(masters.styles, form.productStyleId, product?.productStyle)} {...bindSelect("productStyleId")} />
            </Section>

            <Section title="Price, weight and stone">
              <TextField id="price" label="Price" required type="number" inputMode="decimal" min="0" step="0.01" prefix="₹" {...bind("unitPrice")} />
              <TextField id="weight" label="Weight" type="number" inputMode="decimal" min="0" step="0.001" suffix="g" {...bind("weight")} />
              <SelectField
                id="stone"
                label="Stone"
                options={buildOptions(masters.stones, form.stoneId, product?.stoneName, {
                  isAvailable: (item) => item.isAvailable,
                  getLabel: (item) => `${item.stoneType} · ${item.stockId}`,
                })}
                {...bindSelect("stoneId")}
              />
              <SelectField
                id="shape"
                label="Shape"
                options={buildOptions(masters.shapes, form.shapeId, product?.shapeName, { isAvailable: () => true })}
                {...bindSelect("shapeId")}
              />
            </Section>
          </div>

          <div className="space-y-5">
            <ImagesCard
              images={form.images}
              onChange={(images) => update("images", images)}
              draft={imageDraft}
              onDraftChange={setImageDraft}
            />

            <Card>
              <CardHeader>
                <CardTitle>Availability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label htmlFor="active">Active</Label>
                    <p className="mt-1.5 text-xs text-muted-foreground">Inactive products are hidden from purchase forms.</p>
                  </div>
                  <Switch id="active" checked={form.isActive} onCheckedChange={(checked) => update("isActive", checked)} />
                </div>
                <div className="border-t border-border pt-4 text-sm">
                  <p className="flex justify-between gap-4 font-medium">
                    <span>Stock</span>
                    <span className="tabular-nums">{product?.stockQuantity ?? 0}</span>
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">Stock changes through purchases and purchase returns.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 mt-5 border-t border-border bg-card/95 px-4 py-3 backdrop-blur sm:mx-0 sm:mb-4 sm:rounded-xl sm:border sm:px-5 sm:shadow-panel">
          {saveError && (
            <p role="alert" className="mb-3 rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{saveError}</p>
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="hidden text-sm text-muted-foreground sm:block" aria-live="polite">
              {Object.keys(errors).length > 0
                ? <span className="text-destructive">Check the highlighted fields.</span>
                : isDirty ? "Unsaved changes" : id ? "No changes yet" : ""}
            </p>
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="outline" onClick={leave} disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving || (Boolean(id) && !isDirty)}>
                {saving ? "Saving…" : id ? "Save changes" : "Add product"}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Discard your changes?</DialogTitle>
            <DialogDescription>What you've entered hasn't been saved and will be lost.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => setDiscardOpen(false)}>Keep editing</Button>
            <Button variant="destructive" onClick={() => navigate("/products")}>Discard</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
