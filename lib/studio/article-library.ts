"use client";

import { accountLocalStorage } from "@/lib/auth/session-isolation";
/**
 * Studio Article Library
 * ----------------------
 * A single source of truth for "which articles has this user written in the
 * Content Writer, and what state is each one in?". It reads the existing
 * IndexedDB-backed writer projects (no new storage system) and derives a
 * user-facing status for each article:
 *
 *   brief        → topic/brief saved, nothing generated yet
 *   in-progress  → generation started but paused/failed/unfinished
 *   written      → full draft generated or manually written
 *   published    → pushed live to a connected website from the writer
 *
 * The Keyword Research page and the Writer page both use this to keep keyword
 * statuses honest and to let users reopen any previous article.
 */

import {
  listSavedBlogProjects,
  loadLocalBlogProjectById,
} from "@/lib/blog-writer/project-storage-db";
import { studioSiteKey, studioArticleMatchesSite, studioArticleOwner } from "./site-scope";
import { readiness, workspace } from "@/features/writer-workspace/model";
import { writerProjectTitle, type WriterJobSummary } from "@/features/writer-workspace/background-writer";
import type { Project } from "@/features/writer-workspace/types";
import type { ConnectedStudioSite, SavedKeywordItem } from "./types";

export type StudioArticleStatus = "brief" | "in-progress" | "written" | "published";

export interface StudioArticleEntry {
  projectId: string;
  title: string;
  metaTitle: string;
  urlSlug: string;
  primaryKeyword: string;
  siteUrl: string;
  siteId?: string;
  createdAtIso?: string;
  updatedAtIso: string;
  wordCount: number;
  sectionCount: number;
  overallScore: number;
  status: StudioArticleStatus;
  job?: WriterJobSummary;
  backgroundCheckpoint?: string;
  checkpointStatus?: "paused" | "failed";
  deletedAtIso?: string;
  trashExpiresAtIso?: string;
}

export const STUDIO_PUBLISHED_ARTICLES_KEY = "doitwithai_studio_published_articles_v1";
export const WRITER_OPEN_PROJECT_EVENT = "doitwithai-writer-open-project";
export const STUDIO_ARTICLES_CHANGED_EVENT = "doitwithai-studio-articles-changed";
const STUDIO_ARTICLES_BROADCAST_CHANNEL = "doitwithai_studio_articles_live_sync_v1";
const STUDIO_ARTICLES_STORAGE_PING_KEY = "doitwithai_studio_articles_ping_v1";

/** Words required before a draft counts as "written" rather than "in progress". */
const WRITTEN_MIN_WORDS = 300;

export const ARTICLE_STATUS_LABELS: Record<StudioArticleStatus, string> = {
  brief: "Brief saved",
  "in-progress": "In progress",
  written: "Written",
  published: "Published",
};

export function getPublishedArticleIds(siteId?: string | null): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = accountLocalStorage.getItem(studioSiteKey(siteId, "writer:published"));
    const parsed: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    return new Set(Object.keys(parsed).filter((id) => parsed[id] === true));
  } catch {
    return new Set();
  }
}

export function notifyStudioArticlesChanged(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(STUDIO_ARTICLES_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(STUDIO_ARTICLES_BROADCAST_CHANNEL);
      channel.postMessage({ type: "articles-changed", ts: Date.now() });
      channel.close();
    }
  } catch {
    /* ignore */
  }
  try {
    window.localStorage.setItem(STUDIO_ARTICLES_STORAGE_PING_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * Subscribes to article changes across both the current tab and any other open
 * Studio tabs (via BroadcastChannel + localStorage storage event) with zero API calls.
 */
export function subscribeStudioArticlesChanged(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onEvent = () => listener();
  const onStorage = (event: StorageEvent) => {
    if (event.key === STUDIO_ARTICLES_STORAGE_PING_KEY) listener();
  };
  window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, onEvent);
  window.addEventListener("storage", onStorage);
  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(STUDIO_ARTICLES_BROADCAST_CHANNEL);
      channel.onmessage = () => listener();
    }
  } catch {
    channel = null;
  }
  return () => {
    window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, onEvent);
    window.removeEventListener("storage", onStorage);
    try {
      channel?.close();
    } catch {
      /* ignore */
    }
  };
}

/** Called by the writer publish bar after a successful live publish. */
export function markArticlePublished(projectId: string | undefined | null, siteId?: string): void {
  toggleArticlePublished(projectId, true, siteId);
}

/** Toggles whether a saved writer article is marked as published. */
export function toggleArticlePublished(
  projectId: string | undefined | null,
  published: boolean,
  siteId?: string | null,
): void {
  if (!projectId || typeof window === "undefined") return;
  try {
    const key = studioSiteKey(siteId, "writer:published");
    const raw = accountLocalStorage.getItem(key);
    const records = raw ? JSON.parse(raw) as Record<string, boolean> : {};
    records[projectId] = published;
    accountLocalStorage.setItem(key, JSON.stringify(records));
  } catch {
    /* ignore storage restrictions */
  }
  notifyStudioArticlesChanged();
}

