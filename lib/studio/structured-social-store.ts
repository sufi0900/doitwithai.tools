"use client";

/**
 * Structured Social & Email Payload Store (Phase 4)
 * File: lib/studio/structured-social-store.ts
 *
 * Persists platform-native StructuredSocialPayload objects per (sourceId, platform)
 * in browser localStorage without breaking existing StudioWorkspaceState or
 * CanonicalBlogProjectState schemas.
 */

import type {
  StructuredSocialPayload,
  StudioSocialPlatformKey,
} from "@/lib/studio/social-prompts";

const STORAGE_KEY = "doitwithai_studio_structured_social_v1";

export interface StoredStructuredSocialRecord {
  sourceId: string;
  platform: StudioSocialPlatformKey;
  payload: StructuredSocialPayload;
  source: "ai" | "deterministic-fallback" | "manual";
  updatedAtIso: string;
}

type StructuredSocialMap = Record<string, StoredStructuredSocialRecord>;

function makeRecordKey(
  sourceId: string,
  platform: StudioSocialPlatformKey,
): string {
  return `${sourceId}::${platform}`;
}

function readAllRecords(): StructuredSocialMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as StructuredSocialMap;
  } catch {
    return {};
  }
}

function writeAllRecords(records: StructuredSocialMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStructuredSocialRecord(
  sourceId: string,
  platform: StudioSocialPlatformKey,
): StoredStructuredSocialRecord | null {
  if (!sourceId) return null;
  const map = readAllRecords();
  return map[makeRecordKey(sourceId, platform)] || null;
}

export function saveStructuredSocialRecord(
  sourceId: string,
  platform: StudioSocialPlatformKey,
  payload: StructuredSocialPayload,
  source: "ai" | "deterministic-fallback" | "manual" = "manual",
): StoredStructuredSocialRecord {
  const record: StoredStructuredSocialRecord = {
    sourceId,
    platform,
    payload,
    source,
    updatedAtIso: new Date().toISOString(),
  };
  const map = readAllRecords();
  map[makeRecordKey(sourceId, platform)] = record;
  writeAllRecords(map);
  return record;
}

export function deleteStructuredSocialRecordsForSource(sourceId: string): void {
  if (!sourceId) return;
  const map = readAllRecords();
  const prefix = `${sourceId}::`;
  let changed = false;
  for (const key of Object.keys(map)) {
    if (key.startsWith(prefix)) {
      delete map[key];
      changed = true;
    }
  }
  if (changed) {
    writeAllRecords(map);
  }
}
