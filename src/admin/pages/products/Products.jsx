import React, { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Eye, Gem, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import StockLevel, { getStockStatus, stockStatuses } from "@/components/common/StockLevel";
import StatusBadge from "@/components/common/StatusBadge";
import { useTableList } from "@/hooks/useTableList";
import { formatCurrency } from "@/lib/utils";
import { deleteProduct, getApiError, getProducts } from "@/services/purchases";
import { statusFilter } from "@/utils/constant";

const getPrice = (product) => product.price ?? product.unitPrice ?? 0;

const columns = [
  { id: "image", name: "Image", image: true, render: (product) => <ProductThumbnail product={product} /> },
  { id: "sku", name: "SKU", cellClassName: "whitespace-nowrap" },
  {
    id: "name",
    name: "Product name",
    primary: true,
    cellClassName: "md:min-w-40",
    render: (product) => (
      <Link to={`/products/${product.id}`} className="font-medium text-primary hover:underline">{product.name}</Link>
    ),
  },
  { id: "category", name: "Category" },
  { id: "subcategory", name: "Subcategory", cellClassName: "max-md:hidden" },
  { id: "productType", name: "Type" },
  { id: "productStyle", name: "Style", cellClassName: "max-md:hidden" },
  { id: "brand", name: "Brand", cellClassName: "max-md:hidden" },
  {
    id: "weight",
    name: "Weight",
    align: "right",
    cellClassName: "whitespace-nowrap",
    render: (product) => (product.weight ? `${product.weight} g` : "—"),
  },
  {
    id: "price",
    name: "Price",
    align: "right",
    value: getPrice,
    render: (product) => <span className="font-medium">{formatCurrency(getPrice(product))}</span>,
  },
  { id: "stockQuantity", name: "Stock", render: (product) => <StockLevel quantity={product.stockQuantity} /> },
  { id: "isActive", name: "Status", value: statusFilter.value, render: (product) => <StatusBadge isActive={product.isActive} /> },
];

const filters = [
  { id: "category", label: "Category", value: (product) => product.category },
  { id: "subcategory", label: "Subcategory", value: (product) => product.subcategory },
  { id: "style", label: "Style", value: (product) => product.productStyle },
  { id: "brand", label: "Brand", value: (product) => product.brand },
  { id: "stock", label: "Stock", value: (product) => getStockStatus(product.stockQuantity), options: stockStatuses },
  statusFilter,
];

const sortOptions = [
  { id: "name", ascending: true, label: "Name, A to Z" },
  { id: "id", ascending: false, label: "Newest first" },
  { id: "price", ascending: false, label: "Price, high to low" },
  { id: "price", ascending: true, label: "Price, low to high" },
  { id: "stockQuantity", ascending: true, label: "Stock, low to high" },
  { id: "weight", ascending: false, label: "Weight, heaviest" },
];

export default function Products() {
  const [products, setProducts] = useState([]);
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

  const list = useTableList({
    rows: products,
    columns: [...columns, { id: "id", name: "ID", exportOnly: true }],
    filters,
    searchText: (product) => product.stoneName,
    initialSort: { id: "name", ascending: true },
  });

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

  const addButton = (
    <Button asChild>
      <Link to="/products/new"><Plus /> Add product</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage your catalog and product details."
        action={<ListActions list={list} exportName="products" addLabel="Add product" addTo="/products/new" />}
      />

      <DataTable
        list={list}
        searchPlaceholder="Search name, SKU, stone"
        sortOptions={sortOptions}
        loading={loading}
        error={error}
        onRetry={() => setAttempt((count) => count + 1)}
        empty={{
          icon: Gem,
          title: "No products yet",
          description: "Add your first product to start building the catalog.",
          action: addButton,
        }}
        actions={(product) => ({
          edit: `/products/${product.id}/edit`,
          menu: [
            { label: "View details", icon: Eye, to: `/products/${product.id}` },
            { label: "Edit", icon: Pencil, to: `/products/${product.id}/edit` },
            {
              label: product.isActive ? "Make inactive" : "Already inactive",
              icon: Trash2,
              danger: true,
              disabled: !product.isActive,
              onSelect: () => openDelete(product),
            },
          ],
        })}
      />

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
      <Outlet />
    </div>
  );
}
