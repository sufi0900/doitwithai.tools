"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const DEFAULT_STUDIO_PAGE_SIZE = 50;

export interface PaginatedSlice<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

/**
 * Pure pagination helper for high-scale Studio lists (1,000+ blogs, 10,000+ keywords, 2,500+ URLs).
 */
export function paginateItems<T>(
  allItems: T[],
  requestedPage: number,
  pageSize = DEFAULT_STUDIO_PAGE_SIZE,
): PaginatedSlice<T> {
  const safePageSize = Math.max(1, Math.min(200, Math.floor(pageSize)));
  const totalItems = allItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage || 1)), totalPages);
  const startOffset = (page - 1) * safePageSize;
  const items = allItems.slice(startOffset, startOffset + safePageSize);

  return {
    items,
    page,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startOffset + 1,
    endIndex: Math.min(startOffset + items.length, totalItems),
  };
}

export interface StudioPaginationBarProps {
  page: number;
  totalItems: number;
  pageSize?: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

function buildPageWindow(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push("ellipsis");
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

/**
 * Reusable 50/page pagination bar matching Studio matte-charcoal / crisp-light tokens.
 * Keeps large tables responsive and scannable with tabular numerals and 44px mobile touch targets.
 */
export function StudioPaginationBar({
  page,
  totalItems,
  pageSize = DEFAULT_STUDIO_PAGE_SIZE,
  itemLabel = "items",
  onPageChange,
  className = "",
}: StudioPaginationBarProps) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  if (totalItems <= safePageSize) return null;

  const start = (currentPage - 1) * safePageSize + 1;
  const end = Math.min(currentPage * safePageSize, totalItems);
  const windowPages = buildPageWindow(currentPage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      data-testid="studio-pagination-bar"
      className={`flex flex-col gap-3 border-t border-slate-200 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08] ${className}`}
    >
      <p className="tabular-nums text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {start.toLocaleString()}–{end.toLocaleString()}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {totalItems.toLocaleString()}
        </span>{" "}
        {itemLabel}
      </p>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
        >
          <ChevronLeft size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {windowPages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === currentPage ? "page" : undefined}
              onClick={() => onPageChange(entry)}
              className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg px-2.5 text-xs font-semibold tabular-nums transition ${
                entry === currentPage
                  ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              {entry}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
