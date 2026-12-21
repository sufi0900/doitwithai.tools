"use client";

import {
  buildTrashMeta,
  deleteWriterCloudCopy,
  getCachedCloudSummaryUpdatedAt,
  isProjectPermanentlyDeleted,
  listWriterCloudSummaries,
  permanentlyDeleteWriterCloudCopy,
  readWriterCloudCopy,
  restoreWriterCloudCopy,
  softDeleteWriterCloudCopy,
} from "@/features/writer-workspace/writer-cloud";
import { accountLocalStorage, accountStorageGeneration, accountStorageScope, onAccountStorageReset } from "@/lib/auth/session-isolation";
/**
 * Phase 2 Core Deliverable: IndexedDB Multi-Project Workspace, Autosave History & Portable .JSON Backup Engine
 * File: lib/blog-writer/project-storage-db.ts
 *
 * Built & Signed by: Nova-Forge (Flagship Studio Persistence & Workspace Engineer)
 * Execution Cost: 0 LLM Tokens (100% client-side IndexedDB + localStorage)
 *
 * Upstream (Phase 1 — Aegis-Prime):
 *  - CanonicalBlogProjectState, DEFAULT_FLAGSHIP_BLOG_PROJECT, createEmptyBlogProjectState
 *    from '@/lib/blog-writer/canonical-state'
 *  - runFullDeterministicSeoScorecard, applyOneClickSeoAutoFixes
 *    from '@/lib/blog-writer/deterministic-analyzers'
 *
 * Storage layout:
 *  - IndexedDB database `DoItWithAI_BlogStudio_DB` (version 1), object store `projects` keyed by `projectId`
 *    → holds the FULL CanonicalBlogProjectState (incl. rendered PNG/SVG data URLs for infographics).
 *  - localStorage key `doitwithai_blog_projects_index_v1`
 *    → lightweight BlogProjectMetaSummary[] for instant sidebar rendering before IndexedDB resolves.
 *  - If IndexedDB is unavailable (SSR, Safari private mode, blocked storage) every call transparently
 *    falls back to an in-memory Map so the Studio UI never crashes.
 *
 * Downstream (Phases 3–10):
 *  - useBlogProjectWorkspace() → Stage1InputHub, Stage2OutlineArchitect, Stage4..6, GrandBlogWriterStudio
 *    Pass `activeProject` as `project` and `updateProject` (alias `setActiveProject`) as `onChange`.
 *  - saveBlogProject(), loadBlogProjectById(), listSavedBlogProjects(), exportBlogProjectJsonFile()
 *    → Phase 9 (.ZIP /project-backup/) and Phase 10 (route unification).
 *  - serializeBlogProjectToJson() → Phase 9 zip bundler can embed the exact same backup payload.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_FLAGSHIP_BLOG_PROJECT,
} from "@/lib/blog-writer/canonical-state";
import type { CanonicalBlogProjectState } from "@/lib/blog-writer/canonical-state";
import {
  applyOneClickSeoAutoFixes,
} from "@/lib/blog-writer/deterministic-analyzers";

import {
  createNewBlogProjectState, deepClone, generateBlogProjectId, isPlainObject,
  normalizeBlogProjectState, withFreshScorecard, type BlogStudioVariant, type CreateNewBlogProjectOptions,
} from "./project-state";
export { createNewBlogProjectState, generateBlogProjectId, normalizeBlogProjectState, withFreshScorecard } from "./project-state";
export type { BlogStudioVariant, CreateNewBlogProjectOptions } from "./project-state";

/* -------------------------------------------------------------------------- */
/* Constants & public types                                                    */
/* -------------------------------------------------------------------------- */

export const BLOG_STUDIO_DB_NAME = "DoItWithAI_BlogStudio_DB";
export const BLOG_STUDIO_DB_VERSION = 1;
export const BLOG_STUDIO_PROJECTS_STORE = "projects";
import { studioSiteKey } from "@/lib/studio/site-scope";

export const BLOG_PROJECTS_INDEX_STORAGE_KEY = "doitwithai_blog_projects_index_v1";
export const BLOG_ACTIVE_PROJECT_STORAGE_KEY = "doitwithai_blog_active_project_v1";
export const BLOG_PROJECT_AUTOSAVE_DEBOUNCE_MS = 2500;
export const BLOG_PROJECT_FILE_FORMAT = "doitwithai.blogproject";
export const BLOG_PROJECT_FILE_VERSION = 1;

/** Lightweight sidebar record persisted in localStorage. */
export interface BlogProjectMetaSummary {
  projectId: string;
  projectTitle: string;
  metaTitle?: string;
  urlSlug?: string;
  primaryKeyword: string;
  createdAtIso?: string;
  updatedAtIso: string;
  overallScore: number;
  wordCount: number;
  siteId?: string;
  siteUrl?: string;
  runStatus?: string;
  backgroundCheckpoint?: string;
  deletedAtIso?: string;
  trashExpiresAtIso?: string;
}

