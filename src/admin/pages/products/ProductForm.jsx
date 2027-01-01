import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, CircleAlert, ImageOff, ImagePlus, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Field, SelectField, SwitchField, TextField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import { focusFirstError } from "@/lib/form";
import { cn, formatCurrency } from "@/lib/utils";
import { getCategoryItems } from "@/services/categories";
import { getMetals } from "@/services/metals";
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
  metalTypeId: "",
  metalColorId: "",
  metalCaratId: "",
  description: "",
  unitPrice: "",
  weight: "",
  images: [],
  isActive: true,
};

const emptyMasters = { categories: [], subcategories: [], types: [], styles: [], brands: [], stones: [], shapes: [], metalTypes: [], metalColors: [], metalCarats: [] };

// The form still works without these lists, so one failing doesn't block it.
const optionalMasters = [
  { key: "subcategories", label: "subcategories", load: () => getCategoryItems("subcategories") },
  { key: "styles", label: "styles", load: () => getCategoryItems("styles") },
  { key: "brands", label: "brands", load: () => getCategoryItems("brands") },
  { key: "stones", label: "stones", load: getStones },
  { key: "shapes", label: "shapes", load: getShapes },
  { key: "metalTypes", label: "metal types", load: () => getMetals("types") },
  { key: "metalColors", label: "metal colors", load: () => getMetals("colors") },
  { key: "metalCarats", label: "metal carats", load: () => getMetals("carats") },
];

const getCaratLabel = (item) => `${item.name} · ${item.purity}`;
const getCaratHint = (metalTypeId, metalCarats) => {
  if (!metalTypeId) return "Choose a metal type first.";
  return metalCarats.some((item) => item.isActive) ? undefined : "No carats are set up for this metal type.";
};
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
    metalTypeId: toId(product.metalTypeId),
    metalColorId: toId(product.metalColorId),
    metalCaratId: toId(product.metalCaratId),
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

// "fields" are the inputs that can have errors on each tab.
const steps = [
  { id: "basic", label: "Basic details", fields: ["name", "sku"] },
  { id: "classification", label: "Classification", fields: ["categoryId", "productTypeId"] },
  { id: "pricing", label: "Price, metal and stone", fields: ["unitPrice", "weight"] },
  { id: "images", label: "Images", fields: [] },
  { id: "availability", label: "Availability", fields: [] },
];

const hasError = (step, errors) => step.fields.some((field) => errors[field]);

