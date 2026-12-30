import React, { useEffect, useState } from "react";
import { AlertTriangle, Boxes, CircleX, PackageCheck } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import DataTable from "@/components/common/DataTable";
import KpiStrip from "@/components/common/KpiStrip";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import StockLevel, {
  getStockStatus,
  stockStatuses,
} from "@/components/common/StockLevel";
import { Badge } from "@/components/ui/badge";
import { useTableList } from "@/hooks/useTableList";
import { formatCurrency } from "@/lib/utils";
import { getApiError, getProducts } from "@/services/purchases";

const stockVariants = {
  "In stock": "success",
  "Low stock": "warning",
  "Out of stock": "destructive",
};
const getStatus = (product) => getStockStatus(product.stockQuantity);
const getValue = (product) =>
  Math.max(0, product.stockQuantity) *
  (product.price ?? product.unitPrice ?? 0);

const columns = [
  {
    id: "image",
    name: "Image",
    image: true,
    render: (product) => <ProductThumbnail product={product} />,
  },
  {
    id: "name",
    name: "Product",
    render: (product) => (
      <Link
        to={`/inventory/${product.id}`}
        className="font-medium text-primary hover:underline"
      >
        {product.name}
      </Link>
    ),
  },
  { id: "sku", name: "SKU", cellClassName: "whitespace-nowrap" },
  { id: "category", name: "Category" },
  {
    id: "stockQuantity",
    name: "On hand",
    render: (product) => <StockLevel quantity={product.stockQuantity} />,
  },
  {
    id: "stockValue",
    name: "Stock value",
    align: "right",
    value: getValue,
    render: (product) => formatCurrency(getValue(product)),
  },
  {
    id: "status",
    name: "Status",
    value: getStatus,
    render: (product) => (
      <Badge variant={stockVariants[getStatus(product)]}>
        {getStatus(product)}
      </Badge>
    ),
  },
];

const filters = [
  { id: "category", label: "Category", value: (product) => product.category },
  { id: "status", label: "Status", value: getStatus, options: stockStatuses },
];

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getProducts()
      .then((result) => active && setProducts(result))
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [attempt]);

  const list = useTableList({ rows: products, columns, filters });

  const known = !loading && !error;
  const show = (value) => (known ? value.toLocaleString("en-IN") : "—");
  const countOf = (status) =>
    products.filter((product) => getStatus(product) === status).length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Inventory"
        subtitle="Stock levels across your catalog."
        action={
          <ListActions
            list={list}
            exportName="inventory"
            addLabel="Add product"
            addTo="/products/new"
          />
        }
      />
      <KpiStrip
        items={[
          { label: "Products", value: show(products.length), icon: Boxes },
          {
            label: "Units in stock",
            value: show(
              products.reduce(
                (sum, product) => sum + Math.max(0, product.stockQuantity),
                0,
              ),
            ),
            icon: PackageCheck,
          },
          {
            label: "Low stock",
            value: show(countOf("Low stock")),
            icon: AlertTriangle,
          },
          {
            label: "Out of stock",
            value: show(countOf("Out of stock")),
            icon: CircleX,
          },
        ]}
      />
      <DataTable
        list={list}
        searchPlaceholder="Search inventory"
        loading={loading}
        error={error}
        onRetry={() => setAttempt((count) => count + 1)}
        empty={{ title: "No products in stock records yet" }}
        actions={(product) => ({ view: `/inventory/${product.id}` })}
        footer="Stock value uses the selling price. Purchases do not update stock yet, so these quantities may be out of date."
      />
      <Outlet />
    </div>
  );
}