export function deriveArticleStatus(
  project: Project,
  publishedIds: Set<string>,
): { status: StudioArticleStatus; wordCount: number } {
  let wordCount = 0;
  try {
    wordCount = readiness(project).words;
  } catch {
    wordCount =
      project.scorecard?.totalWordCount ??
      (project.sections || [])
        .map(
          (s) =>
            `${s.h2Text || ""} ${s.bodyMarkdown || ""} ${(s.subHeadings || []).map((h) => `${h.h3Text || ""} ${h.bodyMarkdown || ""}`).join(" ")}`,
        )
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length;
  }
  if (publishedIds.has(project.projectId)) return { status: "published", wordCount };

  const run = workspace(project).run;
  if (["planning", "drafting", "paused", "failed"].includes(run.status)) {
    return { status: "in-progress", wordCount };
  }
  if (run.status === "done" || wordCount >= WRITTEN_MIN_WORDS) {
    return { status: "written", wordCount };
  }
  if (
    wordCount > 0 ||
    (run.completed?.length ?? 0) > 0
  ) {
    return { status: "in-progress", wordCount };
  }
  return { status: "brief", wordCount };
}

function isMeaningfulProject(title: string, keyword: string): boolean {
  const t = (title || "").trim().toLowerCase();
  return Boolean(keyword.trim()) || (t !== "" && t !== "untitled article" && t !== "untitled blog project");
}

/** Loads every saved writer project and derives its user-facing status. */
export async function loadStudioArticleLibrary(
  site: ConnectedStudioSite | null,
  sites: readonly ConnectedStudioSite[],
  options: { includeTrashed?: boolean } = {},
): Promise<StudioArticleEntry[]> {
  const summaries = await listSavedBlogProjects({ includeTrashed: options.includeTrashed });
  const publishedIds = getPublishedArticleIds(site?.id);
  // The old publication index is keyed by unique project ID. Read only IDs
  // belonging to this scope and persist them with the scoped publication flags.
  try {
    const legacy = JSON.parse(accountLocalStorage.getItem(STUDIO_PUBLISHED_ARTICLES_KEY) || "[]") as unknown;
    const scoped = JSON.parse(accountLocalStorage.getItem(studioSiteKey(site?.id, "writer:published")) || "{}") as Record<string, boolean>;
    const summaryIds = new Set(summaries.filter((article) => studioArticleMatchesSite(article, site, sites)).map((article) => article.projectId));
    if (Array.isArray(legacy)) {
      for (const id of legacy) {
        if (summaryIds.has(id) && !(id in scoped)) publishedIds.add(id);
      }
    }
  } catch {}

  const entries = await Promise.all(
    summaries.filter((article) => studioArticleMatchesSite(article, site, sites)).map(async (summary): Promise<StudioArticleEntry | null> => {
      try {
        // Local-first: read local IndexedDB if available (0 Supabase calls); for cloud-only
        // articles not yet opened on this device, render directly from lightweight metadata summary!
        const project = await loadLocalBlogProjectById(summary.projectId);
        if (!project) {
          const title = summary.projectTitle?.trim() || "";
          const keyword = summary.primaryKeyword?.trim() || "";
          const wordCount = summary.wordCount || 0;
          if (!isMeaningfulProject(title, keyword) && wordCount === 0) return null;
          const runStatus = summary.runStatus;
          const status: StudioArticleStatus = publishedIds.has(summary.projectId)
            ? "published"
            : runStatus && ["planning", "drafting", "paused", "failed"].includes(runStatus)
              ? "in-progress"
              : runStatus === "done" || wordCount >= WRITTEN_MIN_WORDS
                ? "written"
                : wordCount > 0
                  ? "in-progress"
                  : "brief";
          return {
            projectId: summary.projectId,
            title: title || keyword || "Untitled Article",
            metaTitle: summary.metaTitle || "",
            urlSlug: summary.urlSlug || "",
            primaryKeyword: keyword,
            siteUrl: summary.siteUrl || "",
            siteId: summary.siteId,
            createdAtIso: summary.createdAtIso || summary.updatedAtIso,
            updatedAtIso: summary.updatedAtIso,
            wordCount,
            sectionCount: 0,
            overallScore: summary.overallScore || 0,
            status,
            backgroundCheckpoint: summary.backgroundCheckpoint,
            checkpointStatus: runStatus === "paused" || runStatus === "failed" ? (runStatus as "paused" | "failed") : undefined,
            deletedAtIso: summary.deletedAtIso,
            trashExpiresAtIso: summary.trashExpiresAtIso,
          };
        }
        const writerState = workspace(project);
        if (!studioArticleMatchesSite({ siteId: writerState.studioWebsite?.id, siteUrl: project.brandSiteUrl }, site, sites)) return null;
        const title =
          project.metaPack?.h1Title?.trim() ||
          project.projectTitle?.trim() ||
          summary.projectTitle;
        const keyword = project.keywordCluster?.primaryKeyword?.trim() || "";
        const { status, wordCount } = deriveArticleStatus(project, publishedIds);
        if (!isMeaningfulProject(title, keyword) && wordCount === 0) return null;
        const resolvedTitle = writerProjectTitle(project);
        const runStatus = writerState.run.status;
        return {
          projectId: project.projectId,
          title: resolvedTitle,
          metaTitle: project.metaPack?.metaTitle?.trim() || "",
          urlSlug: project.metaPack?.urlSlug?.trim() || "",
          primaryKeyword: keyword,
          siteUrl: project.brandSiteUrl || "",
          siteId: writerState.studioWebsite?.id,
          createdAtIso: project.createdAtIso || project.updatedAtIso || summary.updatedAtIso,
          updatedAtIso: project.updatedAtIso || summary.updatedAtIso,
          wordCount,
          sectionCount: project.sections?.length || 0,
          overallScore: project.scorecard?.overallScore ?? summary.overallScore ?? 0,
          status,
          backgroundCheckpoint: writerState.backgroundCheckpoint,
          checkpointStatus: runStatus === "paused" || runStatus === "failed" ? runStatus : undefined,
          deletedAtIso: project.trashMeta?.deletedAtIso || summary.deletedAtIso,
          trashExpiresAtIso: project.trashMeta?.trashExpiresAtIso || summary.trashExpiresAtIso,
        };
      } catch {
        return null;
      }
    }),
  );
  return entries
    .filter((e): e is StudioArticleEntry => Boolean(e))
    .sort((a, b) => (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""));
}

