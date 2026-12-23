import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL = "__all__";

// Compact select that shows "Status: all" until a choice is made. An empty value means all.
export default function FilterSelect({ label, value, options, onChange, disabled, className }) {
  const selected = options.find((option) => option.value === value);
  const text = selected ? selected.label : `${label}: all`;

  return (
    <Select value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)} disabled={disabled}>
      <SelectTrigger
        aria-label={selected ? `${label}: ${selected.label}` : text}
        className={cn("w-auto max-w-36 gap-1 px-2.5 text-[13px] max-md:h-11 max-md:max-w-none max-md:flex-[1_1_40%]", className)}
      >
        <span className="truncate">{text}</span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label}: all</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
