import React, { useRef, useState } from "react";
import { CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { addMonths, addYears, endOfMonth, endOfYear, format, isValid, setMonth, setYear, startOfMonth, startOfYear } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

const YEARS_PER_PAGE = 12;

function ChoiceGrid({ choices }) {
  return (
    <div className="grid grid-cols-3 gap-2 py-2">
      {choices.map(({ label, name, selected, disabled, onSelect }) => (
        <Button
          key={label}
          type="button"
          variant={selected ? "default" : "ghost"}
          aria-label={name}
          aria-pressed={selected}
          autoFocus={selected}
          disabled={disabled}
          onClick={onSelect}
          className="h-12 px-0 font-normal"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

// Day calendar with a month grid and a year grid behind its title.
// Choosing a year leads to the months, and choosing a month leads to the days.
function CalendarPanel({ selected, onSelect, minDate, maxDate }) {
  const today = new Date();
  const [view, setView] = useState("days");
  const [month, setShownMonth] = useState(
    selected ?? (minDate > today ? minDate : maxDate < today ? maxDate : today),
  );

  const year = month.getFullYear();
  const firstYear = year - (year % YEARS_PER_PAGE);
  const isOutside = (start, end) => Boolean((minDate && end < minDate) || (maxDate && start > maxDate));

  const views = {
    days: { title: format(month, "MMMM yyyy"), unit: "month", move: (step) => addMonths(month, step), next: "months" },
    months: { title: String(year), unit: "year", move: (step) => addYears(month, step), next: "years" },
    years: {
      title: `${firstYear} – ${firstYear + YEARS_PER_PAGE - 1}`,
      unit: "years",
      move: (step) => addYears(month, step * YEARS_PER_PAGE),
      next: "days",
    },
  };
  const { title, unit, move, next } = views[view];

  const months = Array.from({ length: 12 }, (_, index) => {
    const date = setMonth(startOfMonth(month), index);
    return {
      label: format(date, "MMM"),
      name: format(date, "MMMM yyyy"),
      selected: index === month.getMonth(),
      disabled: isOutside(date, endOfMonth(date)),
      onSelect: () => {
        setShownMonth(date);
        setView("days");
      },
    };
  });

  const years = Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
    const date = setYear(startOfMonth(month), firstYear + index);
    return {
      label: String(firstYear + index),
      selected: firstYear + index === year,
      disabled: isOutside(startOfYear(date), endOfYear(date)),
      onSelect: () => {
        setShownMonth(date);
        setView("months");
      },
    };
  });

  return (
    <div className="w-[17rem] p-2.5">
      <div className="flex items-center justify-between">
        <Button type="button" variant="ghost" size="icon" aria-label={`Previous ${unit}`} onClick={() => setShownMonth(move(-1))}>
          <ChevronLeft />
        </Button>
        <Button type="button" variant="ghost" className="gap-1 font-semibold" aria-label={`${title}, change ${view === "days" ? "month or year" : "year"}`} onClick={() => setView(next)}>
          {title}
          <ChevronDown className={cn("transition-transform", view !== "days" && "rotate-180")} />
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label={`Next ${unit}`} onClick={() => setShownMonth(move(1))}>
          <ChevronRight />
        </Button>
      </div>
      {view === "days" && (
        <Calendar
          mode="single"
          month={month}
          onMonthChange={setShownMonth}
          selected={selected}
          onSelect={onSelect}
          hideNavigation
          fixedWeeks
          autoFocus
          disabled={(date) => Boolean((minDate && date < minDate) || (maxDate && date > maxDate))}
          className="p-0 pt-1 [--cell-size:2.25rem]"
          classNames={{ month_caption: "sr-only", month: "w-full", week: "mt-0.5 flex w-full" }}
        />
      )}
      {view === "months" && <ChoiceGrid choices={months} />}
      {view === "years" && <ChoiceGrid key={firstYear} choices={years} />}
    </div>
  );
}

const DatePicker = ({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  className = "",
  minDate,
  maxDate,
  clearable = true,
  onClose,
  ...props
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  // A dialog blocks clicks and focus outside itself, so inside one the calendar opens within it.
  const dialog = open ? triggerRef.current?.closest('[role="dialog"]') : null;
  const dialogScrolls = dialog && dialog.scrollHeight > dialog.clientHeight;
  const selectedDate =
    value instanceof Date && isValid(value) ? value : undefined;

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (!nextOpen) onClose?.();
  };

  // Picking the selected day again keeps it. Use the clear button to remove a date.
  const handleSelect = (date) => {
    if (date) onChange?.(date);
    handleOpenChange(false);
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange?.(undefined);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          disabled={disabled}
          // Keeps focus in the previous field until the calendar opens. Otherwise its error message
          // can appear mid-click, move this button and make the click miss.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "w-full justify-start text-left font-normal",
            !selectedDate && "text-muted-foreground",
            className
          )}
          {...props}
        >
          <CalendarIcon className="h-4 w-4 shrink-0" />

          <span className="flex-1 truncate">
            {selectedDate
              ? format(selectedDate, "dd MMM yyyy")
              : placeholder}
          </span>

          {selectedDate && clearable && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              className="rounded-sm p-0.5 hover:bg-muted"
              onClick={handleClear}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleClear(event);
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={4}
        collisionPadding={8}
        container={dialog ?? undefined}
        data-overflow-dialog={dialog && !dialogScrolls ? "" : undefined}
        // CommonDialog ignores this key press, so only the calendar closes.
        onEscapeKeyDown={() => handleOpenChange(false)}
        className="w-auto p-0"
      >
        <CalendarPanel selected={selectedDate} onSelect={handleSelect} minDate={minDate} maxDate={maxDate} />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
