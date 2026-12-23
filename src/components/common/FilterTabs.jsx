import React from "react";
import { cn } from "@/lib/utils";

// Underlined filter buttons with counts, for the top of a table card.
export default function FilterTabs({ items, value, onChange, label, className }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex gap-1 overflow-x-auto border-b border-border px-2 [scrollbar-width:none]", className)}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold",
              active ? "border-gold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "rounded px-1.5 text-xs tabular-nums",
                  active ? "bg-gold-soft text-gold-deep" : "bg-foreground/5",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
