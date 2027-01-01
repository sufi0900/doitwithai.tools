"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  RotateCcw,
  X,
} from "lucide-react";
import { getTimeZoneDisplayLabel } from "@/lib/studio/local-datetime";
import { STUDIO_TOKENS } from "./ui";
import {
  calendarDateKey,
  calendarStatuses,
  plannerMonthDays,
  type UnifiedCalendarEntry,
} from "./planner-calendar";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
const dayLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });

const DEFAULT_COL_WEIGHTS = [1, 1, 1, 1, 1, 1, 1];
const MIN_COL_FR = 0.72;
const MAX_COL_FR = 1.9;
const DEFAULT_ROW_HEIGHT = 128;
const MIN_ROW_HEIGHT = 112;
const MAX_ROW_HEIGHT = 360;
const CALENDAR_LAYOUT_STORAGE_KEY = "doitwithai_studio_calendar_layout_v1";

type CalendarFilterMode = "active" | "in-progress" | "scheduled" | "written" | "all";

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function statusPillClasses(status: UnifiedCalendarEntry["status"]): string {
  switch (status) {
    case "published":
      return "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300";
    case "review":
      return "border-[#4F6BFF]/35 bg-[#4F6BFF]/12 text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9AABFF]";
    case "scheduled":
      return "border-violet-500/35 bg-violet-500/12 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-300";
    case "drafting":
      return "border-sky-500/35 bg-sky-500/12 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300";
    default:
      return "border-slate-300/80 bg-slate-100/90 text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-300";
  }
}

function entryCardClasses(
  status: UnifiedCalendarEntry["status"],
  selected: boolean,
): string {
  if (selected) {
    return "border-[#3B5BDB] bg-[#3B5BDB]/12 text-[#1E2E7A] shadow-xs ring-1 ring-[#3B5BDB]/25 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/20 dark:text-white dark:ring-[#4F6BFF]/35";
  }
  switch (status) {
    case "published":
      return "border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-900 hover:border-emerald-500/45 hover:bg-emerald-500/[0.13] dark:border-emerald-400/20 dark:bg-emerald-500/[0.12] dark:text-emerald-100";
    case "review":
      return "border-amber-500/30 bg-amber-500/[0.09] text-amber-950 hover:border-amber-500/50 hover:bg-amber-500/[0.14] dark:border-amber-400/25 dark:bg-amber-500/[0.12] dark:text-amber-100";
    case "scheduled":
      return "border-violet-500/25 bg-violet-500/[0.08] text-violet-950 hover:border-violet-500/45 hover:bg-violet-500/[0.13] dark:border-violet-400/20 dark:bg-violet-500/[0.12] dark:text-violet-100";
    case "drafting":
      return "border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.07] text-slate-900 hover:border-[#3B5BDB]/45 hover:bg-[#3B5BDB]/[0.12] dark:border-[#4F6BFF]/25 dark:bg-[#4F6BFF]/[0.13] dark:text-slate-100";
    default:
      return "border-slate-200/90 bg-slate-50/90 text-slate-800 hover:border-slate-300 hover:bg-slate-100 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]";
  }
}

function EntryChip({
  entry,
  selected,
  compact,
  onClick,
  onQuickOpen,
}: {
  entry: UnifiedCalendarEntry;
  selected: boolean;
  compact?: boolean;
  onClick: () => void;
  onQuickOpen?: () => void;
}) {
  const status = calendarStatuses[entry.status] || calendarStatuses.idea;
  return (
    <div
      className={`group/chip flex w-full min-w-0 items-center gap-1 rounded-lg border px-2 py-1.5 text-left text-xs shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition ${entryCardClasses(entry.status, selected)}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        title={`${entry.title} · ${status.label}${entry.timeLabel ? ` · ${entry.timeLabel}` : ""}`}
        className="flex min-w-0 flex-1 flex-col gap-0.5 text-left"
      >
        <span className="flex w-full min-w-0 items-center gap-1.5">
          <span className={`size-2 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-[12px] font-semibold leading-tight">{entry.title}</span>
        </span>
        {!compact && entry.timeLabel && (
          <span className="pl-3.5 text-[11px] font-medium tabular-nums opacity-70">
            {entry.timeLabel}
          </span>
        )}
      </button>
      {entry.articleProjectId && onQuickOpen && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickOpen();
          }}
          title="Open article in Writer"
          aria-label={`Open ${entry.title} in Writer`}
          className="hidden shrink-0 rounded-md p-1 text-slate-400 opacity-0 transition hover:bg-white hover:text-[#3B5BDB] group-hover/chip:opacity-100 dark:hover:bg-white/10 dark:hover:text-[#8DA2FF] lg:inline-flex"
        >
          <ArrowUpRight size={13} />
        </button>
      )}
    </div>
  );
}

