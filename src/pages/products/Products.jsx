import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Gem,
  Pencil,
  Plus,
  RotateCw,
  Search,
  SearchX,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import DeleteDialog from "@/components/common/DeleteDialog";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { cn, formatCurrency } from "@/lib/utils";
import { deleteProduct, getApiError, getProducts } from "@/services/purchases";

const PAGE_SIZE = 10;
const LOW_STOCK_LIMIT = 5;

// Stock views leave out inactive products, matching the dashboard's stock alerts.
const views = [
  { id: "all", label: "All", matches: () => true },
  { id: "active", label: "Active", matches: (product) => product.isActive },
  {
    id: "low",
    label: "Low stock",
    matches: (product) =>
      product.isActive && product.stockQuantity > 0 && product.stockQuantity <= LOW_STOCK_LIMIT,
  },
  {
    id: "out",
    label: "Out of stock",
    matches: (product) => product.isActive && product.stockQuantity <= 0,
  },
  { id: "inactive", label: "Inactive", matches: (product) => !product.isActive },
];

const getPrice = (product) => product.price ?? product.unitPrice ?? 0;

const sorters = {
  name: (a, b) => (a.name || "").localeCompare(b.name || ""),
  price: (a, b) => getPrice(a) - getPrice(b),
  stock: (a, b) => a.stockQuantity - b.stockQuantity,
};

function matchesQuery(product, query) {
  return [
    product.name,
    product.sku,
    product.category,
    product.subcategory,
    product.productType,
    product.productStyle,
    product.brand,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(query);
}

function Thumbnail({ product }) {
  const [failed, setFailed] = useState(false);
  const source = product.images?.[0];

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gold-soft text-gold-deep">
      {source && !failed ? (
        <img
          src={source}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Gem className="h-5 w-5 opacity-70" />
      )}
    </span>
  );
}

function StockBadge({ quantity }) {
  if (quantity <= 0) return <Badge variant="destructive">Out of stock</Badge>;
  if (quantity <= LOW_STOCK_LIMIT) return <Badge variant="warning">{quantity} left</Badge>;
  return <span className="whitespace-nowrap tabular-nums">{quantity} in stock</span>;
}

// Main value with an optional quieter second line, so related fields share a column.
function Stacked({ primary, secondary }) {
  if (!primary && !secondary) return <span className="text-muted-foreground">—</span>;
  return (
    <>
      <span className="block">{primary || secondary}</span>
      {primary && secondary && <span className="block text-xs text-muted-foreground">{secondary}</span>}
    </>
  );
}