/** Envelope written into every `<slug>.blogproject.json` backup file. */
export interface BlogProjectJsonEnvelope {
  format: typeof BLOG_PROJECT_FILE_FORMAT;
  version: typeof BLOG_PROJECT_FILE_VERSION;
  exportedAtIso: string;
  exportedBy: string;
  project: CanonicalBlogProjectState;
}

export type BlogProjectUpdater =
  | CanonicalBlogProjectState
  | ((previous: CanonicalBlogProjectState) => CanonicalBlogProjectState);

export interface BlogProjectWorkspaceApi {
  activeProject: CanonicalBlogProjectState;
  /** Replace or functionally update the active project. Triggers 2.5s debounced autosave. */
  updateProject: (next: BlogProjectUpdater) => void;
  /** Alias of updateProject (name used in docs/GRAND_AI_BLOG_WRITER_MASTER_BLUEPRINT.md). */
  setActiveProject: (next: BlogProjectUpdater) => void;
  projectList: BlogProjectMetaSummary[];
  createNewProject: (options?: CreateNewBlogProjectOptions) => Promise<CanonicalBlogProjectState>;
  switchProject: (projectId: string) => Promise<void>;
  removeProject: (projectId: string) => Promise<void>;
  /** Alias of removeProject (name used in the blueprint doc). */
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId?: string) => Promise<CanonicalBlogProjectState | null>;
  exportJson: (project?: CanonicalBlogProjectState) => void;
  importJson: (jsonText: string) => Promise<CanonicalBlogProjectState>;
  runOneClickAutoFix: () => void;
  /** Flush any pending debounced autosave immediately. */
  saveNow: () => Promise<void>;
  isSaving: boolean;
  isHydrated: boolean;
  /** True while a different saved project is being resolved and activated. */
  isSwitchingProject: boolean;
  hasUnsavedChanges: boolean;
  lastSavedIso: string | null;
  /** Alias of lastSavedIso (name used in the blueprint doc). */
  lastSavedAt: string | null;
  storageError: string | null;
  storageBackend: "indexeddb" | "memory";
}

/* -------------------------------------------------------------------------- */
/* Pure helpers (SSR-safe, unit-testable)                                      */
/* -------------------------------------------------------------------------- */

/** Counts words exactly like the Phase 1 scorecard falls back to when no scorecard exists yet. */
function countProjectWords(project: CanonicalBlogProjectState): number {
  const text = project.sections
    .map(
      (s) =>
        `${s.h2Text} ${s.bodyMarkdown} ${s.subHeadings.map((sub) => `${sub.h3Text} ${sub.bodyMarkdown}`).join(" ")}`
    )
    .join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

export function buildBlogProjectMetaSummary(
  project: CanonicalBlogProjectState
): BlogProjectMetaSummary {
  return {
    siteId: project.writerWorkspace?.studioWebsite?.id,
    siteUrl: project.brandSiteUrl,
    projectId: project.projectId,
    projectTitle: project.projectTitle || project.metaPack.h1Title || "Untitled Blog Project",
    primaryKeyword: project.keywordCluster.primaryKeyword,
    updatedAtIso: project.updatedAtIso,
    overallScore: project.scorecard?.overallScore ?? 0,
    wordCount: project.scorecard?.totalWordCount ?? countProjectWords(project),
    deletedAtIso: project.trashMeta?.deletedAtIso,
    trashExpiresAtIso: project.trashMeta?.trashExpiresAtIso,
  };
}

/** Serializes a project into the portable envelope (also reused by the Phase 9 .ZIP bundler). */
export function serializeBlogProjectToJson(project: CanonicalBlogProjectState): string {
  const envelope: BlogProjectJsonEnvelope = {
    format: BLOG_PROJECT_FILE_FORMAT,
    version: BLOG_PROJECT_FILE_VERSION,
    exportedAtIso: new Date().toISOString(),
    exportedBy: "DoItWithAI.tools · Grand AI Blog, Article & Content Writer Studio",
    project,
  };
  return JSON.stringify(envelope, null, 2);
}

/**
 * Parses a `.blogproject.json` string (envelope or bare project object).
 * Always assigns a fresh projectId so importing never overwrites an existing project.
 */
export function importBlogProjectJsonFile(jsonString: string): CanonicalBlogProjectState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error("Could not parse file: it is not valid JSON.");
  }
  const candidate =
    isPlainObject(parsed) && parsed.format === BLOG_PROJECT_FILE_FORMAT && "project" in parsed
      ? parsed.project
      : parsed;
  const normalized = normalizeBlogProjectState(candidate);
  const now = new Date().toISOString();
  return withFreshScorecard(
    {
      ...normalized,
      projectId: generateBlogProjectId(),
      createdAtIso: now,
      updatedAtIso: now,
    },
    false
  );
}

