"use client";

import { useEffect, useState } from "react";

type ServerClockSnapshot = {
  offsetMs: number;
  cfTimezone: string | null;
  cfCountry: string | null;
  fetchedAtMs: number;
};

let cachedServerClock: ServerClockSnapshot | null = null;
let inflightClockPromise: Promise<ServerClockSnapshot | null> | null = null;
const CLOCK_CACHE_TTL_MS = 5 * 60_000;

async function fetchAuthoritativeClock(): Promise<ServerClockSnapshot | null> {
  if (
    cachedServerClock &&
    Date.now() - cachedServerClock.fetchedAtMs < CLOCK_CACHE_TTL_MS
  ) {
    return cachedServerClock;
  }
  if (!inflightClockPromise) {
    inflightClockPromise = (async () => {
      try {
        const t0 = Date.now();
        const res = await fetch("/api/studio/time", {
          cache: "no-store",
        });
        const t1 = Date.now();
        if (!res.ok) return null;
        const data = (await res.json()) as {
          serverNowMs?: number;
          cfTimezone?: string | null;
          cfCountry?: string | null;
        };
        if (typeof data.serverNowMs !== "number" || !Number.isFinite(data.serverNowMs)) {
          return null;
        }
        // Compensate for half of the round-trip network latency
        const rttHalf = Math.round((t1 - t0) / 2);
        const estimatedClientNow = t0 + rttHalf;
        const snapshot: ServerClockSnapshot = {
          offsetMs: data.serverNowMs - estimatedClientNow,
          cfTimezone: typeof data.cfTimezone === "string" && data.cfTimezone ? data.cfTimezone : null,
          cfCountry: typeof data.cfCountry === "string" && data.cfCountry ? data.cfCountry : null,
          fetchedAtMs: t1,
        };
        cachedServerClock = snapshot;
        return snapshot;
      } catch {
        return null;
      } finally {
        inflightClockPromise = null;
      }
    })();
  }
  return inflightClockPromise;
}

function resolveBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/**
 * Hydration-safe client time zone hook.
 * Returns "UTC" during SSR and initial hydration pass, then upgrades to the
 * authoritative Cloudflare/browser IANA time zone (e.g., "Asia/Karachi", "America/New_York").
 */
export function useClientTimeZone(): string {
  const [timeZone, setTimeZone] = useState("UTC");

  useEffect(() => {
    let active = true;
    const browserTz = resolveBrowserTimeZone();
    setTimeZone(browserTz);
    void fetchAuthoritativeClock().then((snap) => {
      if (!active || !snap?.cfTimezone) return;
      setTimeZone(snap.cfTimezone);
    });
    return () => {
      active = false;
    };
  }, []);

  return timeZone;
}

export interface AuthoritativeClockState {
  nowMs: number;
  timeZone: string;
  country: string | null;
  clockOffsetMs: number;
  clockDriftDetected: boolean;
  synced: boolean;
}

/**
 * Server-synced, hydration-safe authoritative clock hook for scheduling pickers.
 * - Uses Cloudflare Edge UTC time (`serverNowMs`) + edge IANA timezone so even
 *   if a user's device clock or OS timezone is wrong, slots strictly start in
 *   the real future for their country/location.
 * - Ticks every 30s so expired 15-min slots vanish live.
 */
