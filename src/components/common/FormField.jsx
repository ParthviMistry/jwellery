import React from "react";
import AutocompleteDropdown from "@/components/common/AutocompleteDropdown";
import DateInput from "@/components/common/DateInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const EMPTY = "__none__";
const invalidClass = "border-destructive focus:border-destructive focus:ring-destructive/20 focus-visible:border-destructive focus-visible:ring-destructive/20";

// Links the control to the message shown below it.
const getMessageProps = (id, error, hint) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});

// Label, control and message. Use it directly only when the fields below don't fit.
export function Field({ id, label, required, error, hint, className, children }) {
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <Label htmlFor={id} className="block">
        {label}
        {required && <span className="ml-0.5 text-destructive" aria-hidden="true">*</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

// className applies to the whole field and inputClassName to the control.
export const TextField = React.forwardRef(function TextField(
  { id, label, required, error, hint, className, inputClassName, prefix, suffix, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
        )}
        <Input
          ref={ref}
          id={id}
          required={required}
          className={cn(prefix && "pl-7", suffix && "pr-8", error && invalidClass, inputClassName)}
          {...getMessageProps(id, error, hint)}
          {...props}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{suffix}</span>
        )}
      </div>
    </Field>
  );
});

// value and onChange use "YYYY-MM-DD" text. Optional dates get a clear button.
export function DateField({ id, label, required, error, hint, className, onTouched, ...props }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <DateInput
        id={id}
        clearable={!required}
        className={cn(error && invalidClass)}
        onClose={onTouched}
        {...getMessageProps(id, error, hint)}
        {...props}
      />
    </Field>
  );
}

export const TextareaField = React.forwardRef(function TextareaField(
  { id, label, required, error, hint, className, inputClassName, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Textarea
        ref={ref}
        id={id}
        required={required}
        className={cn(error && invalidClass, inputClassName)}
        {...getMessageProps(id, error, hint)}
        {...props}
      />
    </Field>
  );
});

// options: strings or [{ value, label }]. Optional fields get a "None" choice that returns "".
// Pass emptyLabel to rename that choice, or emptyLabel={null} to leave it out.
export const SelectField = React.forwardRef(function SelectField(
  {
    id, label, required, error, hint, className, inputClassName,
    value, onChange, onTouched, options, placeholder, emptyLabel = "None", disabled,
  },
  ref,
) {
  const hasEmpty = !required && emptyLabel !== null;

  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Select
        value={value || (hasEmpty ? EMPTY : "")}
        onValueChange={(next) => onChange(next === EMPTY ? "" : next)}
        onOpenChange={(open) => !open && onTouched?.()}
        disabled={disabled}
      >
        <SelectTrigger
          ref={ref}
          id={id}
          aria-required={required}
          className={cn("[&>span]:truncate", error && invalidClass, inputClassName)}
          {...getMessageProps(id, error, hint)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {hasEmpty && <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>}
          {options.map((option) => {
            const { value: optionValue, label: optionLabel } =
              typeof option === "object" ? option : { value: option, label: option };
            return <SelectItem key={optionValue} value={optionValue}>{optionLabel}</SelectItem>;
          })}
        </SelectContent>
      </Select>
    </Field>
  );
});

// A select with a search box in the list. Use it when there can be many options.
// The search covers the option labels, so include everything a user may look for.
export function SearchSelectField({ id, label, required, error, hint, className, onTouched, ...props }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <AutocompleteDropdown
        id={id}
        aria-required={required}
        clearable={!required}
        className={cn(error && invalidClass)}
        onClose={onTouched}
        {...getMessageProps(id, error, hint)}
        {...props}
      />
    </Field>
  );
}

export function SwitchField({ id, label, hint, checked, onChange, disabled, className }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5", className)}>
      <div>
        <Label htmlFor={id}>{label}</Label>
        {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
    </div>
  );
}
