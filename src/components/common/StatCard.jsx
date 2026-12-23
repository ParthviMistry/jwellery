import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatCard({ label, value, delta, deltaLabel = "vs last month", icon: Icon, positive = true, hint }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {Icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gold-soft text-gold-deep">
              <Icon className="h-[18px] w-[18px]" />
            </div>
          )}
        </div>
        <p className="mt-2 text-2xl font-semibold leading-none tabular-nums tracking-tight text-foreground">{value}</p>
        {delta !== undefined && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "flex items-center gap-0.5 font-medium",
                positive ? "text-success" : "text-destructive"
              )}
            >
              {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {delta}
            </span>
            {deltaLabel && <span className="text-muted-foreground">{deltaLabel}</span>}
          </div>
        )}
        {hint && <div className="mt-3 text-xs text-muted-foreground">{hint}</div>}
      </CardContent>
    </Card>
  );
}
