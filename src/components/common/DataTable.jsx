import React, { useState } from "react";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

// Pages describe columns as id/name, key/title or accessorKey/header.
function normalizeColumn(column, index) {
  return {
    ...column,
    id: column.id ?? column.key ?? column.accessorKey ?? `column-${index}`,
    name: column.name ?? column.title ?? column.header,
  };
}

function getRowKey(row, index) {
  return row.id ?? index;
}

export default function DataTable({
  columns: columnDefs = [],
  rows = [],
  onView,
  onEdit,
  onDelete,
  onActivate,
  activateLabel = "Activate",
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
}) {
  const columns = columnDefs.map(normalizeColumn);
  const [selectedKeys, setSelectedKeys] = useState(() => new Set());

  // Only rows on screen can be selected, so drop any that were paged, filtered or deleted away.
  const rowKeys = rows.map(getRowKey);
  const visibleSelected = new Set(
    rowKeys.filter((key) => selectedKeys.has(key)),
  );
  if (visibleSelected.size !== selectedKeys.size) {
    setSelectedKeys(visibleSelected);
  }

  const selectedCount = visibleSelected.size;
  const allSelected =
    rows.length > 0 && selectedCount === new Set(rowKeys).size;

  function toggleAll(checked) {
    setSelectedKeys(new Set(checked === true ? rowKeys : []));
  }

  function toggleRow(key, checked) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (checked === true) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-panel">
      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  aria-label="Select all rows"
                  checked={
                    allSelected || (selectedCount > 0 && "indeterminate")
                  }
                  onCheckedChange={toggleAll}
                  disabled={rows.length === 0}
                />
              </TableHead>
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={column.headerClassName || ""}
                >
                  {column.name}
                </TableHead>
              ))}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 2}
                  className="py-14 text-center text-muted-foreground"
                >
                  <Inbox className="mx-auto mb-3 h-8 w-8 opacity-40" />
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, rowIndex) => (
                <TableRow
                  key={rowKeys[rowIndex]}
                  data-state={
                    selectedKeys.has(rowKeys[rowIndex]) ? "selected" : undefined
                  }
                >
                  <TableCell>
                    <Checkbox
                      aria-label={`Select row ${rowKeys[rowIndex]}`}
                      checked={selectedKeys.has(rowKeys[rowIndex])}
                      onCheckedChange={(checked) =>
                        toggleRow(rowKeys[rowIndex], checked)
                      }
                    />
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={
                        column.cellClassName ||
                        (column.id === "id" ? "whitespace-nowrap" : "")
                      }
                    >
                      {column.render ? column.render(row) : row[column.id]}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 text-muted-foreground">
                      {onActivate && !row.isActive && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onActivate(row)}
                          aria-label={`${activateLabel} ${row.id}`}
                          title={activateLabel}
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {onView && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onView(row)}
                          aria-label="View row"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {onEdit && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onEdit(row)}
                          aria-label="Edit row"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onDelete(row)}
                          aria-label="Delete row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
          {selectedCount > 0 && ` · ${selectedCount} selected`}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
