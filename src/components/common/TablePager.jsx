import React, { Fragment } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const pageSizes = [10, 15, 25, 50];

export default function TablePager({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])].filter(
    (number) => number >= 1 && number <= totalPages,
  );

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-4 py-2.5 text-sm text-muted-foreground max-md:justify-center">
      <p className="tabular-nums md:mr-auto max-md:w-full max-md:text-center" aria-live="polite">
        {total ? `${start + 1} to ${Math.min(start + pageSize, total)} of ${total.toLocaleString("en-IN")}` : "No results"}
      </p>
      <div className="flex items-center gap-2">
        <span aria-hidden="true">Rows</span>
        <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange(Number(value))}>
          <SelectTrigger aria-label="Rows per page" className="h-8 w-[68px] text-foreground max-md:h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="min-w-0">
            {pageSizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          className="max-md:size-10"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft />
        </Button>
        {pages.map((number, index) => (
          <Fragment key={number}>
            {index > 0 && number - pages[index - 1] > 1 && <span className="px-0.5">…</span>}
            <Button
              variant={number === page ? "default" : "ghost"}
              size="icon-sm"
              className="tabular-nums max-md:size-10"
              aria-label={`Page ${number}`}
              aria-current={number === page ? "page" : undefined}
              onClick={() => onPageChange(number)}
            >
              {number}
            </Button>
          </Fragment>
        ))}
        <Button
          variant="ghost"
          size="icon-sm"
          className="max-md:size-10"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight />
        </Button>
      </nav>
    </div>
  );
}