/** Alias kept for the Master Hand-Off naming (`importBlogProjectJsonString`). */
export const importBlogProjectJsonString = importBlogProjectJsonFile;

export function blogProjectFileName(project: CanonicalBlogProjectState): string {
  const slug =
    (project.metaPack.urlSlug || project.projectTitle || "blog-project")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "blog-project";
  return `${slug}.blogproject.json`;
}

/* -------------------------------------------------------------------------- */
/* localStorage metadata index                                                 */
/* -------------------------------------------------------------------------- */

function hasLocalStorage(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
}

export function readBlogProjectIndex(siteId?: string): BlogProjectMetaSummary[] {
  if (!hasLocalStorage()) return [];
  try {
    const raw = accountLocalStorage.getItem(siteId ? studioSiteKey(siteId, "writer:projectIndex") : BLOG_PROJECTS_INDEX_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is BlogProjectMetaSummary => isPlainObject(x) && typeof x.projectId === "string")
      .sort((a, b) => (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""));
  } catch {
    return [];
  }
}

function writeBlogProjectIndex(list: BlogProjectMetaSummary[], siteId?: string): void {
  if (!hasLocalStorage()) return;
  try {
    const sorted = [...list].sort((a, b) => (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""));
    accountLocalStorage.setItem(siteId ? studioSiteKey(siteId, "writer:projectIndex") : BLOG_PROJECTS_INDEX_STORAGE_KEY, JSON.stringify(sorted));
  } catch {
    /* quota exceeded or storage blocked — IndexedDB remains the source of truth */
  }
}

function upsertIndexEntry(summary: BlogProjectMetaSummary): void {
  const list = readBlogProjectIndex(summary.siteId).filter((x) => x.projectId !== summary.projectId);
  list.push(summary);
  writeBlogProjectIndex(list, summary.siteId);
}

function removeIndexEntry(projectId: string, siteId?: string): void {
  if (siteId) {
    writeBlogProjectIndex(readBlogProjectIndex(siteId).filter((x) => x.projectId !== projectId), siteId);
  }
  writeBlogProjectIndex(readBlogProjectIndex(undefined).filter((x) => x.projectId !== projectId), undefined);
}

function readActiveProjectId(): string | null {
  if (!hasLocalStorage()) return null;
  try {
    return accountLocalStorage.getItem(BLOG_ACTIVE_PROJECT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeActiveProjectId(projectId: string): void {
  if (!hasLocalStorage()) return;
  try {
    accountLocalStorage.setItem(BLOG_ACTIVE_PROJECT_STORAGE_KEY, projectId);
  } catch {
    /* ignore */
  }
}

/* -------------------------------------------------------------------------- */
/* IndexedDB layer (with in-memory fallback)                                   */
/* -------------------------------------------------------------------------- */

const memoryStore = new Map<string, CanonicalBlogProjectState>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

onAccountStorageReset(() => {
  const previous = dbPromise;
  dbPromise = null;
  memoryStore.clear();
  void previous?.then((db) => db?.close());
});

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.indexedDB !== "undefined" && window.indexedDB !== null;
  } catch {
    return false;
  }
}

const INDEXED_DB_OPEN_TIMEOUT_MS = 3_000;

function openBlogStudioDb(): Promise<IDBDatabase | null> {
  const scope = accountStorageScope();
  const generation = accountStorageGeneration();
  if (!scope || !isIndexedDbAvailable()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    let settled = false;
    const finish = (db: IDBDatabase | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!db && generation === accountStorageGeneration()) dbPromise = null;
      resolve(db);
    };

    const timer = setTimeout(() => {
      finish(null);
    }, INDEXED_DB_OPEN_TIMEOUT_MS);

    let request: IDBOpenDBRequest;
    try {
      request = window.indexedDB.open(`${BLOG_STUDIO_DB_NAME}:${scope}`, BLOG_STUDIO_DB_VERSION);
    } catch {
      finish(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BLOG_STUDIO_PROJECTS_STORE)) {
        const store = db.createObjectStore(BLOG_STUDIO_PROJECTS_STORE, { keyPath: "projectId" });
        store.createIndex("updatedAtIso", "updatedAtIso", { unique: false });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      if (settled || generation !== accountStorageGeneration()) {
        db.close();
        return;
      }
      db.onversionchange = () => {
        db.close();
        if (generation === accountStorageGeneration()) dbPromise = null;
      };
      db.onclose = () => {
        if (generation === accountStorageGeneration()) dbPromise = null;
      };
      finish(db);
    };
    request.onerror = () => finish(null);
    request.onblocked = () => finish(null);
  });

  return dbPromise;
}

function runStoreRequest<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(BLOG_STUDIO_PROJECTS_STORE, mode);
    const request = operation(tx.objectStore(BLOG_STUDIO_PROJECTS_STORE));
    let result: T;
    request.onsuccess = () => {
      result = request.result;
    };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error ?? request.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

