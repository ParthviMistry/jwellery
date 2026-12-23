import * as React from "react";
import { cva } from "class-variance-authority";
import { AlertTriangle, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-primary-foreground",
        gold: "border-transparent bg-gold-soft text-gold-deep",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        success: "border-transparent bg-success/10 text-success",
        destructive: "border-transparent bg-destructive/10 text-destructive",
        outline: "border-border text-foreground",
        warning: "border-transparent bg-warning-soft text-warning",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// State badges carry an icon so the meaning never depends on colour alone.
const variantIcons = {
  success: Check,
  warning: AlertTriangle,
  destructive: X,
};

function Badge({ className, variant, icon, children, ...props }) {
  const Icon = icon === undefined ? variantIcons[variant] : icon;

  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {Icon && <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
