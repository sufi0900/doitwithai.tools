"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Lock, X } from "lucide-react";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import {
  formatCompactTime,
  getTimeZoneDisplayLabel,
  localDateKeyFromIso,
} from "@/lib/studio/local-datetime";
import {
  calendarDateKey,
  calendarStatuses,
  plannerMonthDays,
  type UnifiedCalendarEntry,
} from "./planner-calendar";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});
const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export function StudioMiniCalendarPopover({
  anchorDateIso,
  targetProjectId,
  entries,
  timeZone,
  onOpenArticle,
  onClose,
}: {
  anchorDateIso: string;
  targetProjectId: string;
  entries: UnifiedCalendarEntry[];
  timeZone: string;
  onOpenArticle: (projectId: string) => void;
  onClose: () => void;
}) {
  const liveQuota = useStudioQuota();
  const plannerLocked = liveQuota.isModuleLocked("editorial_planner");
  const anchorKey =
    localDateKeyFromIso(anchorDateIso, timeZone) || calendarDateKey(new Date());

  const [selectedKey, setSelectedKey] = useState(anchorKey);
  const [viewMonth, setViewMonth] = useState(() => {
    const [y, m] = anchorKey.split("-").map(Number);
    return new Date(y || new Date().getFullYear(), (m || 1) - 1, 1);
  });

  const byDate = useMemo(() => {
    const map = new Map<string, UnifiedCalendarEntry[]>();
    for (const entry of entries) {
      if (!entry.dateKey) continue;
      const list = map.get(entry.dateKey);
      if (list) list.push(entry);
      else map.set(entry.dateKey, [entry]);
    }
    return map;
  }, [entries]);

  const days = plannerMonthDays(viewMonth);
  const selectedEntries = byDate.get(selectedKey) || [];
  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedKey.split("-").map(Number);
    return new Date(y || 2026, (m || 1) - 1, d || 1);
  }, [selectedKey]);

  const tzLabel = getTimeZoneDisplayLabel(timeZone);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-3 backdrop-blur-[1px] sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Article calendar context"
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.12] dark:bg-[#111520]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Calendar size={15} className="text-[#4F6BFF]" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                {MONTH_FORMAT.format(viewMonth)}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Local time: {tzLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() =>
                setViewMonth(
                  new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1),
                )
              }
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() =>
                setViewMonth(
                  new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1),
                )
              }
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
            >
              <ChevronRight size={14} />
            </button>
            <button
              type="button"
              aria-label="Close calendar popover"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="p-3">
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((wd, idx) => (
              <span
                key={`${wd}-${idx}`}
                className="py-1 text-[10px] font-semibold text-slate-400"
              >
                {wd}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const key = calendarDateKey(d);
              const inMonth = d.getMonth() === viewMonth.getMonth();
              const dayItems = inMonth ? byDate.get(key) || [] : [];
              const isTargetDay = key === anchorKey;
              const isSelected = key === selectedKey;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!inMonth}
                  onClick={() => setSelectedKey(key)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs tabular-nums transition ${
                    !inMonth
                      ? "cursor-default text-slate-300 dark:text-slate-700"
                      : isSelected
                        ? "bg-[#4F6BFF] font-semibold text-white shadow-sm"
                        : isTargetDay
                          ? "bg-[#4F6BFF]/15 font-semibold text-[#3B5BDB] ring-1 ring-[#4F6BFF] dark:text-[#8DA2FF]"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{d.getDate()}</span>
                  {dayItems.length > 0 && (
                    <span className="mt-0.5 flex items-center gap-0.5">
                      {dayItems.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          className={`size-1 rounded-full ${
                            isSelected
                              ? "bg-white"
                              : (calendarStatuses[item.status] || calendarStatuses.idea).dot
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {DAY_FORMAT.format(selectedDateObj)} ({selectedEntries.length})
          </p>
          <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
            {selectedEntries.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No articles on this day.
              </p>
            ) : (
              selectedEntries.map((entry) => {
                const isTargetArticle = entry.articleProjectId === targetProjectId;
                const dot = (
                  calendarStatuses[entry.status] || calendarStatuses.idea
                ).dot;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      if (entry.articleProjectId) {
                        onClose();
                        onOpenArticle(entry.articleProjectId);
                      }
                    }}
                    disabled={!entry.articleProjectId}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      isTargetArticle
                        ? "border-[#4F6BFF]/45 bg-[#4F6BFF]/10 text-slate-900 dark:text-white"
                        : "border-slate-200/80 bg-white text-slate-700 hover:border-[#4F6BFF]/40 dark:border-white/[0.08] dark:bg-[#161B28] dark:text-slate-200"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className={`size-2 shrink-0 rounded-full ${dot}`} />
                      <span className="truncate font-medium">{entry.title}</span>
                    </span>
                    <span className="shrink-0 text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                      {entry.timeLabel || formatCompactTime(entry.timestampIso, timeZone)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 dark:border-white/[0.06]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any article to open
            </span>
            {plannerLocked ? (
              <Link
                href="/pricing"
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:underline dark:text-amber-300"
              >
                <Lock size={11} />
                <span>Unlock Calendar (Pro+)</span>
              </Link>
            ) : (
              <Link
                href={`/studio/planner?view=calendar&date=${encodeURIComponent(selectedKey)}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#8DA2FF]"
              >
                <span>Open Full Calendar</span>
                <ArrowRight size={12} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