function SummaryPanel({ form, category }) {
  const price = Number(form.unitPrice) || 0;
  const weight = Number(form.weight) || 0;
  const image = form.images[0];
  const rows = [
    ["Category", category || "Not chosen"],
    ["Weight", weight ? `${weight} g` : "Not set"],
    ["Price per gram", price > 0 && weight > 0 ? formatCurrency(price / weight) : "—"],
    ["Status", form.isActive ? "Active" : "Inactive"],
  ];

  return (
    <aside aria-label="Product summary" className="rounded-lg bg-ink p-4 text-white">
      <div className="flex items-center gap-3">
        <ProductThumbnail key={image} product={form} className="h-14 w-14 bg-white/10 text-gold" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{form.name.trim() || "New product"}</p>
          <p className="truncate text-xs text-white/80">{form.sku.trim() || "No SKU yet"}</p>
        </div>
      </div>
      <p className="mt-4 text-[13px] text-white/80">Selling price</p>
      <p className="truncate text-2xl font-semibold tabular-nums text-gold">{formatCurrency(price)}</p>
      <dl className="mt-3 divide-y divide-white/15 border-t border-white/15 text-[13px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2 last:pb-0">
            <dt className="text-white/80">{label}</dt>
            <dd className="truncate font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function StepPanel({ id, description, children }) {
  return (
    <TabsContent value={id} className="mt-0 p-4 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:p-5">
      <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      <div className="grid items-start gap-4 sm:grid-cols-2">{children}</div>
    </TabsContent>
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

function ImagesFields({ images, onChange, draft, onDraftChange }) {
  function add(text) {
    onChange(mergeLinks(images, text));
    onDraftChange("");
  }

  return (
    <>
      <div className="space-y-4">
        {images.length === 0 ? (
          <div className="flex aspect-[2/1] flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/40 px-4 text-center">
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
      </div>
      <Field id="image-link" label="Image link">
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
      </Field>
    </>
  );
}

function FormSkeleton() {
  return (
    <div role="status" className="grid gap-4 lg:grid-cols-3">
      <span className="sr-only">Loading product form</span>
      <div className="min-w-0 space-y-4 lg:col-span-2">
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
  const tabsRef = useRef(null);
  const [form, setForm] = useState(initialForm);
  const [savedForm, setSavedForm] = useState(initialForm);
  const [product, setProduct] = useState(null);
  const [masters, setMasters] = useState(emptyMasters);
  const [missingLists, setMissingLists] = useState([]);
  const [imageDraft, setImageDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  // Tabs whose errors are shown: after Next on that tab, or all of them after saving.
  const [checkedSteps, setCheckedSteps] = useState([]);
  const [saveError, setSaveError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [discardOpen, setDiscardOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    Promise.all([
      getCategoryItems("categories"),
      getCategoryItems("product-types"),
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
        setCheckedSteps([]);
        setStep(0);
        setSaveError("");
      })
      .catch((requestError) => active && setLoadError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id, attempt]);

  const isDirty = Boolean(imageDraft.trim()) || JSON.stringify(form) !== JSON.stringify(savedForm);
  const allErrors = validate(form);
  const errors = Object.fromEntries(
    checkedSteps.flatMap((index) => steps[index].fields).filter((field) => allErrors[field]).map((field) => [field, allErrors[field]]),
  );

  // Keep the active tab in view when the tabs scroll sideways on a phone.
  useEffect(() => {
    tabsRef.current?.querySelector("[data-state=active]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [step]);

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

  // Moves focus to the new tab, because the Next button is gone on the last one.
  function goTo(index) {
    setStep(index);
    window.setTimeout(() => tabsRef.current?.querySelector("[data-state=active]")?.focus());
  }

  function goNext() {
    if (hasError(steps[step], allErrors)) {
      setCheckedSteps((current) => [...new Set([...current, step])]);
      focusFirstError(formRef.current);
      return;
    }
    goTo(step + 1);
  }

  function leave() {
    if (isDirty) setDiscardOpen(true);
    else navigate("/products");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSaveError("");
    setCheckedSteps(steps.map((_, index) => index));
    const invalidStep = steps.findIndex((item) => hasError(item, allErrors));
    if (invalidStep !== -1) {
      if (!hasError(steps[step], allErrors)) setStep(invalidStep);
      focusFirstError(formRef.current);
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
        metalTypeId: toNumberOrNull(form.metalTypeId),
        metalColorId: toNumberOrNull(form.metalColorId),
        metalCaratId: toNumberOrNull(form.metalCaratId),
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

  const saveButton = (className) => (
    <Button type="submit" form="product-form" className={className} disabled={saving || (Boolean(id) && !isDirty)}>
      {saving ? "Saving…" : id ? "Save changes" : "Add product"}
    </Button>
  );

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
        subtitle={product ? `${product.name} · ${product.sku}` : id ? undefined : "Work through the tabs in any order. Fields marked * are required."}
        action={!loading && !loadError && (
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={leave} disabled={saving}>Cancel</Button>
            {saveButton()}
          </div>
        )}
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
  const metalCarats = masters.metalCarats.filter((item) => String(item.metalTypeId) === form.metalTypeId);

  return (
    <div>
      {header}
      <form id="product-form" ref={formRef} onSubmit={handleSubmit} noValidate>
        {missingLists.length > 0 && (
          <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning">
            <span>Couldn't load {missingLists.join(", ")}. You can still save, and existing choices are kept.</span>
          </div>
        )}

        {saveError && (
          <p role="alert" className="mb-4 rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{saveError}</p>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="min-w-0 overflow-hidden">
            <Tabs value={steps[step].id} onValueChange={(next) => setStep(steps.findIndex((item) => item.id === next))}>
              <TabsList ref={tabsRef} aria-label="Product form sections" className="h-11 px-2 [scrollbar-width:none]">
                {steps.map((item) => (
                  <TabsTrigger key={item.id} value={item.id} className="shrink-0 gap-1.5 text-[13px]">
                    {item.label}
                    {hasError(item, errors) && (
                      <>
                        <CircleAlert aria-hidden="true" className="h-3.5 w-3.5 text-destructive" />
                        <span className="sr-only">(has errors)</span>
                      </>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

            <StepPanel id="basic" description="How staff and customers find this product.">
              <TextField id="name" label="Product name" required maxLength={200} className="sm:col-span-2" placeholder="Rose gold solitaire ring" {...bind("name")} />
              <TextField id="sku" label="SKU" required maxLength={100} placeholder="RGS-101" hint="A unique code for this product." {...bind("sku")} />
              <SelectField id="brand" label="Brand" options={buildOptions(masters.brands, form.brandId, product?.brand)} {...bindSelect("brandId")} />
              <TextareaField
                id="description"
                label="Description"
                hint={`${form.description.length.toLocaleString("en-IN")} of ${DESCRIPTION_LIMIT.toLocaleString("en-IN")} characters`}
                className="sm:col-span-2"
                inputClassName="min-h-[110px]"
                maxLength={DESCRIPTION_LIMIT}
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
              />
            </StepPanel>

            <StepPanel id="classification" description="Where the product appears in your catalog.">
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
            </StepPanel>

            <StepPanel id="pricing" description="The selling price, weight, metal and main stone.">
              <TextField id="price" label="Price" required type="number" inputMode="decimal" min="0" step="0.01" prefix="₹" {...bind("unitPrice")} />
              <TextField id="weight" label="Weight" type="number" inputMode="decimal" min="0" step="0.001" suffix="g" {...bind("weight")} />
              <SelectField
                id="metal-type"
                label="Metal type"
                options={buildOptions(masters.metalTypes, form.metalTypeId, product?.metalType)}
                {...bindSelect("metalTypeId")}
                onChange={(value) => setForm((current) => ({ ...current, metalTypeId: value, metalCaratId: "" }))}
              />
              <SelectField
                id="metal-color"
                label="Metal color"
                options={buildOptions(masters.metalColors, form.metalColorId, product?.metalColor)}
                {...bindSelect("metalColorId")}
              />
              <SelectField
                id="metal-carat"
                label="Metal carat"
                hint={getCaratHint(form.metalTypeId, metalCarats)}
                disabled={!form.metalTypeId}
                options={buildOptions(metalCarats, form.metalCaratId, product?.metalCarat, { getLabel: getCaratLabel })}
                {...bindSelect("metalCaratId")}
              />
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
            </StepPanel>

              <StepPanel id="images" description="The main image is shown in the product list.">
                <ImagesFields
                  images={form.images}
                  onChange={(images) => update("images", images)}
                  draft={imageDraft}
                  onDraftChange={setImageDraft}
                />
              </StepPanel>

              <StepPanel id="availability" description="Whether staff can choose this product.">
                <SwitchField
                  id="active"
                  label="Active"
                  hint="Inactive products are hidden from purchase forms."
                  checked={form.isActive}
                  onChange={(checked) => update("isActive", checked)}
                />
                <div className="rounded-md border border-border px-3 py-2.5 text-sm">
                  <p className="flex justify-between gap-4 font-medium">
                    <span>Stock</span>
                    <span className="tabular-nums">{product?.stockQuantity ?? 0}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Stock changes through purchases and purchase returns.</p>
                </div>
              </StepPanel>
            </Tabs>

            <div className="flex items-center gap-3 border-t border-border px-4 py-3 sm:px-5">
              {step > 0 && (
                <Button type="button" variant="outline" onClick={() => goTo(step - 1)}><ArrowLeft /> Back</Button>
              )}
              <p className="ml-auto hidden text-sm text-muted-foreground sm:block" aria-live="polite">
                {Object.keys(errors).length > 0
                  ? <span className="text-destructive">Check the highlighted fields.</span>
                  : isDirty ? "Unsaved changes" : id ? "No changes yet" : ""}
              </p>
              {step < steps.length - 1
                ? <Button type="button" variant="outline" className="max-sm:ml-auto" onClick={goNext}>Next <ArrowRight /></Button>
                : saveButton("ml-auto sm:hidden")}
            </div>
          </Card>

          <SummaryPanel
            form={form}
            category={masters.categories.find((item) => String(item.id) === form.categoryId)?.name || product?.category}
          />
        </div>
      </form>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        onConfirm={() => navigate("/products")}
        title="Discard your changes?"
        description="What you've entered hasn't been saved and will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
      />
    </div>
  );
}
