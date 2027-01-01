import React, { useState } from "react";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DetailPanel, { DetailList, DetailSection } from "@/components/common/DetailPanel";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import StatusBadge from "@/components/common/StatusBadge";
import StockLevel from "@/components/common/StockLevel";
import { Button } from "@/components/ui/button";
import { useRecord } from "@/hooks/useRecord";
import { cn, formatCurrency } from "@/lib/utils";
import { getProduct } from "@/services/purchases";

const loadProduct = (id) => getProduct(id, true);

function Gallery({ product }) {
  const images = product.images || [];
  const [selected, setSelected] = useState(images[0]);

  return (
    <div>
      <ProductThumbnail key={selected} product={{ images: [selected] }} className="aspect-square h-auto w-full rounded-md" />
      {images.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show image ${index + 1}`}
              aria-pressed={image === selected}
              onClick={() => setSelected(image)}
              className={cn(
                "rounded border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                image === selected ? "border-gold" : "border-transparent hover:border-border",
              )}
            >
              <ProductThumbnail product={{ images: [image] }} className="h-10 w-10" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductBody({ product }) {
  const price = product.price ?? product.unitPrice ?? 0;

  return (
    <>
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <Gallery key={product.id} product={product} />
        <div className="space-y-4">
          <div className="rounded-lg bg-ink p-4 text-white">
            <p className="text-[13px] text-white/80">Selling price</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-gold">{formatCurrency(price)}</p>
          </div>
          <DetailList
            single
            rows={[
              ["In stock", <StockLevel quantity={product.stockQuantity} />],
              ["Weight", product.weight ? `${product.weight} g` : ""],
              ["Price per gram", product.weight ? formatCurrency(price / product.weight) : ""],
            ]}
          />
        </div>
      </div>
      <DetailSection title="Classification">
        <DetailList
          rows={[
            ["Category", product.category],
            ["Subcategory", product.subcategory],
            ["Product type", product.productType],
            ["Style", product.productStyle],
            ["Brand", product.brand],
          ]}
        />
      </DetailSection>
      <DetailSection title="Metal and stone">
        <DetailList
          rows={[
            ["Metal type", product.metalType],
            ["Metal color", product.metalColor],
            ["Metal carat", product.metalCarat],
            ["Material", product.material],
            ["Stone", product.stoneName],
            ["Shape", product.shapeName],
          ]}
        />
      </DetailSection>
      {product.description && (
        <DetailSection title="Description">
          <p className="whitespace-pre-line text-sm [overflow-wrap:anywhere]">{product.description}</p>
        </DetailSection>
      )}
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { record: product, error, retry } = useRecord(loadProduct, id);

  return (
    <DetailPanel
      title={product?.name}
      subtitle={product?.sku}
      badges={product && <StatusBadge isActive={product.isActive} />}
      loading={!product}
      error={error}
      onRetry={retry}
      actions={<Button asChild><Link to={`/products/${id}/edit`}><Pencil /> Edit product</Link></Button>}
    >
      {product && <ProductBody product={product} />}
    </DetailPanel>
  );
}
