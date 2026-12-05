"use client";

import { accountSessionStorage } from "@/lib/auth/session-isolation";
import { studioSiteKey } from "@/lib/studio/site-scope";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { STUDIO_TOKENS } from "./ui";
import { calendarDateKey, calendarStatuses, plannerMonthDays } from "./planner-calendar";
import type { EditorialPlannerItem } from "@/lib/studio/types";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
const dayLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });

function ArticleChip({ item, selected, onClick }: { item: EditorialPlannerItem; selected: boolean; onClick: () => void }) {
  const status = calendarStatuses[item.status] || calendarStatuses.idea;
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} title={`${item.title} · ${status.label}`}
      className="flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-md border border-transparent px-1.5 py-1 text-left text-xs text-slate-700 hover:bg-slate-100 aria-pressed:border-[#4F6BFF]/45 aria-pressed:bg-[#4F6BFF]/10 dark:text-slate-200 dark:hover:bg-white/10 lg:min-h-7">
      <span className={`size-1.5 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{item.title}</span>
      <span className="shrink-0 text-slate-500 dark:text-slate-400 sm:sr-only">{status.label}</span>
    </button>
  );
}

export function StudioPlannerCalendar({ items, activeItem, onSelect, siteId }: {
  items: EditorialPlannerItem[];
  siteId?: string;
  activeItem: string | null;
  onSelect: (id: string | null) => void;
}) {
  const calendarSessionKey = studioSiteKey(siteId, "planner:calendarDate");
  const [day, setDay] = useState(() => new Date());
  useEffect(() => {
    try {
      const key = accountSessionStorage.getItem(calendarSessionKey);
      if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      const saved = new Date(`${key}T12:00:00`);
      if (calendarDateKey(saved) === key) setDay(saved);
    } catch {}
  }, [calendarSessionKey]);
  const currentKey = calendarDateKey(day);
  const todayKey = calendarDateKey(new Date());
  const days = plannerMonthDays(day);
  const byDate = useMemo(() => {
    const groups = new Map<string, EditorialPlannerItem[]>();
    for (const item of items) {
      const existing = groups.get(item.dueDate);
      if (existing) existing.push(item);
      else groups.set(item.dueDate, [item]);
    }
    return groups;
  }, [items]);

  const shownItems = byDate.get(currentKey) || [];
  const chooseDay = (date: Date, itemId: string | null = null) => {
    setDay(date);
    onSelect(itemId);
    try { accountSessionStorage.setItem(calendarSessionKey, calendarDateKey(date)); } catch {}
  };
  const changeMonth = (step: number) => chooseDay(new Date(day.getFullYear(), day.getMonth() + step, 1));

  return (
    <section className={`${STUDIO_TOKENS.card} min-w-0 overflow-hidden`} aria-label="Editorial calendar">
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <h2 className="font-semibold" aria-live="polite">{monthLabel.format(day)}</h2>
        <div className="flex items-center gap-1.5">
          <button type="button" className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`} aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft size={15} /></button>
          <button type="button" className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`} onClick={() => chooseDay(new Date())}>Today</button>
          <button type="button" className={`${STUDIO_TOKENS.secondaryBtn} min-h-9`} aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight size={15} /></button>
        </div>
      </header>
      <div className="grid grid-cols-7 border-y border-slate-200 text-center dark:border-white/10">
        {weekdays.map((label) => <span className="py-2 text-xs font-medium text-slate-500 dark:text-slate-400" key={label}>{label}</span>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((date) => {
          const key = calendarDateKey(date);
          const inMonth = date.getMonth() === day.getMonth();
          const entries = inMonth ? byDate.get(key) || [] : [];
          return (
            <div key={key} className="min-w-0 border-b border-r border-slate-200 [&:nth-child(7n)]:border-r-0 dark:border-white/10 lg:min-h-24">
              <button type="button" disabled={!inMonth} onClick={() => chooseDay(date)}
                aria-label={`${dayLabel.format(date)}, ${entries.length} ${entries.length === 1 ? "article" : "articles"}`}
                aria-current={key === todayKey ? "date" : undefined} aria-pressed={key === currentKey}
                className="flex min-h-11 w-full flex-col items-center justify-center gap-0.5 text-xs tabular-nums enabled:hover:bg-slate-50 aria-pressed:bg-[#4F6BFF]/10 aria-[current=date]:font-bold disabled:text-slate-400 dark:enabled:hover:bg-white/5 sm:flex-row sm:justify-between sm:px-2">
                <time dateTime={key}>{date.getDate()}</time>
                {entries.length > 0 && (
                  <span className="flex h-2 items-center gap-0.5 lg:hidden" aria-hidden="true">
                    {entries.slice(0, 3).map((item) => <span key={item.id} className={`size-1.5 rounded-full ${(calendarStatuses[item.status] || calendarStatuses.idea).dot}`} />)}
                  </span>
                )}
              </button>
              {entries.length > 0 && (
                <div className="hidden space-y-0.5 p-0.5 lg:block">
                  {entries.slice(0, 3).map((item) => <ArticleChip key={item.id} item={item} selected={activeItem === item.id}
                    onClick={() => chooseDay(date, item.id)} />)}
                  {entries.length > 3 && <button type="button" onClick={() => chooseDay(date)} className="w-full px-1.5 py-1 text-left text-xs text-slate-500 dark:text-slate-400">+{entries.length - 3} more</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="space-y-1 px-3 py-2.5 sm:px-4">
        <h3 className="text-xs font-semibold">{dayLabel.format(day)}</h3>
        {shownItems.length
          ? shownItems.map((item) => <ArticleChip key={item.id} item={item} selected={activeItem === item.id} onClick={() => onSelect(item.id)} />)
          : <p className="text-xs text-slate-500 dark:text-slate-400">No articles scheduled for this day.</p>}
      </div>
    </section>
  );
}
