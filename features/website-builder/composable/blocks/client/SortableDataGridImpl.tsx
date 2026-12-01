"use client";

import React, { useId, useMemo, useState } from "react";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

export interface SortableGridRow {
  label: string;
  category: string;
  metric: number;
  metricUnit?: string;
  delta: string;
  status: "positive" | "warning" | "neutral";
}

const dataGridFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns,
  sortFns,
});

const STATUS_BADGES: Record<SortableGridRow["status"], string> = {
  positive:
    "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  warning:
    "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  neutral:
    "bg-slate-200/70 text-slate-700 dark:bg-white/10 dark:text-slate-300",
};

const columnHelper = createColumnHelper<typeof dataGridFeatures, SortableGridRow>();

export function SortableDataGridImpl({
  surface,
  border,
  shadow,
  heading,
  subheading,
  primaryColumnLabel,
  metricColumnLabel,
  pageSize,
  rows,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  primaryColumnLabel: string;
  metricColumnLabel: string;
  pageSize: number;
  rows: SortableGridRow[];
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: Math.min(Math.max(pageSize || 6, 3), 25),
  });
  const searchId = useId();

  const columns = useMemo(
    () => [
      columnHelper.accessor("label", {
        id: "label",
        header: primaryColumnLabel || "Item",
        cell: (info) => (
          <span className="font-semibold">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor("category", {
        id: "category",
        header: "Segment",
        cell: (info) => (
          <span className={MUTED_TEXT[surface]}>{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor("metric", {
        id: "metric",
        header: metricColumnLabel || "Score",
        cell: (info) => {
          const unit = info.row.original.metricUnit || "";
          return (
            <span className="font-semibold tabular-nums">
              {info.getValue().toLocaleString()}
              {unit ? ` ${unit}` : ""}
            </span>
          );
        },
      }),
      columnHelper.accessor("delta", {
        id: "delta",
        header: "Change",
        cell: (info) => {
          const status = info.row.original.status;
          return (
            <span
              className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${STATUS_BADGES[status]}`}
            >
              {info.getValue()}
            </span>
          );
        },
      }),
    ],
    [metricColumnLabel, primaryColumnLabel, surface],
  );

  const table = useTable<typeof dataGridFeatures, SortableGridRow>(
    {
      features: dataGridFeatures,
      data: rows,
      columns,
      state: {
        sorting,
        globalFilter,
        pagination,
      },
      onSortingChange: setSorting,
      onGlobalFilterChange: setGlobalFilter,
      onPaginationChange: setPagination,
    },
    (state) => state,
  );

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];
  const visibleRows = table.getRowModel().rows;
  const pageCount = Math.max(table.getPageCount(), 1);

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          <div
            className={`flex w-full items-center gap-2 rounded-lg border px-3 sm:w-72 ${
              surface === "matte-dark"
                ? "border-white/15 bg-[#1B2029] text-white"
                : "border-slate-200 bg-white text-slate-900 dark:border-white/12 dark:bg-[#181C24] dark:text-white"
            }`}
          >
            <label htmlFor={searchId} className="sr-only">
              Search rows
            </label>
            <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
            <input
              id={searchId}
              type="search"
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              placeholder="Search grid rows..."
              className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div
          className={`mt-6 hidden overflow-x-auto rounded-xl md:block ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-slate-200 dark:border-white/[0.08]"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <th
                        key={header.id}
                        className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 transition hover:text-[#3B5BDB] dark:hover:text-[#7892FF]"
                          >
                            <table.FlexRender header={header} />
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-60" aria-hidden />
                          </button>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className={`px-5 py-8 text-center text-sm ${SUBTLE_META_TEXT[surface]}`}
                  >
                    No matching rows found.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <td key={cell.id} className="px-5 py-3.5">
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 md:hidden" data-testid="sortable-grid-mobile-list">
          {visibleRows.length === 0 ? (
            <div
              className={`rounded-xl p-6 text-center text-sm ${panelSurface} ${CARD_BORDERS[border]}`}
            >
              No matching rows found.
            </div>
          ) : (
            visibleRows.map((row) => {
              const orig = row.original;
              return (
                <article
                  key={row.id}
                  className={`rounded-xl p-4 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">
                        {orig.label}
                      </h3>
                      <p className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                        {orig.category}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${STATUS_BADGES[orig.status]}`}
                    >
                      {orig.delta}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs dark:border-white/[0.08]">
                    <span className={MUTED_TEXT[surface]}>
                      {metricColumnLabel || "Score"}
                    </span>
                    <span className="font-bold tabular-nums">
                      {orig.metric.toLocaleString()}
                      {orig.metricUnit ? ` ${orig.metricUnit}` : ""}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className={`tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
            Page {pagination.pageIndex + 1} of {pageCount} ·{" "}
            {table.getFilteredRowModel().rows.length} rows
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Previous table page"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium transition hover:bg-slate-100 disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Next table page"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium transition hover:bg-slate-100 disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
