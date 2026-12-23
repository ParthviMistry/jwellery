import React from "react";
import { Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function StatusBadge({ isActive, className }) {
  return isActive ? (
    <Badge variant="success" className={className}>Active</Badge>
  ) : (
    <Badge icon={Minus} className={cn("bg-foreground/10 text-muted-foreground", className)}>Inactive</Badge>
  );
}
