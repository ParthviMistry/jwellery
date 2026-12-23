import React from "react";
import { AlertTriangle, ArrowDown, ArrowUp, CalendarCheck, ChevronsUpDown, Inbox, RotateCw, SearchX } from "lucide-react";
import RowActions from "@/components/common/RowActions";
import TablePager from "@/components/common/TablePager";
import TableToolbar from "@/components/common/TableToolbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, stickyCellClass, stickyHeadClass } from "@/components/ui/table";
import { getColumnValue } from "@/lib/table";
import { cn } from "@/lib/utils";

const actionCellClass = "w-px before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border max-md:before:hidden";
const mobileCellClass =
  "px-2 max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1 max-md:text-right max-md:first:pl-0 max-md:last:pr-0";
const mobileLabelClass =
  "max-md:before:shrink-0 max-md:before:font-normal max-md:before:text-muted-foreground max-md:before:content-[attr(data-label)]";

function SortableHead({ column, sort, onSort }) {
  if (column.sortable === false) {
    return <TableHead className={cn("px-2", column.align === "right" && "text-right", column.headerClassName)}>{column.name}</TableHead>;
  }

  const active = sort?.id === column.id;
  const Icon = !active ? ChevronsUpDown : sort.ascending ? ArrowUp : ArrowDown;

  return (
    <TableHead
      aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"}
      className={cn("px-2", column.align === "right" && "text-right", column.headerClassName)}
    >
      <button
        type="button"
        onClick={() => onSort(column.id)}
        className={cn(
          "group/sort inline-flex items-center align-middle gap-1 rounded transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
          column.align === "right" && "flex-row-reverse",
          active && "text-foreground",
        )}
      >
        {column.name}
        <Icon
          aria-hidden="true"
          className={cn("h-3.5 w-3.5", !active && "opacity-0 group-hover/sort:opacity-70 group-focus-visible/sort:opacity-70")}
        />
      </button>
    </TableHead>
  );
}

function Message({ icon: Icon, title, description, tone, action }) {
  return (
    <div role={tone === "error" ? "alert" : undefined} className="flex flex-col items-center px-6 py-14 text-center">
      <Icon aria-hidden="true" className={cn("h-8 w-8", tone === "error" ? "text-destructive" : "text-muted-foreground")} />
      <p className="mt-3 font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function LoadingRows() {
  return (
    <div role="status" className="divide-y divide-border">
      <span className="sr-only">Loading</span>
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex h-12 animate-pulse items-center gap-6 px-4 motion-reduce:animate-none">
          <div className="h-3.5 w-1/4 rounded bg-foreground/10" />
          <div className="h-3.5 w-1/5 rounded bg-foreground/10" />
          <div className="hidden h-3.5 w-1/6 rounded bg-foreground/10 md:block" />
          <div className="ml-auto h-3.5 w-16 rounded bg-foreground/10" />
        </div>
      ))}
    </div>
  );
}

