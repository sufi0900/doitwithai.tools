import type { EditorialTaskStatus } from "@/lib/studio/types";

export function calendarDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

export function plannerMonthDays(month: Date) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const first = new Date(year, index, 1);
  const offset = (first.getDay() + 6) % 7;
  const length = Math.ceil((offset + new Date(year, index + 1, 0).getDate()) / 7) * 7;
  return Array.from({ length }, (_, day) => new Date(year, index, day + 1 - offset));
}

export const calendarStatuses = {
  idea: { label: "Draft", dot: "bg-slate-400" },
  outlined: { label: "Draft", dot: "bg-slate-400" },
  drafting: { label: "In progress", dot: "bg-[#4F6BFF]" },
  review: { label: "In review", dot: "bg-amber-500" },
  scheduled: { label: "Scheduled", dot: "bg-violet-500" },
  published: { label: "Published", dot: "bg-emerald-500" },
} satisfies Record<EditorialTaskStatus, { label: string; dot: string }>;