export function useAuthoritativeClock(): AuthoritativeClockState {
  const [state, setState] = useState<AuthoritativeClockState>({
    nowMs: 0,
    timeZone: "UTC",
    country: null,
    clockOffsetMs: 0,
    clockDriftDetected: false,
    synced: false,
  });

  useEffect(() => {
    let active = true;
    let offsetMs = cachedServerClock?.offsetMs ?? 0;
    let tz = cachedServerClock?.cfTimezone || resolveBrowserTimeZone();
    let country = cachedServerClock?.cfCountry ?? null;
    let synced = Boolean(cachedServerClock);

    const publish = () => {
      if (!active) return;
      setState({
        nowMs: Date.now() + offsetMs,
        timeZone: tz,
        country,
        clockOffsetMs: offsetMs,
        clockDriftDetected: synced && Math.abs(offsetMs) > 60_000,
        synced,
      });
    };

    publish();

    void fetchAuthoritativeClock().then((snap) => {
      if (!active || !snap) return;
      offsetMs = snap.offsetMs;
      if (snap.cfTimezone) tz = snap.cfTimezone;
      country = snap.cfCountry;
      synced = true;
      publish();
    });

    const interval = window.setInterval(publish, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return state;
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

export function getZonedDateTimeParts(
  epochMs: number,
  timeZone: string,
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  dateKey: string;
  timeStr: string;
} {
  const safeMs = Number.isFinite(epochMs) && epochMs > 0 ? epochMs : Date.now();
  const date = new Date(safeMs);
  const tz = timeZone || "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const getNum = (type: string, fallback: number) => {
      const raw = parts.find((p) => p.type === type)?.value;
      const num = raw ? Number(raw) : Number.NaN;
      return Number.isFinite(num) ? num : fallback;
    };
    const year = getNum("year", date.getUTCFullYear());
    const month = getNum("month", date.getUTCMonth() + 1);
    const day = getNum("day", date.getUTCDate());
    const hourRaw = getNum("hour", date.getUTCHours());
    const hour = hourRaw === 24 ? 0 : hourRaw;
    const minute = getNum("minute", date.getUTCMinutes());
    return {
      year,
      month,
      day,
      hour,
      minute,
      dateKey: `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      timeStr: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    };
  } catch {
    const iso = date.toISOString();
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      dateKey: iso.slice(0, 10),
      timeStr: iso.slice(11, 16),
    };
  }
}

export function localDateKeyFromIso(
  iso: string | undefined | null,
  timeZone: string,
): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return getZonedDateTimeParts(date.getTime(), timeZone).dateKey;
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
 * Converts a wall-clock date (YYYY-MM-DD) + time (HH:MM) in a specific IANA
 * timezone into an exact UTC ISO string — independent of the device's OS timezone.
 */
export function zonedLocalDateTimeToUtcIso(
  dateKey: string,
  timeStr: string,
  timeZone: string,
): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hhRaw, mmRaw] = (timeStr || "09:00").split(":").map(Number);
  const hh = Number.isFinite(hhRaw) ? hhRaw : 9;
  const mmSnapped = Number.isFinite(mmRaw) ? Math.round(mmRaw / 15) * 15 : 0;
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return new Date(Date.now() + 900_000).toISOString();
  }
  const desiredUtcWallMs = Date.UTC(y, m - 1, d, hh, mmSnapped, 0, 0);
  const tz = timeZone || "UTC";
  if (tz === "UTC") {
    return new Date(desiredUtcWallMs).toISOString();
  }
  // Two-pass fixed-point resolution handles standard offsets and DST boundaries cleanly
  let guessMs = desiredUtcWallMs;
  for (let i = 0; i < 2; i++) {
    const p = getZonedDateTimeParts(guessMs, tz);
    const renderedWallMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0, 0);
    const diffMs = desiredUtcWallMs - renderedWallMs;
    if (diffMs === 0) break;
    guessMs += diffMs;
  }
  return new Date(guessMs).toISOString();
}

/**
 * Converts a local date (YYYY-MM-DD) + time (HH:MM) into a quarter-hour-snapped
 * UTC ISO timestamp, honoring an explicit IANA timezone when provided.
 */
export function localDateTimeToUtcIso(
  dateKey: string,
  timeStr: string,
  timeZone?: string,
): string {
  if (timeZone) {
    return zonedLocalDateTimeToUtcIso(dateKey, timeStr, timeZone);
  }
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
 * Computes the earliest strictly future 15-minute slot in `timeZone` with a
 * safety lead buffer (`minLeadMinutes`, default 5 min).
 *
 * Examples (with 5-min lead):
 * - 9:00 PM -> 9:15 PM today
 * - 9:11 PM -> 9:30 PM today
 * - 11:40 PM -> 11:45 PM today
 * - 11:46 PM or 11:59 PM -> rolls cleanly to tomorrow (12:00 AM / 12:15 AM)
 *   so `dateKey` automatically advances to tomorrow's date.
 */
export function getEarliestValidSlot(
  nowMs: number,
  timeZone: string,
  minLeadMinutes = 5,
): { dateKey: string; timeStr: string; iso: string; epochMs: number } {
  const baseMs = Number.isFinite(nowMs) && nowMs > 0 ? nowMs : Date.now();
  const thresholdMs = baseMs + Math.max(1, minLeadMinutes) * 60_000;
  const slotMs = Math.ceil(thresholdMs / 900_000) * 900_000;
  const parts = getZonedDateTimeParts(slotMs, timeZone);
  return {
    dateKey: parts.dateKey,
    timeStr: parts.timeStr,
    iso: new Date(slotMs).toISOString(),
    epochMs: slotMs,
  };
}

/**
 * Returns only strictly future quarter-hour time options for `dateKey` in `timeZone`.
 * - Past date (< earliest.dateKey): []
 * - Earliest date (today, or tomorrow if after 23:40): only slots >= earliest.timeStr
 * - Any later future date: all 96 quarter-hour slots
 */
/**
 * Freeze window before a scheduled article starts writing (2 minutes).
 * Inside this window, rescheduling is locked so the Durable Object alarm cannot race edits.
 */
export const SCHEDULE_LOCK_WINDOW_MS = 2 * 60_000;

export function isScheduledRunLocked(
  scheduledIso: string | undefined | null,
  nowMs: number,
): boolean {
  if (!scheduledIso) return false;
  const targetMs = Date.parse(scheduledIso);
  if (!Number.isFinite(targetMs)) return false;
  const baseMs = Number.isFinite(nowMs) && nowMs > 0 ? nowMs : Date.now();
  return targetMs - baseMs <= SCHEDULE_LOCK_WINDOW_MS;
}

export interface ScheduleCountdownInfo {
  label: string;
  locked: boolean;
  startingNow: boolean;
  remainingMs: number;
}

export function formatScheduleCountdown(
  scheduledIso: string | undefined | null,
  nowMs: number,
): ScheduleCountdownInfo {
  if (!scheduledIso) {
    return { label: "Scheduled", locked: false, startingNow: false, remainingMs: Number.POSITIVE_INFINITY };
  }
  const targetMs = Date.parse(scheduledIso);
  if (!Number.isFinite(targetMs)) {
    return { label: "Scheduled", locked: false, startingNow: false, remainingMs: Number.POSITIVE_INFINITY };
  }
  const baseMs = Number.isFinite(nowMs) && nowMs > 0 ? nowMs : Date.now();
  const remainingMs = targetMs - baseMs;
  if (remainingMs <= 0) {
    return { label: "Starting now…", locked: true, startingNow: true, remainingMs: 0 };
  }
  const locked = remainingMs <= SCHEDULE_LOCK_WINDOW_MS;
  const totalMinutes = Math.ceil(remainingMs / 60_000);
  if (remainingMs <= 60_000) {
    return { label: "Starts in <1m", locked: true, startingNow: false, remainingMs };
  }
  if (totalMinutes < 60) {
    return { label: `Starts in ${totalMinutes}m`, locked, startingNow: false, remainingMs };
  }
  const totalHours = Math.floor(totalMinutes / 60);
  const remMins = totalMinutes % 60;
  if (totalHours < 24) {
    return {
      label: remMins > 0 ? `Starts in ${totalHours}h ${remMins}m` : `Starts in ${totalHours}h`,
      locked: false,
      startingNow: false,
      remainingMs,
    };
  }
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return {
    label: remHours > 0 ? `Starts in ${days}d ${remHours}h` : `Starts in ${days}d`,
    locked: false,
    startingNow: false,
    remainingMs,
  };
}

/**
 * Returns the set of 15-minute local wall-clock slots ("HH:MM") already booked on `dateKey`.
 * Snaps each ISO downward to its 15-minute bucket so server-side owner jitter (0-4 min)
 * still maps cleanly back to the user's chosen 15-minute slot.
 */
export function getBookedSlotSetForDate(
  dateKey: string,
  bookedIsos: ReadonlyArray<string | undefined | null>,
  timeZone: string,
): Set<string> {
  const booked = new Set<string>();
  if (!dateKey || !bookedIsos.length) return booked;
  const tz = timeZone || "UTC";
  for (const iso of bookedIsos) {
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) continue;
    const parts = getZonedDateTimeParts(ms, tz);
    if (parts.dateKey !== dateKey) continue;
    const snappedMin = Math.floor(parts.minute / 15) * 15;
    booked.add(
      `${String(parts.hour).padStart(2, "0")}:${String(snappedMin).padStart(2, "0")}`,
    );
  }
  return booked;
}

export function getValidQuarterHourOptionsForDate(
  dateKey: string,
  nowMs: number,
  timeZone: string,
  minLeadMinutes = 5,
  bookedIsos?: ReadonlyArray<string | undefined | null>,
): Array<{ value: string; label: string; booked?: boolean }> {
  const earliest = getEarliestValidSlot(nowMs, timeZone, minLeadMinutes);
  if (!dateKey || dateKey < earliest.dateKey) return [];
  const base =
    dateKey === earliest.dateKey
      ? QUARTER_HOUR_OPTIONS.filter((opt) => opt.value >= earliest.timeStr)
      : QUARTER_HOUR_OPTIONS;
  if (!bookedIsos?.length) return base;
  const bookedSet = getBookedSlotSetForDate(dateKey, bookedIsos, timeZone);
  if (bookedSet.size === 0) return base;
  return base.map((opt) =>
    bookedSet.has(opt.value)
      ? { value: opt.value, label: `${opt.label} (Booked)`, booked: true }
      : opt,
  );
}

/**
 * Finds the next recommended Authority-paced local slot at least `minHoursApart`
 * away from any existing scheduled runs (default 9:00 AM local time), strictly
 * anchored to authoritative `nowMs` and `timeZone`.
 */
export function getNextRecommendedSlot(
  existingScheduledIsos: string[],
  minHoursApart = 24,
  nowMs?: number,
  timeZone?: string,
): { dateKey: string; timeStr: string; iso: string } {
  const baseMs = typeof nowMs === "number" && nowMs > 0 ? nowMs : Date.now();
  const tz = timeZone || resolveBrowserTimeZone();
  const earliest = getEarliestValidSlot(baseMs, tz, 5);
  const existingMs = existingScheduledIsos
    .map((iso) => new Date(iso).getTime())
    .filter((ms) => Number.isFinite(ms));

  const minGapMs = minHoursApart * 3_600_000;

  // Start checking from earliest valid date at 09:00 (or earliest slot if today past 09:00)
  for (let dayOffset = 0; dayOffset < 60; dayOffset++) {
    const probeMs = earliest.epochMs + dayOffset * 86_400_000;
    const probeDateKey = getZonedDateTimeParts(probeMs, tz).dateKey;
    const candidateTime =
      probeDateKey === earliest.dateKey && earliest.timeStr > "09:00"
        ? earliest.timeStr
        : "09:00";
    const candidateIso = zonedLocalDateTimeToUtcIso(probeDateKey, candidateTime, tz);
    const ms = new Date(candidateIso).getTime();
    const conflict = existingMs.some((ex) => Math.abs(ex - ms) < minGapMs);
    if (!conflict && ms >= earliest.epochMs) {
      return {
        dateKey: probeDateKey,
        timeStr: candidateTime,
        iso: candidateIso,
      };
    }
  }

  return {
    dateKey: earliest.dateKey,
    timeStr: earliest.timeStr,
    iso: earliest.iso,
  };
}
