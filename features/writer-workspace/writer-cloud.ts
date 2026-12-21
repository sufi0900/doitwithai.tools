import { browserAccounts } from "@/features/tools-workspace/supabase";
import { accountStorageGeneration, currentAccountId } from "@/lib/auth/session-isolation";
import type { ArticleTrashMeta } from "@/lib/blog-writer/canonical-state";
import type { Project } from "./types";

export const WRITER_TRASH_RETENTION_DAYS = 7;
export const WRITER_DB_PURGE_GRACE_DAYS = 3;
const DAY_MS = 86_400_000;

export function buildTrashMeta(nowMs = Date.now()): ArticleTrashMeta {
  return {
    deletedAtIso: new Date(nowMs).toISOString(),
    trashExpiresAtIso: new Date(nowMs + WRITER_TRASH_RETENTION_DAYS * DAY_MS).toISOString(),
  };
}

export function buildPermanentDeleteMeta(
  existing?: ArticleTrashMeta,
  nowMs = Date.now(),
): ArticleTrashMeta {
  const nowIso = new Date(nowMs).toISOString();
  return {
    deletedAtIso: existing?.deletedAtIso || nowIso,
    trashExpiresAtIso: existing?.trashExpiresAtIso || nowIso,
    permanentlyDeletedAtIso: nowIso,
    dbPurgeAfterIso: new Date(nowMs + WRITER_DB_PURGE_GRACE_DAYS * DAY_MS).toISOString(),
  };
}

export function isProjectPermanentlyDeleted(
  project: { trashMeta?: ArticleTrashMeta } | null | undefined,
  nowMs = Date.now(),
): boolean {
  const meta = project?.trashMeta;
  if (!meta) return false;
  if (meta.permanentlyDeletedAtIso) return true;
  const expiresMs = Date.parse(meta.trashExpiresAtIso || "");
  return Number.isFinite(expiresMs) && nowMs >= expiresMs;
}

export function isProjectInTrash(
  project: { trashMeta?: ArticleTrashMeta } | null | undefined,
  nowMs = Date.now(),
): boolean {
  const meta = project?.trashMeta;
  if (!meta?.deletedAtIso) return false;
  return !isProjectPermanentlyDeleted(project, nowMs);
}

/**
 * Lightweight cloud metadata summary returned by `listWriterCloudSummaries()`.
 * Uses PostgREST JSONB path projection (~500 bytes/row instead of ~1.5 MB/row)
 * so listing articles across Studio never downloads full article prose or images.
 */
export interface WriterCloudProjectSummary {
  projectId: string;
  projectTitle: string;
  metaTitle?: string;
  urlSlug?: string;
  primaryKeyword: string;
  siteId?: string;
  siteUrl?: string;
  createdAtIso?: string;
  updatedAtIso: string;
  overallScore: number;
  wordCount: number;
  runStatus?: string;
  backgroundCheckpoint?: string;
  trashMeta?: ArticleTrashMeta;
}

const CLOUD_SUMMARY_SELECT = [
  "project_id",
  "saved_at",
  "project_title:payload->>projectTitle",
  "h1_title:payload->metaPack->>h1Title",
  "meta_title:payload->metaPack->>metaTitle",
  "url_slug:payload->metaPack->>urlSlug",
  "primary_keyword:payload->keywordCluster->>primaryKeyword",
  "brand_site_url:payload->>brandSiteUrl",
  "site_id:payload->writerWorkspace->studioWebsite->>id",
  "created_at_iso:payload->>createdAtIso",
  "updated_at_iso:payload->>updatedAtIso",
  "overall_score:payload->scorecard->>overallScore",
  "total_word_count:payload->scorecard->>totalWordCount",
  "run_status:payload->writerWorkspace->run->>status",
  "background_checkpoint:payload->writerWorkspace->>backgroundCheckpoint",
  "trash_meta:payload->trashMeta",
].join(",");

