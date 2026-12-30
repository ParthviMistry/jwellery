import React from "react";
import { format, parse } from "date-fns";
import DatePicker from "@/components/common/DatePicker";

const toDate = (day) => (day ? parse(day.slice(0, 10), "yyyy-MM-dd", new Date()) : undefined);

// DatePicker for forms and filters, which keep dates as "YYYY-MM-DD" text ("" when empty).
export default function DateInput({ value, onChange, min, max, ...props }) {
  return (
    <DatePicker
      value={toDate(value)}
      onChange={(date) => onChange(date ? format(date, "yyyy-MM-dd") : "")}
      minDate={toDate(min)}
      maxDate={toDate(max)}
      {...props}
    />
  );
}
