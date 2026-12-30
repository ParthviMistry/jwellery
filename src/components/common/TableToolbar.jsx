import React from "react";
import DateInput from "@/components/common/DateInput";
import FilterSelect from "@/components/common/FilterSelect";
import SearchField from "@/components/common/SearchField";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

// "list" comes from useTableList or useServerTableList.
//   sortOptions    [{ id, ascending, label }] adds a Sort select
//   hiddenFilters  filter ids shown elsewhere, for example as tabs
export default function TableToolbar({ list, searchPlaceholder = "Search", sortOptions, hiddenFilters = [], disabled }) {
  const sortKey = (sort) => `${sort.id}|${sort.ascending}`;
  const activeSort = sortOptions?.find((option) => list.sort && sortKey(option) === sortKey(list.sort));

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
      <SearchField
        placeholder={searchPlaceholder}
        value={list.search}
        onChange={list.setSearch}
        disabled={disabled}
        className="flex-[1_1_150px] max-md:flex-[1_1_100%] max-md:[&_input]:h-11"
      />
      {list.filters.filter((filter) => !hiddenFilters.includes(filter.id)).map((filter) => (
        <FilterSelect
          key={filter.id}
          label={filter.label}
          options={filter.options}
          value={list.filterValues[filter.id]}
          onChange={(value) => list.setFilter(filter.id, value)}
          disabled={disabled}
        />
      ))}
      {list.hasDates && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground max-md:w-full">
          <DateInput
            aria-label={list.from ? `From date, ${formatDate(list.from)}` : "From date"}
            placeholder="From date"
            value={list.from}
            max={list.to}
            onChange={list.setFrom}
            disabled={disabled}
            className="w-40 px-2 text-foreground max-md:h-11 max-md:flex-1"
          />
          to
          <DateInput
            aria-label={list.to ? `To date, ${formatDate(list.to)}` : "To date"}
            placeholder="To date"
            value={list.to}
            min={list.from}
            onChange={list.setTo}
            disabled={disabled}
            className="w-40 px-2 text-foreground max-md:h-11 max-md:flex-1"
          />
        </div>
      )}
      {sortOptions && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground max-md:w-full">
          <span aria-hidden="true">Sort</span>
          <Select
            value={activeSort ? sortKey(activeSort) : ""}
            onValueChange={(key) => {
              const { id, ascending } = sortOptions.find((option) => sortKey(option) === key);
              list.setSort({ id, ascending });
            }}
            disabled={disabled}
          >
            <SelectTrigger aria-label="Sort by" className="w-[9.5rem] px-2.5 text-[13px] text-foreground max-md:h-11 max-md:flex-1">
              <SelectValue placeholder="By column" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={sortKey(option)} value={sortKey(option)}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <Button
        variant="ghost"
        className="px-2.5 text-muted-foreground max-md:h-11"
        onClick={list.clear}
        disabled={disabled || !list.isFiltered}
      >
        Clear
      </Button>
    </div>
  );
}