export async function getBlogStorageBackend(): Promise<"indexeddb" | "memory"> {
  return (await openBlogStudioDb()) ? "indexeddb" : "memory";
}

/* -------------------------------------------------------------------------- */
/* Public async CRUD API                                                       */
/* -------------------------------------------------------------------------- */

function isSummaryExpiredTrash(summary: BlogProjectMetaSummary, nowMs = Date.now()): boolean {
  if (!summary.deletedAtIso) return false;
  const expiresMs = Date.parse(summary.trashExpiresAtIso || "");
  return Number.isFinite(expiresMs) && nowMs >= expiresMs;
}

/** Lists saved projects (newest first). By default returns only active (non-trashed) projects. */
export async function listSavedBlogProjects(
  options: { includeTrashed?: boolean } = {},
): Promise<BlogProjectMetaSummary[]> {
  const generation = accountStorageGeneration();
  if (!accountStorageScope()) return [];
  const includeTrashed = Boolean(options.includeTrashed);
  const nowMs = Date.now();
  const fromMemory = [...memoryStore.values()]
    .filter((proj) => !isProjectPermanentlyDeleted(proj, nowMs))
    .map(buildBlogProjectMetaSummary);

  const mergeWithMemory = (items: BlogProjectMetaSummary[]): BlogProjectMetaSummary[] => {
    const byId = new Map<string, BlogProjectMetaSummary>();
    for (const item of items) {
      if (isSummaryExpiredTrash(item, nowMs)) continue;
      const current = byId.get(item.projectId);
      if (
        !current ||
        current.updatedAtIso < item.updatedAtIso ||
        (current.updatedAtIso === item.updatedAtIso && Boolean(item.deletedAtIso) !== Boolean(current.deletedAtIso))
      ) {
        byId.set(item.projectId, item);
      }
    }
    for (const mem of fromMemory) {
      if (isSummaryExpiredTrash(mem, nowMs)) continue;
      const existing = byId.get(mem.projectId);
      if (
        !existing ||
        (mem.updatedAtIso || "") >= (existing.updatedAtIso || "")
      ) {
        byId.set(mem.projectId, mem);
      }
    }
    return [...byId.values()]
      .filter((item) => includeTrashed || !item.deletedAtIso)
      .sort((a, b) => (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""));
  };

  const [db, cloud] = await Promise.all([openBlogStudioDb(), listWriterCloudSummaries()]);
  if (generation !== accountStorageGeneration()) return [];
  const cloudSummaries: BlogProjectMetaSummary[] = cloud.flatMap((item) => {
    try {
      if (isProjectPermanentlyDeleted(item, nowMs)) return [];
      return [
        {
          projectId: item.projectId,
          projectTitle: item.projectTitle,
          metaTitle: item.metaTitle,
          urlSlug: item.urlSlug,
          primaryKeyword: item.primaryKeyword,
          createdAtIso: item.createdAtIso,
          updatedAtIso: item.updatedAtIso,
          overallScore: item.overallScore,
          wordCount: item.wordCount,
          siteId: item.siteId,
          siteUrl: item.siteUrl,
          runStatus: item.runStatus,
          backgroundCheckpoint: item.backgroundCheckpoint,
          deletedAtIso: item.trashMeta?.deletedAtIso,
          trashExpiresAtIso: item.trashMeta?.trashExpiresAtIso,
        },
      ];
    } catch {
      return [];
    }
  });
  if (!db) return mergeWithMemory([...readBlogProjectIndex(), ...cloudSummaries]);
  try {
    const all = await runStoreRequest<CanonicalBlogProjectState[]>(db, "readonly", (s) => s.getAll());
    if (generation !== accountStorageGeneration()) return [];
    const activeAndValidLocal = all.filter((proj) => !isProjectPermanentlyDeleted(proj, nowMs));
    const allSummaries = mergeWithMemory([
      ...activeAndValidLocal.map(buildBlogProjectMetaSummary),
      ...cloudSummaries,
    ]);
    const fullMerged = new Map<string, BlogProjectMetaSummary>();
    for (const s of [...activeAndValidLocal.map(buildBlogProjectMetaSummary), ...cloudSummaries, ...fromMemory]) {
      if (isSummaryExpiredTrash(s, nowMs)) continue;
      fullMerged.set(s.projectId, s);
    }
    const buckets = new Map<string | undefined, BlogProjectMetaSummary[]>([[undefined, []]]);
    for (const summary of fullMerged.values()) {
      const bucket = buckets.get(summary.siteId) || [];
      bucket.push(summary);
      buckets.set(summary.siteId, bucket);
    }
    for (const [siteId, bucket] of buckets) writeBlogProjectIndex(bucket, siteId);
    return allSummaries;
  } catch {
    return generation === accountStorageGeneration() ? mergeWithMemory([...readBlogProjectIndex(), ...cloudSummaries]) : [];
  }
}