/** Only records owned by the selected website are visible in its article list. */
export function filterArticlesForSite(
  articles: StudioArticleEntry[],
  site: ConnectedStudioSite | null,
  sites: readonly ConnectedStudioSite[],
): StudioArticleEntry[] {
  return articles.filter((article) => studioArticleMatchesSite(article, site, sites));
}

export function readActiveWriterProject(siteId?: string | null): string {
  try {
    return accountLocalStorage.getItem(studioSiteKey(siteId, "writer:lastArticleId")) || "";
  } catch {
    return "";
  }
}

export function setActiveWriterProject(projectId: string, siteId?: string | null): void {
  try {
    const key = studioSiteKey(siteId, "writer:lastArticleId");
    if (projectId) accountLocalStorage.setItem(key, projectId);
    else accountLocalStorage.removeItem(key);
  } catch {}
}

const KEYWORD_STATUS_BY_ARTICLE: Record<StudioArticleStatus, SavedKeywordItem["status"]> = {
  brief: "drafting",
  "in-progress": "drafting",
  written: "written",
  published: "published",
};

const ARTICLE_STATUS_RANK: Record<StudioArticleStatus, number> = {
  brief: 1,
  "in-progress": 2,
  written: 3,
  published: 4,
};

export function countArticlesByKeyword(
  articles: StudioArticleEntry[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const a of articles) {
    const key = a.primaryKeyword.trim().toLowerCase();
    if (!key) continue;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/**
 * Reconciles keyword statuses with the real state of their articles.
 * Returns null when nothing changed (so callers can skip a store write).
 */
export function reconcileKeywordStatuses(
  keywords: SavedKeywordItem[],
  articles: StudioArticleEntry[],
  sites: readonly ConnectedStudioSite[] = [],
): SavedKeywordItem[] | null {
  const owners = new Map(articles.map((a) => [a.projectId, studioArticleOwner(a, sites) || "general"]));
  const byId = new Map(articles.map((a) => [a.projectId, a]));
  const byKeyword = new Map<string, StudioArticleEntry>();
  for (const a of articles) {
    const keyword = a.primaryKeyword.trim().toLowerCase();
    if (!keyword) continue;
    const key = JSON.stringify([owners.get(a.projectId), keyword]);
    const prev = byKeyword.get(key);
    if (!prev) {
      byKeyword.set(key, a);
      continue;
    }
    const rankDiff = ARTICLE_STATUS_RANK[a.status] - ARTICLE_STATUS_RANK[prev.status];
    if (
      rankDiff > 0 ||
      (rankDiff === 0 && (a.updatedAtIso || "") > (prev.updatedAtIso || ""))
    ) {
      byKeyword.set(key, a);
    }
  }

  let changed = false;
  const next = keywords.map((k) => {
    const scope = k.siteId || "general";
    const kwMatch = byKeyword.get(JSON.stringify([scope, k.keyword.trim().toLowerCase()]));
    const linked = k.articleProjectId && owners.get(k.articleProjectId) === scope
      ? byId.get(k.articleProjectId) : undefined;
    const article = linked || kwMatch;

    if (!article) {
      // The linked article was deleted: return the keyword to the backlog.
      if (k.articleProjectId) {
        changed = true;
        return { ...k, articleProjectId: undefined, status: "backlog" as const };
      }
      return k;
    }

    const status = KEYWORD_STATUS_BY_ARTICLE[article.status];
    if (k.status !== status || k.articleProjectId !== article.projectId) {
      changed = true;
      return { ...k, status, articleProjectId: article.projectId };
    }
    return k;
  });
  return changed ? next : null;
}
