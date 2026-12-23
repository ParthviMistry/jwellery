// Pages describe columns as id/name, key/title or accessorKey/header.
// Optional column settings:
//   value(row)   plain value used for sorting, searching and export (default: row[id])
//   render(row)  what the cell shows (default: the value)
//   align        "right" for numbers
//   image        narrow picture column with a hidden heading
//   exportOnly   left out of the table but kept in search and export
export function normalizeColumns(columns = []) {
  return columns.map((column, index) => ({
    ...column,
    id: column.id ?? column.key ?? column.accessorKey ?? `column-${index}`,
    name: column.name ?? column.title ?? column.header ?? "",
  }));
}

export function getColumnValue(column, row) {
  return column.value ? column.value(row) : row[column.id];
}

const isBlank = (value) => value === null || value === undefined || value === "";

function compareValues(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en-IN", { numeric: true, sensitivity: "base" });
}

// Blank values stay at the end in both directions.
export function sortRows(rows, getValue, ascending) {
  const direction = ascending ? 1 : -1;
  return [...rows].sort((rowA, rowB) => {
    const a = getValue(rowA);
    const b = getValue(rowB);
    if (isBlank(a) || isBlank(b)) return Number(isBlank(a)) - Number(isBlank(b));
    return direction * compareValues(a, b);
  });
}

export function matchesWords(text, query) {
  const target = text.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => target.includes(word));
}

export function getFilterOptions(filter, rows) {
  const options = filter.options ?? [
    ...new Set(rows.map(filter.value).filter((value) => !isBlank(value)).map(String)),
  ].sort((a, b) => compareValues(a, b));
  return options.map((option) => (typeof option === "object" ? option : { value: String(option), label: String(option) }));
}

function toCsvCell(value) {
  if (isBlank(value)) return "";
  let text = Array.isArray(value) ? value.join(", ") : String(value);
  // Stop spreadsheets from running text as a formula. Numbers and phone numbers are left alone.
  if (/^[=@\t\r]/.test(text) || (/^[+-]/.test(text) && !/^[+-][\d\s().,-]*$/.test(text))) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function downloadCsv(fileName, columns, rows) {
  const exported = columns.filter((column) => !column.image);
  const lines = [
    exported.map((column) => toCsvCell(column.name)),
    ...rows.map((row) => exported.map((column) => toCsvCell(getColumnValue(column, row)))),
  ].map((cells) => cells.join(","));

  // The byte order mark lets Excel read ₹ and accented names correctly.
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
