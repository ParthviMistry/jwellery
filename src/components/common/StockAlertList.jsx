import React from "react";
import { AlertTriangle, PackageCheck, RotateCw } from "lucide-react";
import { Link } from "react-router-dom";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function StockAlertList({ alerts, loading, error, onRetry, onNavigate, limit = 4 }) {
  if (loading) {
    return (
      <div role="status" className="space-y-4 py-1">
        <span className="sr-only">Loading stock alerts</span>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex animate-pulse items-center gap-3 motion-reduce:animate-none">
            <div className="h-9 w-9 rounded bg-foreground/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-foreground/10" />
              <div className="h-3 w-1/3 rounded bg-foreground/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center px-2 py-6 text-center">
        <AlertTriangle className="h-7 w-7 text-destructive" />
        <p className="mt-3 text-sm font-medium">Couldn't load stock levels</p>
        <p className="mt-1 text-xs text-muted-foreground">{error}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center px-2 py-8 text-center">
        <PackageCheck className="h-7 w-7 text-success" />
        <p className="mt-3 text-sm font-medium">Everything is well stocked</p>
        <p className="mt-1 text-xs text-muted-foreground">Items with 5 or fewer left will appear here.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {alerts.slice(0, limit).map((product) => (
        <li key={product.id} className="py-1 first:pt-0 last:pb-0">
          <Link
            to={`/products/${product.id}`}
            onClick={onNavigate}
            className="-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ProductThumbnail product={product} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium">{product.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{product.sku}</span>
            </span>
            <Badge variant={product.stockQuantity <= 0 ? "destructive" : "warning"}>
              {product.stockQuantity <= 0 ? "Out of stock" : `${product.stockQuantity} left`}
            </Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}