/**
 * Reads a full project strictly from local IndexedDB / memory (0 Supabase network calls).
 * Used by library/sidebar listing views so they never trigger N cloud payload downloads.
 */
export async function loadLocalBlogProjectById(
  projectId: string,
): Promise<CanonicalBlogProjectState | null> {
  const generation = accountStorageGeneration();
  const db = await openBlogStudioDb();
  let found: CanonicalBlogProjectState | undefined;
  if (db) {
    try {
      found = await runStoreRequest<CanonicalBlogProjectState | undefined>(db, "readonly", (s) =>
        s.get(projectId),
      );
    } catch {
      found = undefined;
    }
  }
  if (generation !== accountStorageGeneration()) return null;
  const cached = memoryStore.get(projectId);
  if (!found || (cached && found.updatedAtIso < cached.updatedAtIso)) found = cached;
  return found ? normalizeBlogProjectState(found) : null;
}

/**
 * Loads a full project by id. Reads local IndexedDB first; only fetches full `payload` from
 * Supabase when the article is not local OR the cloud summary reports a newer timestamp.
 * Immediately caches any cloud-fetched project into IndexedDB so subsequent opens cost 0 egress.
 */
export async function loadBlogProjectById(projectId: string): Promise<CanonicalBlogProjectState> {
  const generation = accountStorageGeneration();
  const db = await openBlogStudioDb();
  let found: CanonicalBlogProjectState | undefined;
  if (db) {
    try {
      found = await runStoreRequest<CanonicalBlogProjectState | undefined>(db, "readonly", (s) =>
        s.get(projectId)
      );
    } catch {
      found = undefined;
    }
  }
  if (generation !== accountStorageGeneration()) throw new Error("The active account changed.");
  const cached = memoryStore.get(projectId);
  if (!found || (cached && found.updatedAtIso < cached.updatedAtIso)) found = cached;

  const cloudUpdatedAt = getCachedCloudSummaryUpdatedAt(projectId);
  const cloudIsNewer = Boolean(
    found && cloudUpdatedAt && cloudUpdatedAt > (found.updatedAtIso || ""),
  );

  if ((!found || cloudIsNewer) && projectId !== DEFAULT_FLAGSHIP_BLOG_PROJECT.projectId) {
    const cloudCopy = await readWriterCloudCopy(projectId);
    if (cloudCopy) {
      found = cloudCopy;
      const normalized = normalizeBlogProjectState(cloudCopy);
      memoryStore.set(normalized.projectId, deepClone(normalized));
      if (db) {
        void runStoreRequest(db, "readwrite", (s) => s.put(normalized)).catch(() => {});
      }
    }
  }
  if (generation !== accountStorageGeneration()) throw new Error("The active account changed.");
  if (found) return normalizeBlogProjectState(found);
  if (projectId === DEFAULT_FLAGSHIP_BLOG_PROJECT.projectId) {
    return withFreshScorecard(deepClone(DEFAULT_FLAGSHIP_BLOG_PROJECT), false);
  }
  throw new Error(`Blog project "${projectId}" was not found in this browser.`);
}

/**
 * Persists a project. Re-computes runFullDeterministicSeoScorecard() before saving (Phase 1 contract)
 * and returns the exact object that was stored so callers can sync their state.
 */
export async function saveBlogProject(
  project: CanonicalBlogProjectState,
  options: { activate?: boolean; preserveUpdatedAt?: boolean } = {},
): Promise<CanonicalBlogProjectState> {
  const generation = accountStorageGeneration();
  if (!accountStorageScope()) throw new Error("The active account is not ready.");
  const scored = withFreshScorecard(project, !options.preserveUpdatedAt);
  memoryStore.set(scored.projectId, deepClone(scored));
  const db = await openBlogStudioDb();
  if (db) {
    try {
      await runStoreRequest(db, "readwrite", (s) => s.put(scored));
    } catch {
      /* In-memory fallback retains the saved project when IndexedDB write fails. */
    }
  }
  if (generation !== accountStorageGeneration()) throw new Error("The active account changed.");
  upsertIndexEntry(buildBlogProjectMetaSummary(scored));
  if (options.activate ?? !scored.writerWorkspace?.studioWebsite) writeActiveProjectId(scored.projectId);
  return scored;
}