const CLOUD_MAX_BYTES = 3_400_000;
const CLOUD_COMPACT_THRESHOLD_BYTES = 160_000;
const CLOUD_REQUEST_TIMEOUT_MS = 20_000;
const CLOUD_LIST_CACHE_TTL_MS = 5 * 60_000; // 5 minutes (mutations update cache optimistically)

type CloudSummaryCacheEntry = {
  key: string;
  summaries: WriterCloudProjectSummary[];
  expiresAt: number;
};

let cloudSummaryCache: CloudSummaryCacheEntry | null = null;
let cloudSummaryInFlight: { key: string; promise: Promise<WriterCloudProjectSummary[]> } | null = null;

// Tracks the last confirmed compact JSON fingerprint per projectId to skip redundant no-op cloud upserts
const lastSyncedFingerprintByProject = new Map<string, string>();

function cloudCacheKey(userId: string, generation: number): string {
  return `${userId}:${generation}`;
}

function fastStringHash(raw: string): string {
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${raw.length}:${(h >>> 0).toString(36)}`;
}

export function buildWriterCloudSummaryFromProject(project: Project): WriterCloudProjectSummary {
  const ws = project.writerWorkspace as
    | {
        studioWebsite?: { id?: string; url?: string };
        run?: { status?: string };
        backgroundCheckpoint?: string;
      }
    | undefined;
  return {
    projectId: project.projectId,
    projectTitle:
      project.metaPack?.h1Title?.trim() ||
      project.projectTitle?.trim() ||
      project.keywordCluster?.primaryKeyword?.trim() ||
      "Untitled Article",
    metaTitle: project.metaPack?.metaTitle?.trim() || undefined,
    urlSlug: project.metaPack?.urlSlug?.trim() || undefined,
    primaryKeyword: project.keywordCluster?.primaryKeyword?.trim() || "",
    siteId: ws?.studioWebsite?.id || undefined,
    siteUrl: project.brandSiteUrl || ws?.studioWebsite?.url || undefined,
    createdAtIso: project.createdAtIso || project.updatedAtIso,
    updatedAtIso: project.updatedAtIso || new Date().toISOString(),
    overallScore: Number(project.scorecard?.overallScore) || 0,
    wordCount: Number(project.scorecard?.totalWordCount) || 0,
    runStatus: ws?.run?.status || undefined,
    backgroundCheckpoint: ws?.backgroundCheckpoint || undefined,
    trashMeta: project.trashMeta,
  };
}

export function mapRawCloudSummaryRow(
  row: Record<string, unknown>,
): WriterCloudProjectSummary | null {
  const projectId = typeof row.project_id === "string" ? row.project_id.trim() : "";
  if (!projectId) return null;
  const h1 = typeof row.h1_title === "string" ? row.h1_title.trim() : "";
  const title = typeof row.project_title === "string" ? row.project_title.trim() : "";
  const kw = typeof row.primary_keyword === "string" ? row.primary_keyword.trim() : "";
  const updatedAtIso =
    (typeof row.updated_at_iso === "string" && row.updated_at_iso.trim()) ||
    (typeof row.saved_at === "string" && row.saved_at.trim()) ||
    new Date().toISOString();
  const trashRaw = row.trash_meta;
  const trashMeta =
    trashRaw && typeof trashRaw === "object"
      ? (trashRaw as ArticleTrashMeta)
      : undefined;

  return {
    projectId,
    projectTitle: h1 || title || kw || "Untitled Article",
    metaTitle: typeof row.meta_title === "string" && row.meta_title.trim() ? row.meta_title.trim() : undefined,
    urlSlug: typeof row.url_slug === "string" && row.url_slug.trim() ? row.url_slug.trim() : undefined,
    primaryKeyword: kw,
    siteId: typeof row.site_id === "string" && row.site_id.trim() ? row.site_id.trim() : undefined,
    siteUrl: typeof row.brand_site_url === "string" && row.brand_site_url.trim() ? row.brand_site_url.trim() : undefined,
    createdAtIso: typeof row.created_at_iso === "string" && row.created_at_iso.trim() ? row.created_at_iso.trim() : updatedAtIso,
    updatedAtIso,
    overallScore: Number(row.overall_score) || 0,
    wordCount: Number(row.total_word_count) || 0,
    runStatus: typeof row.run_status === "string" && row.run_status.trim() ? row.run_status.trim() : undefined,
    backgroundCheckpoint:
      typeof row.background_checkpoint === "string" && row.background_checkpoint.trim()
        ? row.background_checkpoint.trim()
        : undefined,
    trashMeta,
  };
}

function updateCloudSummaryCache(userId: string, project: Project, remove = false): void {
  const key = cloudCacheKey(userId, accountStorageGeneration());
  if (!cloudSummaryCache || cloudSummaryCache.key !== key) return;
  const filtered = cloudSummaryCache.summaries.filter((item) => item.projectId !== project.projectId);
  cloudSummaryCache = {
    key,
    summaries:
      remove || isProjectPermanentlyDeleted(project)
        ? filtered
        : [buildWriterCloudSummaryFromProject(project), ...filtered],
    expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
  };
}

function removeFromCloudSummaryCache(userId: string, projectId: string): void {
  const key = cloudCacheKey(userId, accountStorageGeneration());
  if (!cloudSummaryCache || cloudSummaryCache.key !== key) return;
  cloudSummaryCache = {
    key,
    summaries: cloudSummaryCache.summaries.filter((item) => item.projectId !== projectId),
    expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
  };
}

export function clearWriterCloudListCache(): void {
  cloudSummaryCache = null;
  cloudSummaryInFlight = null;
  lastSyncedFingerprintByProject.clear();
}

export function getCachedCloudSummaryUpdatedAt(projectId: string): string | null {
  if (!cloudSummaryCache) return null;
  const hit = cloudSummaryCache.summaries.find((s) => s.projectId === projectId);
  return hit?.updatedAtIso || null;
}

function jsonByteSize(value: unknown): number {
  const raw = JSON.stringify(value);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(raw).byteLength;
  }
  return raw.length;
}

function isOversizedDataUrl(value: unknown, threshold = 48_000): boolean {
  return typeof value === "string" && value.startsWith("data:image/") && value.length > threshold;
}

/**
 * Cloud Payload Hygiene V2:
 * 1. ALWAYS strips duplicate site-wide inventories (`studioWebsite.sitemapUrls` 400+ URLs &
 *    `brandProfileV2.evidenceIndex`) that already live in `studio_sites` — preventing 400-URL
 *    duplication inside every single article row.
 * 2. Strips oversized inline base64 `data:image/` blobs (>48 KB when total payload > 160 KB)
 *    so cloud rows stay ~35-60 KB instead of 1.5-2.4 MB (25-40x Supabase egress reduction).
 * 3. Local IndexedDB always keeps 100% full raw images; cloud copies keep 100% of article
 *    prose, headings, SEO metadata, FAQs, social copy, and structured vector infographic `overlay` JSON.
 */
export function prepareCloudProjectPayload(project: Project): Project {
  const clone = structuredClone(project);
  const w = clone.writerWorkspace as Record<string, any> | undefined;

  // 1. Always strip duplicated site-wide sitemapUrls & raw evidence logs (already persisted in `studio_sites`)
  if (w?.studioWebsite && typeof w.studioWebsite === "object") {
    if (Array.isArray(w.studioWebsite.sitemapUrls) && w.studioWebsite.sitemapUrls.length > 0) {
      w.studioWebsite.sitemapUrls = [];
    }
    if (w.studioWebsite.brandProfileV2 && typeof w.studioWebsite.brandProfileV2 === "object") {
      if (Array.isArray(w.studioWebsite.brandProfileV2.evidenceIndex)) {
        w.studioWebsite.brandProfileV2.evidenceIndex = [];
      }
    }
  }

  // Trim bloated raw reference page text copies so references stay lightweight
  if (Array.isArray(w?.references)) {
    w.references = w.references.slice(0, 20).map((ref: Record<string, any>) => ({
      ...ref,
      text: typeof ref?.text === "string" ? ref.text.slice(0, 1200) : "",
    }));
  }

  if (jsonByteSize(clone) <= CLOUD_COMPACT_THRESHOLD_BYTES) return clone;

  // 2. Strip oversized inline base64 PNGs while preserving 100% of structured overlay & metadata
  if (w?.sectionAiImages && typeof w.sectionAiImages === "object") {
    for (const key of Object.keys(w.sectionAiImages)) {
      const rec = w.sectionAiImages[key];
      if (rec && isOversizedDataUrl(rec.imageDataUrl)) {
        rec.imageDataUrl = "";
      }
    }
  }
  if (w?.featuredAiImage && isOversizedDataUrl(w.featuredAiImage.imageDataUrl)) {
    w.featuredAiImage.imageDataUrl = "";
  }
  if (w && isOversizedDataUrl(w.featuredImageDataUrl)) {
    w.featuredImageDataUrl = "";
  }
  if (w?.brand && isOversizedDataUrl(w.brand.logo, 64_000)) {
    w.brand.logo = "";
  }
  if (Array.isArray(clone.sections)) {
    for (const sec of clone.sections as Array<Record<string, any>>) {
      if (isOversizedDataUrl(sec.imageDataUrl)) sec.imageDataUrl = "";
      if (isOversizedDataUrl(sec.visualDataUrl)) sec.visualDataUrl = "";
    }
  }

  return clone;
}

function isAuthOrJwtError(error: { code?: string; message?: string; status?: number } | null | undefined): boolean {
  if (!error) return false;
  if (error.status === 401) return true;
  const code = (error.code || "").toUpperCase();
  if (code === "PGRST301" || code === "PGRST302" || code === "42501") return true;
  const msg = (error.message || "").toLowerCase();
  return msg.includes("jwt") || msg.includes("expired") || msg.includes("unauthorized") || msg.includes("invalid token");
}

function isTransientNetworkError(err: unknown): boolean {
  if (!err) return false;
  const name = err instanceof Error ? err.name : "";
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    name === "AbortError" ||
    name === "TimeoutError" ||
    name === "TypeError" ||
    msg.includes("aborted") ||
    msg.includes("timeout") ||
    msg.includes("network") ||
    msg.includes("failed to fetch")
  );
}

async function writerCloudScope() {
  const userId = currentAccountId();
  const generation = accountStorageGeneration();
  const client = userId ? await browserAccounts() : null;
  const current = () => generation === accountStorageGeneration();
  return userId && client && current() ? { userId, client, current } : null;
}

async function upsertProjectRow(
  scope: NonNullable<Awaited<ReturnType<typeof writerCloudScope>>>,
  payload: Project,
) {
  return scope.client
    .from("writer_cloud_projects")
    .upsert(
      {
        user_id: scope.userId,
        project_id: payload.projectId,
        payload,
        saved_at: new Date().toISOString(),
      },
      { onConflict: "user_id,project_id" },
    )
    .abortSignal(AbortSignal.timeout(CLOUD_REQUEST_TIMEOUT_MS));
}

export async function saveWriterCloudCopy(project: Project) {
  const scope = await writerCloudScope();
  if (!scope) throw new Error("Sign in with Google to save a cloud copy.");

  const compactPayload = prepareCloudProjectPayload(project);
  const serialized = JSON.stringify(compactPayload);
  if (jsonByteSize(compactPayload) > CLOUD_MAX_BYTES) {
    throw new Error("This article is too large to save to the cloud. Download a local backup instead.");
  }

  // Dirty-check: skip redundant Supabase upsert when nothing changed since the last confirmed sync
  const fpKey = `${scope.userId}:${compactPayload.projectId}`;
  const nextFingerprint = fastStringHash(serialized);
  if (lastSyncedFingerprintByProject.get(fpKey) === nextFingerprint) {
    updateCloudSummaryCache(scope.userId, compactPayload);
    return;
  }

  let lastError: { code?: string; message?: string; status?: number } | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { error } = await upsertProjectRow(scope, compactPayload);
      if (!scope.current()) return;
      if (!error) {
        lastSyncedFingerprintByProject.set(fpKey, nextFingerprint);
        updateCloudSummaryCache(scope.userId, compactPayload);
        return;
      }
      lastError = error as { code?: string; message?: string; status?: number };
      if (attempt === 0 && isAuthOrJwtError(lastError)) {
        await scope.client.auth.refreshSession().catch(() => {});
        if (!scope.current()) return;
        continue;
      }
      break;
    } catch (err) {
      if (attempt === 0 && isTransientNetworkError(err)) {
        await new Promise((r) => setTimeout(r, 1_200));
        if (!scope.current()) return;
        continue;
      }
      throw new Error("The cloud copy could not be saved. Your local draft is still available.");
    }
  }
  if (lastError) {
    throw new Error("The cloud copy could not be saved. Your local draft is still available.");
  }
}

async function upsertWriterCloudBestEffort(project: Project): Promise<void> {
  const scope = await writerCloudScope();
  if (!scope) return;
  try {
    const compactPayload = prepareCloudProjectPayload(project);
    if (jsonByteSize(compactPayload) > CLOUD_MAX_BYTES) return;
    let { error } = await upsertProjectRow(scope, compactPayload);
    if (error && isAuthOrJwtError(error as { code?: string; message?: string; status?: number })) {
      await scope.client.auth.refreshSession().catch(() => {});
      if (!scope.current()) return;
      ({ error } = await upsertProjectRow(scope, compactPayload));
    }
    if (!error) {
      lastSyncedFingerprintByProject.set(
        `${scope.userId}:${compactPayload.projectId}`,
        fastStringHash(JSON.stringify(compactPayload)),
      );
      updateCloudSummaryCache(scope.userId, compactPayload);
    } else if (!isIgnorableCloudDeleteError(error as { code?: string; message?: string; status?: number })) {
      console.warn("[writer-cloud] non-fatal cloud sync warning:", error.message);
    }
  } catch (err) {
    console.warn("[writer-cloud] cloud sync skipped:", err instanceof Error ? err.message : err);
  }
}

export async function softDeleteWriterCloudCopy(project: Project): Promise<void> {
  await upsertWriterCloudBestEffort(project);
}

export async function restoreWriterCloudCopy(project: Project): Promise<void> {
  await upsertWriterCloudBestEffort(project);
}

export async function permanentlyDeleteWriterCloudCopy(project: Project): Promise<void> {
  const tombstoned: Project = {
    ...project,
    trashMeta: buildPermanentDeleteMeta(project.trashMeta),
  };
  await upsertWriterCloudBestEffort(tombstoned);
}

/**
 * Fetches ONLY lightweight article metadata summaries (~500 bytes/article via PostgREST JSONB projection)
 * instead of full multi-MB article payloads. Cuts Supabase list egress by >99.9%.
 */
export async function listWriterCloudSummaries(): Promise<WriterCloudProjectSummary[]> {
  const scope = await writerCloudScope();
  if (!scope) return [];
  const key = cloudCacheKey(scope.userId, accountStorageGeneration());
  const nowMs = Date.now();

  if (cloudSummaryCache && cloudSummaryCache.key === key && nowMs < cloudSummaryCache.expiresAt) {
    return cloudSummaryCache.summaries;
  }

  if (cloudSummaryInFlight && cloudSummaryInFlight.key === key) {
    return cloudSummaryInFlight.promise;
  }

  const run = (async (): Promise<WriterCloudProjectSummary[]> => {
    const summaries: WriterCloudProjectSummary[] = [];
    const fetchNowMs = Date.now();
    let refreshedOnce = false;
    try {
      for (let offset = 0; ; offset += 100) {
        let { data, error } = await scope.client
          .from("writer_cloud_projects")
          .select(CLOUD_SUMMARY_SELECT)
          .eq("user_id", scope.userId)
          .order("saved_at", { ascending: false })
          .range(offset, offset + 99)
          .abortSignal(AbortSignal.timeout(15_000));
        if (error && !refreshedOnce && isAuthOrJwtError(error as { code?: string; message?: string; status?: number })) {
          refreshedOnce = true;
          await scope.client.auth.refreshSession().catch(() => {});
          if (!scope.current()) return [];
          ({ data, error } = await scope.client
            .from("writer_cloud_projects")
            .select(CLOUD_SUMMARY_SELECT)
            .eq("user_id", scope.userId)
            .order("saved_at", { ascending: false })
            .range(offset, offset + 99)
            .abortSignal(AbortSignal.timeout(15_000)));
        }
        if (!scope.current() || error || !data) {
          return cloudSummaryCache?.key === key ? cloudSummaryCache.summaries : [];
        }
        for (const rawRow of data as unknown as Array<Record<string, unknown>>) {
          const mapped = mapRawCloudSummaryRow(rawRow);
          if (mapped && !isProjectPermanentlyDeleted(mapped, fetchNowMs)) {
            summaries.push(mapped);
          }
        }
        if (data.length < 100) {
          if (scope.current()) {
            cloudSummaryCache = {
              key,
              summaries,
              expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
            };
          }
          return summaries;
        }
      }
    } catch {
      return cloudSummaryCache?.key === key ? cloudSummaryCache.summaries : [];
    }
  })().finally(() => {
    if (cloudSummaryInFlight?.key === key) {
      cloudSummaryInFlight = null;
    }
  });

  cloudSummaryInFlight = { key, promise: run };
  return run;
}

/**
 * Legacy compatibility wrapper — callers should prefer `listWriterCloudSummaries()` + on-demand `readWriterCloudCopy()`.
 */
export async function listWriterCloudCopies(): Promise<Project[]> {
  return [];
}

export async function readWriterCloudCopy(projectId: string): Promise<Project | undefined> {
  const scope = await writerCloudScope();
  if (!scope) return undefined;
  let { data, error } = await scope.client.from("writer_cloud_projects").select("payload")
    .eq("user_id", scope.userId).eq("project_id", projectId)
    .abortSignal(AbortSignal.timeout(15_000)).maybeSingle();
  if (error && isAuthOrJwtError(error as { code?: string; message?: string; status?: number })) {
    await scope.client.auth.refreshSession().catch(() => {});
    if (!scope.current()) return undefined;
    ({ data, error } = await scope.client.from("writer_cloud_projects").select("payload")
      .eq("user_id", scope.userId).eq("project_id", projectId)
      .abortSignal(AbortSignal.timeout(15_000)).maybeSingle());
  }
  const payload = data?.payload as Project | undefined;
  return scope.current() && !error && payload?.projectId === projectId && !isProjectPermanentlyDeleted(payload)
    ? payload
    : undefined;
}

function isIgnorableCloudDeleteError(error: { code?: string; message?: string; status?: number } | null): boolean {
  if (!error) return true;
  const code = (error.code || "").toUpperCase();
  if (code === "42P01" || code === "PGRST205" || code === "PGRST116" || code === "42501") return true;
  if (error.status === 404 || error.status === 401 || error.status === 403) return true;
  const msg = (error.message || "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table") || msg.includes("not found");
}

export async function deleteWriterCloudCopy(projectId: string): Promise<void> {
  const scope = await writerCloudScope();
  if (!scope) return;
  try {
    const { error } = await scope.client.from("writer_cloud_projects").delete()
      .eq("user_id", scope.userId).eq("project_id", projectId).abortSignal(AbortSignal.timeout(15_000));
    if (!error) {
      lastSyncedFingerprintByProject.delete(`${scope.userId}:${projectId}`);
      removeFromCloudSummaryCache(scope.userId, projectId);
    } else if (!isIgnorableCloudDeleteError(error as { code?: string; message?: string; status?: number })) {
      console.warn("[writer-cloud] non-fatal cloud delete warning:", error.message);
    }
  } catch (err) {
    console.warn("[writer-cloud] cloud delete skipped:", err instanceof Error ? err.message : err);
  }
}
