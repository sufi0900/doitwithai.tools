"use client";

import { useEffect, useState } from "react";

/**
 * Hydration-safe client time zone hook.
 * Returns "UTC" during SSR and initial hydration pass, then upgrades to the
 * browser's resolved IANA time zone (e.g., "Asia/Karachi", "America/New_York").
 */
export function useClientTimeZone(): string {
  const [timeZone, setTimeZone] = useState("UTC");

  useEffect(() => {
    try {
      const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (resolved) setTimeZone(resolved);
    } catch {
      // Keep UTC fallback in restricted environments
    }
  }, []);

  return timeZone;
}

export function getTimeZoneDisplayLabel(timeZone: string): string {
  if (!timeZone || timeZone === "UTC") return "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(new Date());
    const abbr = parts.find((p) => p.type === "timeZoneName")?.value;
    const offsetParts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());
    const offset = offsetParts.find((p) => p.type === "timeZoneName")?.value;
    if (abbr && offset && abbr !== offset) return `${abbr} (${offset})`;
    return abbr || offset || timeZone;
  } catch {
    return timeZone;
  }
}

export function localDateKeyFromIso(
  iso: string | undefined | null,
  timeZone: string,
): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC
  }
  return date.toISOString().slice(0, 10);
}

export function formatCompactDate(
  iso: string | undefined | null,
  timeZone: string,
): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const tz = timeZone || "UTC";
  const targetKey = localDateKeyFromIso(iso, tz);
  const nowKey = localDateKeyFromIso(new Date().toISOString(), tz);
  if (targetKey && targetKey === nowKey) return "Today";

  const yesterday = new Date(Date.now() - 86_400_000);
  const yesterdayKey = localDateKeyFromIso(yesterday.toISOString(), tz);
  if (targetKey && targetKey === yesterdayKey) return "Yesterday";

  const currentYear = nowKey.slice(0, 4);
  const targetYear = targetKey.slice(0, 4);
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      month: "short",
      day: "numeric",
      ...(targetYear && currentYear && targetYear !== currentYear
        ? { year: "numeric" }
        : {}),
    }).format(date);
  } catch {
    return targetKey || "—";
  }
}

export function formatCompactTime(
  iso: string | undefined | null,
  timeZone: string,
): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone || "UTC",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return "";
  }
}

export function formatFullLocalDateTime(
  iso: string | undefined | null,
  timeZone: string,
): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const tz = timeZone || "UTC";
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
    return `${formatted} · ${getTimeZoneDisplayLabel(tz)}`;
  } catch {
    return date.toISOString();
  }
}

/**
 * Converts a local date (YYYY-MM-DD) + time (HH:MM) into a quarter-hour-snapped
 * UTC ISO timestamp, safe across client timezones.
 */
export function localDateTimeToUtcIso(dateKey: string, timeStr: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hhRaw, mmRaw] = (timeStr || "09:00").split(":").map(Number);
  const hh = Number.isFinite(hhRaw) ? hhRaw : 9;
  const mmSnapped = Number.isFinite(mmRaw) ? Math.round(mmRaw / 15) * 15 : 0;
  const local = new Date(y, (m || 1) - 1, d || 1, hh, mmSnapped, 0, 0);
  if (Number.isNaN(local.getTime())) {
    return new Date(Date.now() + 3_600_000).toISOString();
  }
  return local.toISOString();
}

export const QUARTER_HOUR_OPTIONS: Array<{ value: string; label: string }> = (() => {
  const options: Array<{ value: string; label: string }> = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 15, 30, 45]) {
      const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      const ampm = h < 12 ? "AM" : "PM";
      options.push({
        value,
        label: `${hour12}:${String(m).padStart(2, "0")} ${ampm}`,
      });
    }
  }
  return options;
})();

/**
 * Finds the next recommended Authority-paced local slot at least `minHoursApart`
 * away from any existing scheduled runs (default 9:00 AM local time).
 */
export function getNextRecommendedSlot(
  existingScheduledIsos: string[],
  minHoursApart = 24,
): { dateKey: string; timeStr: string; iso: string } {
  const existingMs = existingScheduledIsos
    .map((iso) => new Date(iso).getTime())
    .filter((ms) => Number.isFinite(ms));

  const minGapMs = minHoursApart * 3_600_000;
  const candidate = new Date();
  candidate.setDate(candidate.getDate() + 1);
  candidate.setHours(9, 0, 0, 0);

  for (let attempt = 0; attempt < 60; attempt++) {
    const ms = candidate.getTime();
    const conflict = existingMs.some((ex) => Math.abs(ex - ms) < minGapMs);
    if (!conflict && ms > Date.now() + 900_000) {
      const year = candidate.getFullYear();
      const month = String(candidate.getMonth() + 1).padStart(2, "0");
      const day = String(candidate.getDate()).padStart(2, "0");
      return {
        dateKey: `${year}-${month}-${day}`,
        timeStr: "09:00",
        iso: candidate.toISOString(),
      };
    }
    candidate.setDate(candidate.getDate() + 1);
  }

  const fallback = new Date(Date.now() + 86_400_000);
  fallback.setHours(9, 0, 0, 0);
  const year = fallback.getFullYear();
  const month = String(fallback.getMonth() + 1).padStart(2, "0");
  const day = String(fallback.getDate()).padStart(2, "0");
  return {
    dateKey: `${year}-${month}-${day}`,
    timeStr: "09:00",
    iso: fallback.toISOString(),
  };
}
