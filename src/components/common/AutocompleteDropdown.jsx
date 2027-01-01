import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { matchesWords } from "@/lib/table";
import { cn } from "@/lib/utils";

// Set clearable to false when picking the selected option again should keep it.
const AutocompleteDropdown = ({
  options = [],
  value = null,
  onChange,
  onClose,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  disabled = false,
  clearable = true,
  className = "",
  getOptionLabel = (option) => option?.label ?? "",
  getOptionValue = (option) => option?.value ?? "",
  ...props
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedOption = useMemo(
    () =>
      options.find(
        (option) => String(getOptionValue(option)) === String(value)
      ) ?? null,
    [options, value, getOptionValue]
  );

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;

    return options.filter((option) =>
      matchesWords(String(getOptionLabel(option)), search)
    );
  }, [options, search, getOptionLabel]);

  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (!nextOpen) onClose?.();
  };

  const handleSelect = (option) => {
    const optionValue = getOptionValue(option);
    const nextValue =
      clearable && String(optionValue) === String(value) ? null : optionValue;

    onChange?.(nextValue, option);
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          // Same as DatePicker: an error message from the previous field must not move this button mid-click.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "w-full justify-between font-normal",
            !selectedOption && "text-muted-foreground",
            className
          )}
          {...props}
        >
          <span className="truncate">
            {selectedOption
              ? getOptionLabel(selectedOption)
              : placeholder}
          </span>

          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0"
      >
        <Command
          shouldFilter={false}
          defaultValue={selectedOption ? String(value) : undefined}
        >
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={searchPlaceholder}
            className="bg-transparent px-2 outline-none"
          />

          <CommandList>
            {filteredOptions.length === 0 ? (
              <CommandEmpty>{emptyText}</CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredOptions.map((option, index) => {
                  const optionValue = getOptionValue(option);
                  const optionLabel = getOptionLabel(option);
                  const selected =
                    String(optionValue) === String(value);

                  return (
                    <CommandItem
                      key={`${String(optionValue)}-${index}`}
                      value={String(optionValue)}
                      onSelect={() => handleSelect(option)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selected ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <span className="min-w-0 break-words">{optionLabel}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default AutocompleteDropdown;
