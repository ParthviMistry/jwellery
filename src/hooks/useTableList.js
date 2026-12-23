import { useMemo, useState } from "react";
import { getColumnValue, getFilterOptions, matchesWords, normalizeColumns, sortRows } from "@/lib/table";

export const DEFAULT_PAGE_SIZE = 15;

// Search, filter, sort and page state shared by every list screen.
export function useTableControls({ initialSort = null } = {}) {
  const [search, setSearch] = useState("");
  const [filterValues, setFilterValues] = useState({});
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Every change to what is listed goes back to the first page.
  function change(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  return {
    search,
    filterValues,
    from,
    to,
    sort,
    page,
    pageSize,
    isFiltered: Boolean(search.trim() || from || to || Object.values(filterValues).some(Boolean)),
    setPage,
    setSearch: change(setSearch),
    setFrom: change(setFrom),
    setTo: change(setTo),
    setSort: change(setSort),
    setPageSize: change(setPageSize),
    // An empty value means "all".
    setFilter: (id, value) => change(setFilterValues)((current) => ({ ...current, [id]: value })),
    toggleSort: (id) =>
      change(setSort)((current) => ({ id, ascending: current?.id === id ? !current.ascending : true })),
    clear() {
      setSearch("");
      setFilterValues({});
      setFrom("");
      setTo("");
      setPage(1);
    },
  };
}

// Lists rows that are already in memory.
//   filters     [{ id, label, value(row), options? }], options default to the values found in rows
//   dateOf      returns a row's ISO date and turns on the date range
//   searchText  extra text to search besides the column values
export function useTableList({ rows, columns: columnDefs, filters = [], dateOf, searchText, initialSort }) {
  const controls = useTableControls({ initialSort });
  const { search, filterValues, from, to, sort, pageSize } = controls;
  const columns = normalizeColumns(columnDefs);

  const passes = (row, skippedFilterId) => {
    if (dateOf && (from || to)) {
      const date = (dateOf(row) || "").slice(0, 10);
      if (!date || (from && date < from) || (to && date > to)) return false;
    }
    return filters.every(({ id, value }) =>
      id === skippedFilterId || !filterValues[id] || String(value(row)) === filterValues[id]);
  };

  const searched = useMemo(() => {
    if (!search.trim()) return rows;
    return rows.filter((row) => {
      const values = columns.filter((column) => !column.image).map((column) => getColumnValue(column, row));
      return matchesWords([...values, searchText?.(row)].filter((value) => value !== null && value !== undefined).join(" "), search);
    });
    // Column and search functions are recreated on each render but always read the same fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, search]);

  const matching = searched.filter((row) => passes(row));
  const sortColumn = sort && columns.find((column) => column.id === sort.id);
  const filteredRows = sortColumn
    ? sortRows(matching, (row) => getColumnValue(sortColumn, row), sort.ascending)
    : matching;

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const page = Math.min(controls.page, totalPages);

  return {
    ...controls,
    columns,
    filters: filters.map((filter) => ({ ...filter, options: getFilterOptions(filter, rows) })),
    hasDates: Boolean(dateOf),
    page,
    total: filteredRows.length,
    visibleRows: filteredRows.slice((page - 1) * pageSize, page * pageSize),
    getAllRows: async () => filteredRows,
    // How many rows a filter choice would show with the other filters applied.
    countFor: (filterId, option) => {
      const filter = filters.find((item) => item.id === filterId);
      return searched.filter((row) => passes(row, filterId) && (!option || String(filter.value(row)) === option)).length;
    },
  };
}
