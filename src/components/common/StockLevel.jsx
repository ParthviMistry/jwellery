import React from "react";
import { cn } from "@/lib/utils";

export const LOW_STOCK_LIMIT = 5;
export const stockStatuses = ["In stock", "Low stock", "Out of stock"];

export function getStockStatus(quantity) {
  if (quantity <= 0) return "Out of stock";
  return quantity <= LOW_STOCK_LIMIT ? "Low stock" : "In stock";
}

const FULL_BAR = LOW_STOCK_LIMIT * 4;

// Units in stock with a small level bar. The bar is full at 20 units.
export default function StockLevel({ quantity, className }) {
  const tone = quantity <= 0 ? "bg-destructive" : quantity <= LOW_STOCK_LIMIT ? "bg-gold" : "bg-success";
  const width = quantity <= 0 ? 0 : Math.max(8, Math.min(100, (quantity / FULL_BAR) * 100));

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="min-w-6 text-right font-medium tabular-nums">{quantity}</span>
      <span aria-hidden="true" className="h-1.5 w-9 overflow-hidden rounded-full bg-foreground/10">
        <span className={cn("block h-full rounded-full", tone)} style={{ width: `${width}%` }} />
      </span>
      {quantity <= LOW_STOCK_LIMIT && (
        <span className={cn("text-xs", quantity <= 0 ? "text-destructive" : "text-warning")}>{quantity <= 0 ? "Out" : "Low"}</span>
      )}
    </span>
  );
}