export function StudioPlannerCalendar({
  entries,
  timeZone,
  selectedDateKey,
  onSelectDate,
  activeEntryId,
  onSelectEntry,
  onQuickOpenEntry,
}: {
  entries: UnifiedCalendarEntry[];
  timeZone: string;
  selectedDateKey: string;
  onSelectDate: (dateKey: string) => void;
  activeEntryId: string | null;
  onSelectEntry: (entry: UnifiedCalendarEntry | null) => void;
  onQuickOpenEntry?: (entry: UnifiedCalendarEntry) => void;
}) {
  const [filterMode, setFilterMode] = useState<CalendarFilterMode>("active");
  const [expandedDateKey, setExpandedDateKey] = useState<string | null>(null);
  const [colWeights, setColWeights] = useState<number[]>(DEFAULT_COL_WEIGHTS);
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({});
  const gridContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(CALENDAR_LAYOUT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { cols?: number[]; rows?: Record<string, number> };
      if (Array.isArray(parsed.cols) && parsed.cols.length === 7) {
        setColWeights(parsed.cols.map((v) => clamp(Number(v) || 1, MIN_COL_FR, MAX_COL_FR)));
      }
      if (parsed.rows && typeof parsed.rows === "object") {
        const nextRows: Record<number, number> = {};
        for (const [k, v] of Object.entries(parsed.rows)) {
          const idx = Number(k);
          if (Number.isInteger(idx) && idx >= 0 && idx < 6) {
            nextRows[idx] = clamp(Number(v) || DEFAULT_ROW_HEIGHT, MIN_ROW_HEIGHT, MAX_ROW_HEIGHT);
          }
        }
        setRowHeights(nextRows);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const persistLayout = (cols: number[], rows: Record<number, number>) => {
    try {
      window.sessionStorage.setItem(CALENDAR_LAYOUT_STORAGE_KEY, JSON.stringify({ cols, rows }));
    } catch {
      /* ignore */
    }
  };

  const isCustomLayout = useMemo(
    () =>
      colWeights.some((w) => Math.abs(w - 1) > 0.02) ||
      Object.values(rowHeights).some((h) => Math.abs(h - DEFAULT_ROW_HEIGHT) > 2),
    [colWeights, rowHeights],
  );

  const handleResetLayout = () => {
    setColWeights(DEFAULT_COL_WEIGHTS);
    setRowHeights({});
    persistLayout(DEFAULT_COL_WEIGHTS, {});
  };

  const startColResize = (colIndex: number, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const containerWidth = gridContainerRef.current?.getBoundingClientRect().width || 980;
    const startX = event.clientX;
    const startWeights = [...colWeights];
    const totalFr = startWeights.reduce((acc, w) => acc + w, 0);

    const onMove = (moveEvent: MouseEvent) => {
      const deltaPx = moveEvent.clientX - startX;
      const deltaFr = (deltaPx / containerWidth) * totalFr;
      const leftStart = startWeights[colIndex];
      const rightStart = startWeights[colIndex + 1];
      const pairSum = leftStart + rightStart;
      const nextLeft = clamp(leftStart + deltaFr, MIN_COL_FR, Math.min(MAX_COL_FR, pairSum - MIN_COL_FR));
      const nextRight = clamp(pairSum - nextLeft, MIN_COL_FR, MAX_COL_FR);
      const adjustedLeft = pairSum - nextRight;
      const next = [...startWeights];
      next[colIndex] = Number(adjustedLeft.toFixed(3));
      next[colIndex + 1] = Number(nextRight.toFixed(3));
      setColWeights(next);
      persistLayout(next, rowHeights);
    };

    const onUp = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const startRowResize = (weekIndex: number, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const startY = event.clientY;
    const startHeight = rowHeights[weekIndex] ?? DEFAULT_ROW_HEIGHT;

    const onMove = (moveEvent: MouseEvent) => {
      const nextHeight = Math.round(clamp(startHeight + (moveEvent.clientY - startY), MIN_ROW_HEIGHT, MAX_ROW_HEIGHT));
      setRowHeights((prev) => {
        const updated = { ...prev, [weekIndex]: nextHeight };
        persistLayout(colWeights, updated);
        return updated;
      });
    };

    const onUp = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const day = useMemo(() => {
    const [y, m, d] = selectedDateKey.split("-").map(Number);
    const parsed = new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [selectedDateKey]);

  const currentKey = calendarDateKey(day);
  const todayKey = calendarDateKey(new Date());
  const days = plannerMonthDays(day);

  const weeks = useMemo(() => {
    const rows: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      rows.push(days.slice(i, i + 7));
    }
    return rows;
  }, [days]);

  const filteredEntries = useMemo(() => {
    if (filterMode === "all") return entries;
    if (filterMode === "active") {
      return entries.filter(
        (e) =>
          e.status === "drafting" ||
          e.status === "scheduled" ||
          e.status === "review" ||
          e.status === "published",
      );
    }
    if (filterMode === "in-progress") {
      return entries.filter((e) => e.status === "drafting");
    }
    if (filterMode === "written") {
      return entries.filter((e) => e.status === "review" || e.status === "published");
    }
    return entries.filter((e) => e.status === "scheduled");
  }, [entries, filterMode]);

  const byDate = useMemo(() => {
    const groups = new Map<string, UnifiedCalendarEntry[]>();
    for (const entry of filteredEntries) {
      if (!entry.dateKey) continue;
      const existing = groups.get(entry.dateKey);
      if (existing) existing.push(entry);
      else groups.set(entry.dateKey, [entry]);
    }
    return groups;
  }, [filteredEntries]);

  const shownItems = byDate.get(currentKey) || [];
  const expandedDayItems = expandedDateKey ? byDate.get(expandedDateKey) || [] : [];
  const expandedDayDate = useMemo(() => {
    if (!expandedDateKey) return null;
    const [y, m, d] = expandedDateKey.split("-").map(Number);
    const parsed = new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, [expandedDateKey]);

  const tzLabel = getTimeZoneDisplayLabel(timeZone);
  const gridTemplateColumns = useMemo(
    () => colWeights.map((w) => `minmax(0, ${w}fr)`).join(" "),
    [colWeights],
  );

  const changeMonth = (step: number) => {
    const next = new Date(day.getFullYear(), day.getMonth() + step, 1);
    onSelectDate(calendarDateKey(next));
    onSelectEntry(null);
    setExpandedDateKey(null);
  };

  return (
    <section className={`${STUDIO_TOKENS.card} min-w-0 overflow-hidden`} aria-label="Editorial calendar">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white" aria-live="polite">
            {monthLabel.format(day)}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
            <Clock size={12} className="text-[#3B5BDB] dark:text-[#6B8AFF]" />
            Times in {tzLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 p-0.5 text-[11px] dark:border-white/[0.08] dark:bg-white/[0.03]">
            {(
              [
                { id: "active", label: "Active & Written" },
                { id: "in-progress", label: "In Progress" },
                { id: "scheduled", label: "Scheduled" },
                { id: "written", label: "Written" },
                { id: "all", label: "All" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterMode(opt.id)}
                className={`rounded-md px-2 py-1 font-medium transition ${
                  filterMode === opt.id
                    ? "bg-white text-slate-900 shadow-sm dark:bg-[#1E2433] dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isCustomLayout && (
            <button
              type="button"
              onClick={handleResetLayout}
              title="Reset resized calendar columns and rows"
              className={`${STUDIO_TOKENS.ghostBtn} h-8 px-2 text-[11px]`}
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Reset Grid</span>
            </button>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`}
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`}
              onClick={() => {
                onSelectDate(todayKey);
                onSelectEntry(null);
              }}
            >
              Today
            </button>
            <button
              type="button"
              className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`}
              aria-label="Next month"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </header>

      <div ref={gridContainerRef} className="min-w-0">
        <div
          className="grid border-y border-slate-200 text-center dark:border-white/10"
          style={{ gridTemplateColumns }}
        >
          {weekdays.map((label, colIdx) => (
            <div
              key={label}
              className="relative select-none border-r border-slate-200/75 bg-slate-50/75 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 last:border-r-0 dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-slate-400"
            >
              {label}
              {colIdx < 6 && (
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={`Resize ${label} column`}
                  title="Drag to resize column width (double-click to reset)"
                  onMouseDown={(e) => startColResize(colIdx, e)}
                  onDoubleClick={handleResetLayout}
                  className="group/colhandle absolute -right-1 top-0 z-10 hidden h-full w-2 cursor-col-resize items-center justify-center lg:flex"
                >
                  <span className="h-4 w-0.5 rounded-full bg-transparent transition group-hover/colhandle:bg-[#4F6BFF]" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {weeks.map((week, weekIdx) => {
            const rowHeight = rowHeights[weekIdx] ?? DEFAULT_ROW_HEIGHT;
            const lgVisibleLimit = Math.max(3, Math.floor((rowHeight - 48) / 28));
            const mdVisibleLimit = Math.max(2, Math.floor((rowHeight - 48) / 28));

            return (
              <div key={weekIdx} className="relative">
                <div className="grid" style={{ gridTemplateColumns }}>
                  {week.map((date) => {
                    const key = calendarDateKey(date);
                    const inMonth = date.getMonth() === day.getMonth();
                    const dayEntries = inMonth ? byDate.get(key) || [] : [];
                    const hasOverflow = dayEntries.length > lgVisibleLimit;
                    return (
                      <div
                        key={key}
                        style={{ minHeight: `${Math.max(rowHeight, 136)}px` }}
                        className={`flex min-w-0 flex-col border-r border-slate-200/80 transition last:border-r-0 dark:border-white/[0.07] ${
                          !inMonth
                            ? "bg-slate-50/55 dark:bg-black/15"
                            : key === todayKey
                              ? "bg-[#3B5BDB]/[0.03] dark:bg-[#4F6BFF]/[0.05]"
                              : "bg-white hover:bg-slate-50/50 dark:bg-[#181C26] dark:hover:bg-white/[0.02]"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!inMonth}
                          onClick={() => {
                            onSelectDate(key);
                            if (dayEntries.length > 0) {
                              setExpandedDateKey(key);
                            } else {
                              onSelectEntry(null);
                            }
                          }}
                          aria-label={`${dayLabel.format(date)}, ${dayEntries.length} ${dayEntries.length === 1 ? "article" : "articles"}`}
                          aria-current={key === todayKey ? "date" : undefined}
                          aria-pressed={key === currentKey}
                          className="flex min-h-10 w-full items-center justify-between gap-1 px-2.5 pt-1.5 text-xs tabular-nums enabled:hover:bg-slate-50/70 disabled:text-slate-400 dark:enabled:hover:bg-white/[0.04] dark:disabled:text-slate-600"
                        >
                          <time
                            dateTime={key}
                            className={`inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold transition ${
                              key === todayKey
                                ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
                                : key === currentKey
                                  ? "bg-[#3B5BDB]/15 text-[#3B5BDB] dark:bg-[#4F6BFF]/25 dark:text-[#9AABFF]"
                                  : inMonth
                                    ? "text-slate-700 dark:text-slate-200"
                                    : "text-slate-400 dark:text-slate-600"
                            }`}
                          >
                            {date.getDate()}
                          </time>
                          {dayEntries.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <span className="flex h-2 items-center gap-0.5 md:hidden" aria-hidden="true">
                                {dayEntries.slice(0, 3).map((item) => (
                                  <span
                                    key={item.id}
                                    className={`size-1.5 rounded-full ${(calendarStatuses[item.status] || calendarStatuses.idea).dot}`}
                                  />
                                ))}
                              </span>
                              <span
                                title={`View all ${dayEntries.length} articles on ${dayLabel.format(date)}`}
                                className={`hidden items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold md:inline-flex ${
                                  hasOverflow
                                    ? "bg-[#4F6BFF]/15 text-[#3B5BDB] dark:bg-[#4F6BFF]/25 dark:text-[#9AABFF]"
                                    : "bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400"
                                }`}
                              >
                                {dayEntries.length}
                                {hasOverflow && <Maximize2 size={9} />}
                              </span>
                            </span>
                          )}
                        </button>

                        {dayEntries.length > 0 && (
                          <>
                            <div className="hidden space-y-0.5 p-1 md:block lg:hidden">
                              {dayEntries.slice(0, mdVisibleLimit).map((item) => (
                                <EntryChip
                                  key={item.id}
                                  entry={item}
                                  compact
                                  selected={activeEntryId === item.id}
                                  onClick={() => {
                                    onSelectDate(key);
                                    onSelectEntry(item);
                                  }}
                                />
                              ))}
                              {dayEntries.length > mdVisibleLimit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectDate(key);
                                    setExpandedDateKey(key);
                                  }}
                                  className="w-full rounded px-1.5 py-0.5 text-left text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#4F6BFF]/10 dark:text-[#9AABFF]"
                                >
                                  +{dayEntries.length - mdVisibleLimit} more · View all
                                </button>
                              )}
                            </div>

                            <div className="hidden space-y-0.5 p-1 lg:block">
                              {dayEntries.slice(0, lgVisibleLimit).map((item) => (
                                <EntryChip
                                  key={item.id}
                                  entry={item}
                                  selected={activeEntryId === item.id}
                                  onClick={() => {
                                    onSelectDate(key);
                                    onSelectEntry(item);
                                  }}
                                  onQuickOpen={
                                    onQuickOpenEntry ? () => onQuickOpenEntry(item) : undefined
                                  }
                                />
                              ))}
                              {dayEntries.length > lgVisibleLimit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectDate(key);
                                    setExpandedDateKey(key);
                                  }}
                                  className="w-full rounded px-1.5 py-0.5 text-left text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#4F6BFF]/10 dark:text-[#9AABFF]"
                                >
                                  +{dayEntries.length - lgVisibleLimit} more · View all
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Safe, bounded week-row height resize handle */}
                <div
                  role="separator"
                  aria-orientation="horizontal"
                  aria-label={`Resize week ${weekIdx + 1} row height`}
                  title="Drag vertically to expand or shrink this week row (double-click to reset)"
                  onMouseDown={(e) => startRowResize(weekIdx, e)}
                  onDoubleClick={handleResetLayout}
                  className="group/rowhandle absolute -bottom-1 left-0 right-0 z-10 hidden h-2 cursor-row-resize items-center justify-center lg:flex"
                >
                  <span className="h-0.5 w-16 rounded-full bg-transparent transition group-hover/rowhandle:w-32 group-hover/rowhandle:bg-[#4F6BFF]" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-slate-200 px-3 py-3 dark:border-white/10 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {dayLabel.format(day)} ({shownItems.length})
          </h3>
          <div className="hidden flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 sm:flex">
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-slate-400" /> Planned</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-violet-500" /> Scheduled</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-[#4F6BFF]" /> In progress</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-amber-500" /> Written</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-emerald-500" /> Published</span>
            <span className="hidden text-xs text-slate-400 xl:inline">· Drag grid edges to resize</span>
          </div>
        </div>
        {shownItems.length > 0 ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {shownItems.map((item) => (
              <EntryChip
                key={item.id}
                entry={item}
                selected={activeEntryId === item.id}
                onClick={() => onSelectEntry(item)}
                onQuickOpen={
                  onQuickOpenEntry ? () => onQuickOpenEntry(item) : undefined
                }
              />
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No articles scheduled or written for this day.
          </p>
        )}
      </div>

      {expandedDateKey && expandedDayDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px] animate-studioBackdropIn motion-reduce:animate-none"
          onClick={() => setExpandedDateKey(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`All articles for ${dayLabel.format(expandedDayDate)}`}
        >
          <div
            className={`${STUDIO_TOKENS.card} flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden shadow-2xl animate-studioModalIn motion-reduce:animate-none`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {dayLabel.format(expandedDayDate)}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {expandedDayItems.length} {expandedDayItems.length === 1 ? "article" : "articles"} · Click any item to inspect or open in Writer
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpandedDateKey(null)}
                aria-label="Close day articles list"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto px-2 py-2 dark:divide-white/[0.06]">
              {expandedDayItems.map((item) => {
                const status = calendarStatuses[item.status] || calendarStatuses.idea;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedDateKey(null);
                        onSelectDate(expandedDateKey);
                        onSelectEntry(item);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusPillClasses(item.status)}`}
                        >
                          <span className={`size-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                        {item.timeLabel && (
                          <span className="text-xs tabular-nums text-slate-400">
                            {item.timeLabel}
                          </span>
                        )}
                        {item.wordCount !== undefined && item.wordCount > 0 && (
                          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            · {item.wordCount.toLocaleString()} words
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      {item.targetKeyword && (
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          Keyword: {item.targetKeyword}
                        </p>
                      )}
                    </button>
                    {onQuickOpenEntry && (
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedDateKey(null);
                          onQuickOpenEntry(item);
                        }}
                        className={`${STUDIO_TOKENS.secondaryBtn} h-8 shrink-0 px-2.5 text-[11px]`}
                      >
                        <span>Open</span>
                        <ArrowUpRight size={12} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