// The shared list card: toolbar, sortable table and pager. Rows become stacked cards on phones.
//   list               from useTableList or useServerTableList
//   actions(row)       RowActions props for full control, or use onEdit / onDelete / onActivate
//   empty              { icon, title, description, action } for a list that has no records at all
//   tabs, footer       optional content above the toolbar and below the pager
export default function DataTable({
  list,
  actions,
  onEdit,
  onDelete,
  onActivate,
  activateLabel = "Activate",
  loading = false,
  error = "",
  onRetry,
  empty = {},
  searchPlaceholder,
  sortOptions,
  hiddenFilters,
  disabled,
  tabs,
  footer,
}) {
  const columns = list.columns.filter((column) => !column.exportOnly);
  const primaryId = (columns.find((column) => column.primary) ?? columns.find((column) => !column.image))?.id;
  const hasImage = columns.some((column) => column.image);
  const hasActions = Boolean(actions || onEdit || onDelete || onActivate);

  function getActions(row, index) {
    const name = String(row.name ?? row.id ?? `row ${index + 1}`);
    if (actions) return { name, ...actions(row) };
    return {
      name,
      edit: onEdit && (() => onEdit(row)),
      onDelete: onDelete && (() => onDelete(row)),
      children: onActivate && !row.isActive && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-foreground max-md:size-11"
          onClick={() => onActivate(row)}
          aria-label={`${activateLabel} ${name}`}
          title={activateLabel}
        >
          <CalendarCheck />
        </Button>
      ),
    };
  }

  function renderBody() {
    if (loading) return <LoadingRows />;
    if (error) {
      return (
        <Message
          icon={AlertTriangle}
          tone="error"
          title="Couldn't load this list"
          description={error}
          action={onRetry && <Button variant="outline" onClick={onRetry}><RotateCw /> Try again</Button>}
        />
      );
    }
    if (list.total === 0) {
      return list.isFiltered ? (
        <Message
          icon={SearchX}
          title="Nothing matches"
          description="Try fewer filters or a different search."
          action={<Button variant="outline" onClick={list.clear}>Clear filters</Button>}
        />
      ) : (
        <Message icon={empty.icon || Inbox} title={empty.title || "Nothing to show yet"} description={empty.description} action={empty.action} />
      );
    }

    // Explicit roles keep table semantics when the phone layout changes how the elements display.
    return (
      <Table role="table" className="max-md:block max-md:text-sm">
        <TableHeader role="rowgroup" className="max-md:sr-only">
          <TableRow role="row">
            {columns.map((column) =>
              column.image ? (
                <TableHead key={column.id} className="w-14"><span className="sr-only">{column.name}</span></TableHead>
              ) : (
                <SortableHead key={column.id} column={column} sort={list.sort} onSort={list.toggleSort} />
              ),
            )}
            {hasActions && (
              <TableHead className={cn(stickyHeadClass, actionCellClass)}><span className="sr-only">Actions</span></TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody role="rowgroup" className="max-md:block">
          {list.visibleRows.map((row, index) => (
            <TableRow role="row" key={row.id ?? index} className="max-md:relative max-md:grid max-md:px-4 max-md:py-3">
              {columns.map((column) => {
                const value = getColumnValue(column, row);
                const primary = column.id === primaryId;
                return (
                  <TableCell
                    role="cell"
                    key={column.id}
                    data-label={column.name}
                    className={cn(
                      column.align === "right" && "text-right tabular-nums",
                      primary && "font-medium",
                      mobileCellClass,
                      !primary && !column.image && mobileLabelClass,
                      primary && "max-md:-order-1 max-md:justify-start max-md:text-left max-md:text-base",
                      column.image && "w-14 pr-0 max-md:-order-2 max-md:w-auto max-md:justify-start",
                      column.cellClassName,
                    )}
                  >
                    <div className="max-md:min-w-0 max-md:[overflow-wrap:anywhere]">
                      {column.render ? column.render(row) : (value === null || value === undefined || value === "" ? "—" : value)}
                    </div>
                  </TableCell>
                );
              })}
              {hasActions && (
                <TableCell
                  role="cell"
                  className={cn(
                    stickyCellClass,
                    actionCellClass,
                    "max-md:w-auto max-md:bg-transparent max-md:p-0 max-md:last:pr-0",
                    hasImage ? "max-md:absolute max-md:right-4 max-md:top-3" : "max-md:static",
                  )}
                >
                  <RowActions {...getActions(row, index)} />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      {tabs}
      <TableToolbar
        list={list}
        searchPlaceholder={searchPlaceholder}
        sortOptions={sortOptions}
        hiddenFilters={hiddenFilters}
        disabled={disabled}
      />
      {renderBody()}
      {!loading && !error && (
        <TablePager
          page={list.page}
          pageSize={list.pageSize}
          total={list.total}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
        />
      )}
      {footer && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">{footer}</p>}
    </Card>
  );
}
