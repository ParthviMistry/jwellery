import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const columns = {
  2: "grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  6: "grid-cols-2 md:grid-cols-3 xl:grid-cols-6",
};

const hintTones = {
  warning: "text-warning",
  destructive: "text-destructive",
};

function Kpi({ label, value, icon: Icon, delta, positive = true, hint, hintTone, lead }) {
  const DeltaIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className={cn("min-w-0 px-4 py-3.5", lead ? "bg-ink text-white" : "bg-card")}>
      <dt className={cn("flex items-center gap-2 text-[13px]", lead ? "text-white/80" : "text-muted-foreground")}>
        {Icon && <Icon aria-hidden="true" className={cn("h-4 w-4 shrink-0", lead && "text-gold")} />}
        <span className="truncate">{label}</span>
      </dt>
      <dd className="mt-1 truncate text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</dd>
      {(delta || hint) && (
        <dd
          className={cn(
            "mt-0.5 flex items-center gap-1 text-xs",
            lead ? "text-white/80" : hintTones[hintTone] || "text-muted-foreground",
          )}
        >
          {delta && (
            <DeltaIcon
              aria-hidden="true"
              className={cn("h-3.5 w-3.5 shrink-0", lead ? "text-gold" : positive ? "text-success" : "text-destructive")}
            />
          )}
          <span>{delta || hint}</span>
        </dd>
      )}
    </div>
  );
}

// Headline figures joined in one panel. Pass 2, 3, 4 or 6 items; "lead" fills the first cell.
export default function KpiStrip({ items, lead = false, className }) {
  return (
    <dl
      className={cn(
        "grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-panel",
        columns[items.length] || "grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {items.map((item, index) => (
        <Kpi key={item.label} {...item} lead={lead && index === 0} />
      ))}
    </dl>
  );
}