/** Moves a saved article to Trash for 7 days without altering its original updatedAtIso / createdAtIso. */
export async function trashBlogProject(
  projectId: string,
  siteId?: string,
): Promise<CanonicalBlogProjectState | null> {
  const generation = accountStorageGeneration();
  let project: CanonicalBlogProjectState;
  try {
    project = await loadBlogProjectById(projectId);
  } catch {
    await deleteBlogProject(projectId, siteId);
    return null;
  }
  if (generation !== accountStorageGeneration()) return null;

  const trashed: CanonicalBlogProjectState = {
    ...project,
    trashMeta: buildTrashMeta(),
  };
  const saved = await saveBlogProject(trashed, { activate: false, preserveUpdatedAt: true });
  void softDeleteWriterCloudCopy(saved);

  if (readActiveProjectId() === projectId && hasLocalStorage()) {
    try {
      accountLocalStorage.removeItem(BLOG_ACTIVE_PROJECT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
  return saved;
}

/** Restores a trashed article back to its exact original timestamps, status, and position. */
export async function restoreBlogProject(
  projectId: string,
): Promise<CanonicalBlogProjectState | null> {
  const generation = accountStorageGeneration();
  const project = await loadBlogProjectById(projectId);
  if (generation !== accountStorageGeneration()) return null;

  const restored: CanonicalBlogProjectState = { ...project };
  delete restored.trashMeta;
  const saved = await saveBlogProject(restored, { activate: false, preserveUpdatedAt: true });
  void restoreWriterCloudCopy(saved);
  return saved;
}

/**
 * Permanently removes an article from the user's browser & Trash immediately,
 * while recording a 3-day backend database retention tombstone before hard purge.
 */
export async function permanentlyDeleteBlogProject(
  projectId: string,
  siteId?: string,
): Promise<void> {
  const generation = accountStorageGeneration();
  try {
    const existing = await loadBlogProjectById(projectId);
    await permanentlyDeleteWriterCloudCopy(existing);
  } catch {
    try {
      await deleteWriterCloudCopy(projectId);
    } catch {
      /* best-effort cloud cleanup */
    }
  }
  if (generation !== accountStorageGeneration()) return;
  try {
    const db = await openBlogStudioDb();
    if (db) {
      await runStoreRequest(db, "readwrite", (s) => s.delete(projectId));
    }
  } catch (err) {
    console.warn("[project-storage-db] IndexedDB permanent delete fallback:", err instanceof Error ? err.message : err);
  }
  if (generation !== accountStorageGeneration()) return;
  memoryStore.delete(projectId);
  removeIndexEntry(projectId, siteId);
  if (readActiveProjectId() === projectId && hasLocalStorage()) {
    try {
      accountLocalStorage.removeItem(BLOG_ACTIVE_PROJECT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}

export async function deleteBlogProject(projectId: string, siteId?: string): Promise<void> {
  await permanentlyDeleteBlogProject(projectId, siteId);
}

/** Clones a saved project under a new id with a "(Copy)" title and persists it. */
export async function duplicateBlogProject(projectId: string): Promise<CanonicalBlogProjectState> {
  const source = await loadBlogProjectById(projectId);
  const now = new Date().toISOString();
  const copy: CanonicalBlogProjectState = {
    ...deepClone(source),
    projectId: generateBlogProjectId(),
    projectTitle: `${source.projectTitle || "Untitled Blog Project"} (Copy)`,
    createdAtIso: now,
    updatedAtIso: now,
  };
  return saveBlogProject(copy);
}

/** Triggers a browser download of `<slug>.blogproject.json`. No-op during SSR. */
export function exportBlogProjectJsonFile(project: CanonicalBlogProjectState): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([serializeBlogProjectToJson(project)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = blogProjectFileName(project);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** Alias for Phase 9 MultiFormatExportBar compatibility. */
export const exportProjectAsJsonFile = exportBlogProjectJsonFile;

/** Alias for Phase 9 MultiFormatExportBar compatibility (accepts raw JSON string or browser File). */
export async function parseImportedProjectJson(
  input: string | File
): Promise<CanonicalBlogProjectState> {
  const jsonText = typeof input === "string" ? input : await input.text();
  return importBlogProjectJsonFile(jsonText);
}

/** Parses + persists an imported backup in one call. */
export async function importAndSaveBlogProjectJson(jsonText: string): Promise<CanonicalBlogProjectState> {
  return saveBlogProject(importBlogProjectJsonFile(jsonText));
}

/* -------------------------------------------------------------------------- */
/* React hook: useBlogProjectWorkspace                                         */
/* -------------------------------------------------------------------------- */

/**
 * Multi-project workspace hook for the Grand Blog Writer Studio.
 *
 * SSR renders DEFAULT_FLAGSHIP_BLOG_PROJECT (deterministic, no hydration mismatch); after mount the hook
 * hydrates the last active project from IndexedDB (or seeds a variant-tailored flagship demo on first visit).
 *
 * @example
 *   const ws = useBlogProjectWorkspace("blog-writer");
 *   <Stage1InputHub project={ws.activeProject} onChange={ws.updateProject} ... />
 */
export function useBlogProjectWorkspace(
  initialVariant: BlogStudioVariant = "blog-writer"
): BlogProjectWorkspaceApi {
  const [activeProject, setActiveProjectState] = useState<CanonicalBlogProjectState>(
    DEFAULT_FLAGSHIP_BLOG_PROJECT
  );
  const [projectList, setProjectList] = useState<BlogProjectMetaSummary[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSwitchingProject, setIsSwitchingProject] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedIso, setLastSavedIso] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [storageBackend, setStorageBackend] = useState<"indexeddb" | "memory">("memory");

  const latestProjectRef = useRef<CanonicalBlogProjectState>(activeProject);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = useRef(false);
  const mountedRef = useRef(true);
  const switchRequestRef = useRef(0);

  const refreshList = useCallback(async () => {
    const list = await listSavedBlogProjects();
    if (mountedRef.current) setProjectList(list);
  }, []);

  const persist = useCallback(
    async (project: CanonicalBlogProjectState) => {
      if (mountedRef.current) setIsSaving(true);
      try {
        const saved = await saveBlogProject(project);
        if (!mountedRef.current) return;
        // Only adopt the scored copy if the user has not typed since this save started.
        if (latestProjectRef.current.projectId === saved.projectId && !dirtyRef.current) {
          latestProjectRef.current = saved;
          setActiveProjectState(saved);
        }
        setLastSavedIso(saved.updatedAtIso);
        setStorageError(null);
        setProjectList((prev) => {
          const others = prev.filter((x) => x.projectId !== saved.projectId);
          return [buildBlogProjectMetaSummary(saved), ...others].sort((a, b) =>
            b.updatedAtIso.localeCompare(a.updatedAtIso)
          );
        });
      } catch (error) {
        if (mountedRef.current) {
          setStorageError(error instanceof Error ? error.message : "Autosave failed.");
        }
      } finally {
        if (mountedRef.current) {
          setIsSaving(false);
          setHasUnsavedChanges(dirtyRef.current);
        }
      }
    },
    []
  );

  const clearAutosaveTimer = () => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
  };

  const flushPendingSave = useCallback(async () => {
    clearAutosaveTimer();
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    await persist(latestProjectRef.current);
  }, [persist]);

  const scheduleAutosave = useCallback(() => {
    clearAutosaveTimer();
    autosaveTimerRef.current = setTimeout(() => {
      autosaveTimerRef.current = null;
      dirtyRef.current = false;
      void persist(latestProjectRef.current);
    }, BLOG_PROJECT_AUTOSAVE_DEBOUNCE_MS);
  }, [persist]);

  /* Hydrate on mount */
  useEffect(() => {
    mountedRef.current = true;
    setProjectList(readBlogProjectIndex()); // instant sidebar from localStorage

    (async () => {
      try {
        setStorageBackend(await getBlogStorageBackend());
        const list = await listSavedBlogProjects();
        if (!mountedRef.current) return;
        setProjectList(list);

        const preferredId = readActiveProjectId();
        const targetId =
          (preferredId && list.some((x) => x.projectId === preferredId) && preferredId) ||
          list[0]?.projectId;

        let project: CanonicalBlogProjectState;
        if (targetId) {
          project = await loadBlogProjectById(targetId);
        } else {
          project = await saveBlogProject(
            createNewBlogProjectState({ template: "flagship-demo", variant: initialVariant })
          );
          if (!mountedRef.current) return;
          setProjectList([buildBlogProjectMetaSummary(project)]);
        }
        if (!mountedRef.current) return;
        // Don't clobber edits the user made before hydration finished.
        if (!dirtyRef.current) {
          latestProjectRef.current = project;
          setActiveProjectState(project);
          setLastSavedIso(project.updatedAtIso);
        }
        writeActiveProjectId(project.projectId);
      } catch (error) {
        if (mountedRef.current) {
          setStorageError(error instanceof Error ? error.message : "Could not open local project storage.");
        }
      } finally {
        if (mountedRef.current) setIsHydrated(true);
      }
    })();

    const onPageHide = () => {
      if (dirtyRef.current) {
        dirtyRef.current = false;
        void saveBlogProject(latestProjectRef.current);
      }
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      mountedRef.current = false;
      window.removeEventListener("pagehide", onPageHide);
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      if (dirtyRef.current) {
        dirtyRef.current = false;
        void saveBlogProject(latestProjectRef.current);
      }
    };
    // initialVariant only seeds the very first project; intentionally not re-run on change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateProject = useCallback(
    (next: BlogProjectUpdater) => {
      const resolved =
        typeof next === "function"
          ? (next as (p: CanonicalBlogProjectState) => CanonicalBlogProjectState)(latestProjectRef.current)
          : next;
      latestProjectRef.current = resolved;
      dirtyRef.current = true;
      setActiveProjectState(resolved);
      setHasUnsavedChanges(true);
      scheduleAutosave();
    },
    [scheduleAutosave]
  );

  const activate = useCallback((project: CanonicalBlogProjectState) => {
    latestProjectRef.current = project;
    dirtyRef.current = false;
    setActiveProjectState(project);
    setHasUnsavedChanges(false);
    setLastSavedIso(project.updatedAtIso);
    writeActiveProjectId(project.projectId);
  }, []);

  const createNewProject = useCallback(
    async (options?: CreateNewBlogProjectOptions) => {
      await flushPendingSave();
      const created = await saveBlogProject(
        createNewBlogProjectState({ variant: initialVariant, ...options })
      );
      activate(created);
      await refreshList();
      return created;
    },
    [activate, flushPendingSave, initialVariant, refreshList]
  );

  const switchProject = useCallback(
    async (projectId: string) => {
      // A newer selection always supersedes an older in-flight project read.
      const requestId = ++switchRequestRef.current;
      if (projectId === latestProjectRef.current.projectId) {
        if (mountedRef.current) setIsSwitchingProject(false);
        return;
      }

      setIsSwitchingProject(true);
      try {
        // Save the current project and fetch the selected project concurrently.
        // They use different project IDs, so this avoids serial storage latency
        // without risking the selected project's data.
        const [, project] = await Promise.all([
          flushPendingSave(),
          loadBlogProjectById(projectId),
        ]);
        if (!mountedRef.current || requestId !== switchRequestRef.current) return;
        activate(project);
        setStorageError(null);
      } catch (error) {
        if (!mountedRef.current || requestId !== switchRequestRef.current) return;
        setStorageError(error instanceof Error ? error.message : "Could not load project.");
        await refreshList();
      } finally {
        if (mountedRef.current && requestId === switchRequestRef.current) {
          setIsSwitchingProject(false);
        }
      }
    },
    [activate, flushPendingSave, refreshList]
  );

  const removeProject = useCallback(
    async (projectId: string) => {
      const isActive = projectId === latestProjectRef.current.projectId;
      if (isActive) {
        clearAutosaveTimer();
        dirtyRef.current = false;
      }
      await deleteBlogProject(projectId);
      const list = await listSavedBlogProjects();
      if (mountedRef.current) setProjectList(list);
      if (isActive) {
        if (list[0]) {
          activate(await loadBlogProjectById(list[0].projectId));
        } else {
          const fresh = await saveBlogProject(createNewBlogProjectState({ variant: initialVariant }));
          activate(fresh);
          if (mountedRef.current) setProjectList([buildBlogProjectMetaSummary(fresh)]);
        }
      }
    },
    [activate, initialVariant]
  );

  const duplicateProject = useCallback(
    async (projectId?: string) => {
      await flushPendingSave();
      try {
        const copy = await duplicateBlogProject(projectId ?? latestProjectRef.current.projectId);
        activate(copy);
        await refreshList();
        return copy;
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Could not duplicate project.");
        return null;
      }
    },
    [activate, flushPendingSave, refreshList]
  );

  const exportJson = useCallback((project?: CanonicalBlogProjectState) => {
    exportBlogProjectJsonFile(withFreshScorecard(project ?? latestProjectRef.current, false));
  }, []);

  const importJson = useCallback(
    async (jsonText: string) => {
      await flushPendingSave();
      const imported = await importAndSaveBlogProjectJson(jsonText); // throws on invalid file
      activate(imported);
      setStorageError(null);
      await refreshList();
      return imported;
    },
    [activate, flushPendingSave, refreshList]
  );

  const runOneClickAutoFix = useCallback(() => {
    updateProject((prev) => applyOneClickSeoAutoFixes(prev));
  }, [updateProject]);

  return useMemo<BlogProjectWorkspaceApi>(
    () => ({
      activeProject,
      updateProject,
      setActiveProject: updateProject,
      projectList,
      createNewProject,
      switchProject,
      removeProject,
      deleteProject: removeProject,
      duplicateProject,
      exportJson,
      importJson,
      runOneClickAutoFix,
      saveNow: flushPendingSave,
      isSaving,
      isHydrated,
      isSwitchingProject,
      hasUnsavedChanges,
      lastSavedIso,
      lastSavedAt: lastSavedIso,
      storageError,
      storageBackend,
    }),
    [
      activeProject,
      updateProject,
      projectList,
      createNewProject,
      switchProject,
      removeProject,
      duplicateProject,
      exportJson,
      importJson,
      runOneClickAutoFix,
      flushPendingSave,
      isSaving,
      isHydrated,
      isSwitchingProject,
      hasUnsavedChanges,
      lastSavedIso,
      storageError,
      storageBackend,
    ]
  );
}

/** Signature for multi-AI provenance (rendered in /founder-hub). */
const SIGNED_BY_PHASE_2 = "Nova-Forge (Flagship Studio Persistence & Workspace Engineer)";
export const PROJECT_STORAGE_DB_SIGNED_BY = SIGNED_BY_PHASE_2;
