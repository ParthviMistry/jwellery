import React from "react";
import { AlertTriangle, RotateCw, X } from "lucide-react";
import { useHref, useLocation, useNavigate } from "react-router-dom";
import ProductThumbnail from "@/components/common/ProductThumbnail";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

function LoadingBody() {
  return (
    <div role="status" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <span className="sr-only">Loading details</span>
      <div className="h-32 rounded-lg bg-muted" />
      {[0, 1, 2, 3].map((row) => <div key={row} className="h-4 rounded bg-muted" />)}
    </div>
  );
}

// Side panel for one record. Render it from a route nested inside the list route,
// so the list stays open behind it and closing returns there.
export default function DetailPanel({ title, subtitle, badges, actions, loading = false, error = "", onRetry, children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const href = useHref(pathname);

  return (
    <Sheet open onOpenChange={(open) => !open && navigate("..")}>
      <SheetContent
        side="right"
        className="flex w-full max-w-[620px] flex-col bg-card text-foreground outline-none"
        {...(subtitle ? {} : { "aria-describedby": undefined })}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          event.currentTarget.focus();
        }}
        onCloseAutoFocus={(event) => {
          // The panel has no trigger of its own, so return to the row's link.
          event.preventDefault();
          document.querySelector(`main a[href="${CSS.escape(href)}"]`)?.focus({ preventScroll: true });
        }}
        tabIndex={-1}
      >
        <header className="flex items-start gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <SheetTitle className="break-words font-display text-lg font-semibold leading-snug">
              {title || (error ? "Details unavailable" : "Loading…")}
            </SheetTitle>
            {subtitle && <SheetDescription className="mt-0.5 text-sm text-muted-foreground">{subtitle}</SheetDescription>}
            {badges && <div className="mt-2 flex flex-wrap gap-1.5">{badges}</div>}
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close details" className="-mr-2 -mt-1"><X /></Button>
          </SheetClose>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {error ? (
            <div role="alert" className="flex flex-col items-center py-14 text-center">
              <AlertTriangle aria-hidden="true" className="h-8 w-8 text-destructive" />
              <p className="mt-3 font-semibold">Couldn't load the details</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
              {onRetry && <Button variant="outline" className="mt-4" onClick={onRetry}><RotateCw /> Try again</Button>}
            </div>
          ) : loading ? <LoadingBody /> : children}
        </div>

        {actions && !loading && !error && (
          <footer className="flex flex-wrap gap-2 border-t border-border px-5 py-3">{actions}</footer>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function DetailSection({ title, children }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

// rows: [label, value, strong]. Two columns from tablet width unless "single" is set.
export function DetailList({ rows, single = false }) {
  return (
    <dl className={cn("grid gap-x-8 text-[13px]", !single && "sm:grid-cols-2")}>
      {rows.map(([label, value, strong]) => (
        <div key={label} className={cn("flex justify-between gap-4 border-t border-border py-2", strong && "text-sm font-semibold")}>
          <dt className={cn("shrink-0", !strong && "text-muted-foreground")}>{label}</dt>
          <dd className="min-w-0 text-right font-medium tabular-nums [overflow-wrap:anywhere]">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

// items: [{ id, name, note, quantity, price, amount, extra }], with price and amount already formatted.
export function DetailItems({ items }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3 py-2.5 text-[13px]">
          <ProductThumbnail product={item} />
          <div className="min-w-0 flex-1">
            <p className="font-medium">{item.name}</p>
            {item.note && <p className="text-xs text-muted-foreground">{item.note}</p>}
            {item.extra && <p className="mt-0.5 text-xs text-muted-foreground">{item.extra}</p>}
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <p className="font-semibold">{item.amount}</p>
            <p className="text-xs text-muted-foreground">{item.quantity} × {item.price}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
