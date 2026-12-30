import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { getRecentTransactions, TRANSACTION_DAYS } from "@/services/dashboard";
import { getApiError } from "@/services/purchases";

export default function RecentTransactions() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setRows(null);
    setError("");
    getRecentTransactions()
      .then((result) => active && setRows(result))
      .catch((requestError) => active && setError(getApiError(requestError)));
    return () => {
      active = false;
    };
  }, [attempt]);

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center py-5 text-center">
        <AlertTriangle
          aria-hidden="true"
          className="h-7 w-7 text-destructive"
        />
        <p className="mt-3 text-sm font-medium">Couldn't load transactions</p>
        <p className="mt-1 text-xs text-muted-foreground">{error}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setAttempt((count) => count + 1)}
        >
          <RotateCw /> Try again
        </Button>
      </div>
    );
  }

  if (!rows) {
    return (
      <div
        role="status"
        className="animate-pulse space-y-3 motion-reduce:animate-none"
      >
        <span className="sr-only">Loading transactions</span>
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-9 rounded bg-foreground/10" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No purchases in the last {TRANSACTION_DAYS} days.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => {
        const isReturn = row.type === "Return";
        const Icon = isReturn ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={row.id} className="py-1 first:pt-0 last:pb-0">
            <Link
              to={row.to}
              className="-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded",
                  isReturn
                    ? "bg-success/10 text-success"
                    : "bg-foreground/5 text-primary",
                )}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">
                  {row.party}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {row.type} {row.number}, {formatDate(row.date)}
                </span>
              </span>
              <span className="shrink-0 text-[13px] font-semibold tabular-nums">
                {formatCurrency(row.amount)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
