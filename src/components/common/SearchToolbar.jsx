import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchField from "@/components/common/SearchField";

const SearchToolbar = ({
  value = "",
  onChange,
  placeholder = "Search...",
  onAdd,
  addLabel = "Add new",
  disabled = false,
  className = "",
  onClear,
  isAllowedToAdd = true,
}) => {
  const handleChange = (next) => {
    onChange?.(next);
    if (!next) onClear?.();
  };

  const searchField = (
    <SearchField
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      disabled={disabled}
      className={onAdd ? "w-full md:max-w-sm" : className}
    />
  );

  if (!onAdd) {
    return searchField;
  }

  return (
    <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      {searchField}
      {isAllowedToAdd && (
        <Button onClick={onAdd} className="gap-2" disabled={disabled}>
          <Plus className="h-4 w-4" />
          {addLabel}
        </Button>
      )}
    </div>
  );
};

export default SearchToolbar;
