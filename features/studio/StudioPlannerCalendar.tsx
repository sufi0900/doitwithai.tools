"use client";

import { useMemo } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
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
      className={`group/chip flex min-h-11 w-full min-w-0 items-center gap-1 rounded-md border px-1.5 py-1 text-left text-xs transition lg:min-h-7 ${
        selected
          ? "border-[#4F6BFF]/55 bg-[#4F6BFF]/12 text-slate-900 dark:text-white"
          : "border-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        title={`${entry.title} · ${status.label}${entry.timeLabel ? ` · ${entry.timeLabel}` : ""}`}
        className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
      >
        <span className={`size-1.5 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-medium">{entry.title}</span>
        {!compact && entry.timeLabel && (
          <span className="hidden shrink-0 text-[10px] tabular-nums text-slate-400 xl:inline">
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
          className="hidden shrink-0 rounded p-0.5 text-slate-400 opacity-0 transition hover:bg-white hover:text-[#3B5BDB] group-hover/chip:opacity-100 dark:hover:bg-white/10 dark:hover:text-[#8DA2FF] lg:inline-flex"
        >
          <ArrowUpRight size={12} />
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
  const day = useMemo(() => {
    const [y, m, d] = selectedDateKey.split("-").map(Number);
    const parsed = new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [selectedDateKey]);

  const currentKey = calendarDateKey(day);
  const todayKey = calendarDateKey(new Date());
  const days = plannerMonthDays(day);

  const byDate = useMemo(() => {
    const groups = new Map<string, UnifiedCalendarEntry[]>();
    for (const entry of entries) {
      if (!entry.dateKey) continue;
      const existing = groups.get(entry.dateKey);
      if (existing) existing.push(entry);
      else groups.set(entry.dateKey, [entry]);
    }
    return groups;
  }, [entries]);

  const shownItems = byDate.get(currentKey) || [];
  const tzLabel = getTimeZoneDisplayLabel(timeZone);

  const changeMonth = (step: number) => {
    const next = new Date(day.getFullYear(), day.getMonth() + step, 1);
    onSelectDate(calendarDateKey(next));
    onSelectEntry(null);
  };

  return (
    <section className={`${STUDIO_TOKENS.card} min-w-0 overflow-hidden`} aria-label="Editorial calendar">
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-semibold text-slate-900 dark:text-white" aria-live="polite">
            {monthLabel.format(day)}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
            <Clock size={11} className="text-[#4F6BFF]" />
            Times in {tzLabel}
          </span>
        </div>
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
      </header>

      <div className="grid grid-cols-7 border-y border-slate-200 text-center dark:border-white/10">
        {weekdays.map((label) => (
          <span
            className="py-2 text-xs font-medium text-slate-500 dark:text-slate-400"
            key={label}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((date) => {
          const key = calendarDateKey(date);
          const inMonth = date.getMonth() === day.getMonth();
          const dayEntries = inMonth ? byDate.get(key) || [] : [];
          return (
            <div
              key={key}
              className="min-w-0 border-b border-r border-slate-200 [&:nth-child(7n)]:border-r-0 dark:border-white/10 md:min-h-20 lg:min-h-28"
            >
              <button
                type="button"
                disabled={!inMonth}
                onClick={() => {
                  onSelectDate(key);
                  onSelectEntry(null);
                }}
                aria-label={`${dayLabel.format(date)}, ${dayEntries.length} ${dayEntries.length === 1 ? "article" : "articles"}`}
                aria-current={key === todayKey ? "date" : undefined}
                aria-pressed={key === currentKey}
                className="flex min-h-11 w-full flex-col items-center justify-center gap-0.5 text-xs tabular-nums enabled:hover:bg-slate-50 aria-pressed:bg-[#4F6BFF]/10 aria-pressed:text-[#3B5BDB] aria-[current=date]:font-bold disabled:text-slate-400 dark:enabled:hover:bg-white/5 dark:aria-pressed:text-[#8DA2FF] sm:min-h-8 sm:flex-row sm:justify-between sm:px-2"
              >
                <time dateTime={key}>{date.getDate()}</time>
                {dayEntries.length > 0 && (
                  <span className="flex h-2 items-center gap-0.5 md:hidden" aria-hidden="true">
                    {dayEntries.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className={`size-1.5 rounded-full ${(calendarStatuses[item.status] || calendarStatuses.idea).dot}`}
                      />
                    ))}
                  </span>
                )}
              </button>

              {dayEntries.length > 0 && (
                <>
                  <div className="hidden space-y-0.5 p-1 md:block lg:hidden">
                    {dayEntries.slice(0, 2).map((item) => (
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
                    {dayEntries.length > 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(key);
                          onSelectEntry(null);
                        }}
                        className="w-full px-1.5 py-0.5 text-left text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      >
                        +{dayEntries.length - 2} more
                      </button>
                    )}
                  </div>

                  <div className="hidden space-y-0.5 p-1 lg:block">
                    {dayEntries.slice(0, 3).map((item) => (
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
                    {dayEntries.length > 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(key);
                          onSelectEntry(null);
                        }}
                        className="w-full px-1.5 py-0.5 text-left text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      >
                        +{dayEntries.length - 3} more
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5 px-3 py-3 sm:px-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {dayLabel.format(day)} ({shownItems.length})
          </h3>
          <div className="hidden flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 sm:flex">
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-slate-400" /> Planned</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-violet-500" /> Scheduled</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-[#4F6BFF]" /> In progress</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-amber-500" /> Written</span>
            <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-emerald-500" /> Published</span>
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
    </section>
  );
}
