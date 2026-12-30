import { useEffect, useRef, useState } from "react";
import { useTableControls } from "@/hooks/useTableList";
import {
  getColumnValue,
  getFilterOptions,
  matchesWords,
  normalizeColumns,
  sortRows,
} from "@/lib/table";
import { fetchAllPages, getApiError } from "@/services/purchases";

// Lists rows from a paged endpoint. The server handles search, dates and filters marked "server".
// It can't sort or apply the other filters, so those load every matching row and are applied here.
// Set localSearch when the endpoint has no search of its own.
export function useServerTableList({
  fetchPage,
  columns: columnDefs,
  filters = [],
  localSearch = false,
}) {
  const controls = useTableControls();
  const { search, filterValues, from, to, sort, page, pageSize } = controls;
  const columns = normalizeColumns(columnDefs);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState({ key: null, rows: [], total: 0 });
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const localFilters = filters.filter(
    (filter) => !filter.server && filterValues[filter.id],
  );
  const needsAllRows =
    Boolean(sort) || localFilters.length > 0 || Boolean(localSearch && query);
  const params = {
    search: (!localSearch && query) || undefined,
    from: from || undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined,
    ...Object.fromEntries(
      filters
        .filter((filter) => filter.server && filterValues[filter.id])
        .map((filter) => [filter.id, filterValues[filter.id]]),
    ),
  };
  const requestKey = JSON.stringify([
    params,
    needsAllRows ? "all" : [page, pageSize],
    attempt,
  ]);

  useEffect(() => {
    let active = true;
    setError("");
    const request = needsAllRows
      ? fetchAllPages(fetchRef.current, params).then((rows) => ({
          rows,
          total: rows.length,
        }))
      : fetchRef
          .current({ ...params, pageNumber: page, pageSize })
          .then((data) => ({
            rows: data.items || [],
            total: data.totalRecords || 0,
          }));
    request
      .then((data) => active && setResult({ key: requestKey, ...data }))
      .catch((requestError) => active && setError(getApiError(requestError)));
    return () => {
      active = false;
    };
    // requestKey covers every value the request reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const applyLocal = (rows) => {
    const matching = rows.filter(
      (row) =>
        localFilters.every(
          ({ id, value }) => String(value(row)) === filterValues[id],
        ) &&
        (!localSearch ||
          matchesWords(
            columns
              .map((column) => getColumnValue(column, row) ?? "")
              .join(" "),
            query,
          )),
    );
    const sortColumn = sort && columns.find((column) => column.id === sort.id);
    return sortColumn
      ? sortRows(
          matching,
          (row) => getColumnValue(sortColumn, row),
          sort.ascending,
        )
      : matching;
  };

  const localRows = needsAllRows ? applyLocal(result.rows) : null;
  const total = localRows ? localRows.length : result.total;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const loading = !error && result.key !== requestKey;

  // Deleting the last row of the last page leaves the page number out of range.
  useEffect(() => {
    if (!loading && !error && page > totalPages) controls.setPage(totalPages);
  });

  return {
    ...controls,
    columns,
    filters: filters.map((filter) => ({
      ...filter,
      options: getFilterOptions(filter, result.rows),
    })),
    hasDates: true,
    total,
    visibleRows: localRows
      ? localRows.slice((page - 1) * pageSize, page * pageSize)
      : result.rows,
    getAllRows: async () =>
      applyLocal(
        needsAllRows && !loading
          ? result.rows
          : await fetchAllPages(fetchRef.current, params),
      ),
    loading,
    error,
    reload: () => setAttempt((count) => count + 1),
  };
}