function RowActions({ product, onDelete }) {
  return (
    <div className="flex justify-end gap-1 text-muted-foreground">
      <Button variant="ghost" size="icon-sm" title="Edit" aria-label={`Edit ${product.name}`} asChild>
        <Link to={`/products/${product.id}/edit`}>
          <Pencil />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        title={product.isActive ? "Delete" : "Already inactive"}
        aria-label={`Delete ${product.name}`}
        className="hover:bg-destructive/10 hover:text-destructive"
        onClick={() => onDelete(product)}
        disabled={!product.isActive}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

function SortableHead({ id, sort, onSort, align = "left", className, children }) {
  const active = sort.key === id;
  const Icon = !active ? ChevronsUpDown : sort.ascending ? ArrowUp : ArrowDown;

  return (
    <TableHead
      aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"}
      className={cn(align === "right" && "text-right", className)}
    >
      <button
        type="button"
        onClick={() => onSort(id)}
        className={cn(
          "inline-flex items-center gap-1 rounded transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
          active && "text-foreground",
        )}
      >
        {children}
        <Icon className={cn("h-3.5 w-3.5", !active && "opacity-50")} />
      </button>
    </TableHead>
  );
}

function Message({ icon: Icon, title, description, tone, children }) {
  return (
    <div role={tone === "error" ? "alert" : undefined} className="flex flex-col items-center px-6 py-16 text-center">
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full",
          tone === "error" ? "bg-destructive/10 text-destructive" : "bg-gold-soft text-gold-deep",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function LoadingRows() {
  return (
    <div role="status" className="divide-y divide-border">
      <span className="sr-only">Loading products</span>
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex animate-pulse items-center gap-3 px-5 py-4 motion-reduce:animate-none">
          <div className="h-11 w-11 shrink-0 rounded-lg bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-48 max-w-full rounded bg-muted" />
            <div className="h-3 w-24 rounded bg-muted" />
          </div>
          <div className="hidden h-3.5 w-24 rounded bg-muted md:block" />
          <div className="h-3.5 w-16 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

function ProductTable({ products, sort, onSort, onDelete }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead id="name" sort={sort} onSort={onSort} className="pl-5">Product</SortableHead>
          <TableHead>Category</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Brand</TableHead>
          <TableHead className="text-right">Weight</TableHead>
          <SortableHead id="price" sort={sort} onSort={onSort} align="right">Price</SortableHead>
          <SortableHead id="stock" sort={sort} onSort={onSort}>Stock</SortableHead>
          <TableHead>Status</TableHead>
          <TableHead className="pr-5"><span className="sr-only">Actions</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="pl-5">
              <div className="flex min-w-[220px] items-center gap-3">
                <Thumbnail product={product} />
                <div className="min-w-0">
                  <Link
                    to={`/products/${product.id}`}
                    className="font-medium underline-offset-2 hover:text-gold-deep hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">{product.sku}</p>
                </div>
              </div>
            </TableCell>
            <TableCell><Stacked primary={product.category} secondary={product.subcategory} /></TableCell>
            <TableCell><Stacked primary={product.productType} secondary={product.productStyle} /></TableCell>
            <TableCell><Stacked primary={product.brand} /></TableCell>
            <TableCell className="whitespace-nowrap text-right tabular-nums text-muted-foreground">
              {product.weight ? `${product.weight} g` : "—"}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(getPrice(product))}</TableCell>
            <TableCell><StockBadge quantity={product.stockQuantity} /></TableCell>
            <TableCell><StatusBadge isActive={product.isActive} /></TableCell>
            <TableCell className="pr-5"><RowActions product={product} onDelete={onDelete} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ProductCards({ products, onDelete }) {
  return (
    <ul className="divide-y divide-border">
      {products.map((product) => (
        <li key={product.id} className="flex gap-3 p-4">
          <Thumbnail product={product} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <Link to={`/products/${product.id}`} className="font-medium leading-snug">
                {product.name}
              </Link>
              <span className="font-medium tabular-nums">{formatCurrency(getPrice(product))}</span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {[product.sku, product.category].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <StockBadge quantity={product.stockQuantity} />
                {!product.isActive && <StatusBadge isActive={false} />}
              </div>
              <RowActions product={product} onDelete={onDelete} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [view, setView] = useState("all");
  const [sort, setSort] = useState({ key: null, ascending: true });
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getProducts(undefined, true)
      .then((result) => active && setProducts(result))
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(),
    [products],
  );

  // Search and category apply first, so each view's count reflects them.
  const searched = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter(
      (product) =>
        (category === "all" || product.category === category) && matchesQuery(product, normalizedQuery),
    );
  }, [products, query, category]);

  const filtered = useMemo(() => {
    const result = searched.filter(views.find((item) => item.id === view).matches);
    if (!sort.key) return result;
    const direction = sort.ascending ? 1 : -1;
    return result.sort((a, b) => direction * sorters[sort.key](a, b));
  }, [searched, view, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  // Every filter change goes back to the first page.
  function change(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setView("all");
    setPage(1);
  }

  function handleSort(key) {
    setSort((current) => ({ key, ascending: current.key === key ? !current.ascending : true }));
    setPage(1);
  }

  function openDelete(product) {
    setProductToDelete(product);
    setDeleteError("");
  }

  async function handleDelete() {
    if (!productToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteProduct(productToDelete.id);
      setProducts((current) => current.map((product) =>
        product.id === productToDelete.id ? { ...product, isActive: false } : product,
      ));
      setProductToDelete(null);
      toast.success("Product deactivated.");
    } catch (requestError) {
      setDeleteError(getApiError(requestError));
    } finally {
      setDeleting(false);
    }
  }

  function renderBody() {
    if (loading) return <LoadingRows />;
    if (error) {
      return (
        <Message icon={AlertTriangle} tone="error" title="Couldn't load products" description={error}>
          <Button variant="outline" onClick={() => setAttempt((count) => count + 1)}>
            <RotateCw /> Try again
          </Button>
        </Message>
      );
    }
    if (products.length === 0) {
      return (
        <Message icon={Gem} title="No products yet" description="Add your first product to start building the catalog.">
          <Button asChild>
            <Link to="/products/new"><Plus /> Add product</Link>
          </Button>
        </Message>
      );
    }
    if (filtered.length === 0) {
      return (
        <Message icon={SearchX} title="No matching products" description="Try a different search, category or view.">
          <Button variant="outline" onClick={clearFilters}>Clear filters</Button>
        </Message>
      );
    }
    return (
      <>
        <div className="hidden md:block">
          <ProductTable products={visible} sort={sort} onSort={handleSort} onDelete={openDelete} />
        </div>
        <div className="md:hidden">
          <ProductCards products={visible} onDelete={openDelete} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
          <p className="text-sm text-muted-foreground">
            {start + 1}–{start + visible.length} of {filtered.length}
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                Next <ChevronRight />
              </Button>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage your catalog and product details."
        action={
          <Button asChild>
            <Link to="/products/new"><Plus /> Add product</Link>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <div role="group" aria-label="Filter products" className="flex flex-wrap gap-1">
            {views.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                onClick={() => change(setView)(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  view === item.id
                    ? "bg-gold-soft text-gold-deep"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
                {!loading && !error && (
                  <span className="text-xs tabular-nums opacity-80">{searched.filter(item.matches).length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1 xl:w-72 xl:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search products"
                placeholder="Search name, SKU or brand"
                value={query}
                onChange={(event) => change(setQuery)(event.target.value)}
                className="pl-9 pr-9"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => change(setQuery)("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Select value={category} onValueChange={change(setCategory)}>
              <SelectTrigger aria-label="Filter by category" className="sm:w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        {renderBody()}
      </Card>

      <DeleteDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!deleting && !open) {
            setProductToDelete(null);
            setDeleteError("");
          }
        }}
        onConfirm={handleDelete}
        itemName="product"
        description="This product will be deactivated. Existing purchase and inventory history will be preserved."
        confirmDisabled={deleting}
        error={deleteError}
      />
    </div>
  );
}
