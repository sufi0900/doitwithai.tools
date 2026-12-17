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

const CLOUD_MAX_BYTES = 3_400_000;
const CLOUD_COMPACT_THRESHOLD_BYTES = 2_400_000;
const CLOUD_REQUEST_TIMEOUT_MS = 20_000;
const CLOUD_LIST_CACHE_TTL_MS = 60_000;

type CloudListCacheEntry = {
  key: string;
  projects: Project[];
  expiresAt: number;
};

let cloudListCache: CloudListCacheEntry | null = null;
let cloudListInFlight: { key: string; promise: Promise<Project[]> } | null = null;

function cloudCacheKey(userId: string, generation: number): string {
  return `${userId}:${generation}`;
}

function updateCloudListCache(userId: string, project: Project, remove = false): void {
  const key = cloudCacheKey(userId, accountStorageGeneration());
  if (!cloudListCache || cloudListCache.key !== key) return;
  const filtered = cloudListCache.projects.filter((item) => item.projectId !== project.projectId);
  cloudListCache = {
    key,
    projects: remove || isProjectPermanentlyDeleted(project) ? filtered : [project, ...filtered],
    expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
  };
}

function removeFromCloudListCache(userId: string, projectId: string): void {
  const key = cloudCacheKey(userId, accountStorageGeneration());
  if (!cloudListCache || cloudListCache.key !== key) return;
  cloudListCache = {
    key,
    projects: cloudListCache.projects.filter((item) => item.projectId !== projectId),
    expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
  };
}

export function clearWriterCloudListCache(): void {
  cloudListCache = null;
  cloudListInFlight = null;
}

function jsonByteSize(value: unknown): number {
  const raw = JSON.stringify(value);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(raw).byteLength;
  }
  return raw.length;
}

function isOversizedDataUrl(value: unknown, threshold = 120_000): boolean {
  return typeof value === "string" && value.startsWith("data:image/") && value.length > threshold;
}

/**
 * Keeps cloud sync payloads safely under PostgREST/Supabase limits by stripping
 * only oversized inline base64 `data:image/` blobs when a project exceeds 2.4 MB.
 * Local IndexedDB always keeps the full raw images; cloud copies keep 100% of
 * article prose, headings, SEO metadata, FAQs, social copy, and structured
 * infographic `overlay` JSON so cross-device restores stay intact.
 */
export function prepareCloudProjectPayload(project: Project): Project {
  if (jsonByteSize(project) <= CLOUD_COMPACT_THRESHOLD_BYTES) return project;

  const clone = structuredClone(project);
  const w = clone.writerWorkspace as Record<string, any> | undefined;

  if (w?.sectionAiImages && typeof w.sectionAiImages === "object") {
    for (const key of Object.keys(w.sectionAiImages)) {
      const rec = w.sectionAiImages[key];
      if (rec && isOversizedDataUrl(rec.imageDataUrl)) {
        rec.imageDataUrl = "";
      }
    }
  }
  if (jsonByteSize(clone) <= CLOUD_COMPACT_THRESHOLD_BYTES) return clone;

  if (w?.featuredAiImage && isOversizedDataUrl(w.featuredAiImage.imageDataUrl)) {
    w.featuredAiImage.imageDataUrl = "";
  }
  if (w && isOversizedDataUrl(w.featuredImageDataUrl)) {
    w.featuredImageDataUrl = "";
  }
  if (jsonByteSize(clone) <= CLOUD_COMPACT_THRESHOLD_BYTES) return clone;

  // Strip any remaining inline base64 data URLs on sections/distribution if still huge
  if (Array.isArray(clone.sections)) {
    for (const sec of clone.sections as Array<Record<string, any>>) {
      if (isOversizedDataUrl(sec.imageDataUrl)) sec.imageDataUrl = "";
      if (isOversizedDataUrl(sec.visualDataUrl)) sec.visualDataUrl = "";
    }
  }
  if (jsonByteSize(clone) <= CLOUD_MAX_BYTES) return clone;

  // Final safety pass: trim large raw reference text copies if still above 3.4 MB
  if (Array.isArray(w?.references)) {
    w.references = w.references.map((ref: Record<string, any>) => ({
      ...ref,
      text: typeof ref?.text === "string" ? ref.text.slice(0, 2000) : "",
    }));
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
  if (jsonByteSize(compactPayload) > CLOUD_MAX_BYTES) {
    throw new Error("This article is too large to save to the cloud. Download a local backup instead.");
  }

  let lastError: { code?: string; message?: string; status?: number } | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { error } = await upsertProjectRow(scope, compactPayload);
      if (!scope.current()) return;
      if (!error) {
        updateCloudListCache(scope.userId, compactPayload);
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
      updateCloudListCache(scope.userId, compactPayload);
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

export async function listWriterCloudCopies(): Promise<Project[]> {
  const scope = await writerCloudScope();
  if (!scope) return [];
  const key = cloudCacheKey(scope.userId, accountStorageGeneration());
  const nowMs = Date.now();

  // Serve fresh in-memory cache (prevents 20+ concurrent full-table downloads on autosave/polling)
  if (cloudListCache && cloudListCache.key === key && nowMs < cloudListCache.expiresAt) {
    return cloudListCache.projects;
  }

  // Single-flight deduplication: share one in-flight request across all concurrent callers
  if (cloudListInFlight && cloudListInFlight.key === key) {
    return cloudListInFlight.promise;
  }

  const run = (async (): Promise<Project[]> => {
    const projects: Project[] = [];
    const fetchNowMs = Date.now();
    let refreshedOnce = false;
    try {
      for (let offset = 0; ; offset += 25) {
        let { data, error } = await scope.client.from("writer_cloud_projects")
          .select("project_id,payload").eq("user_id", scope.userId)
          .order("project_id").range(offset, offset + 24).abortSignal(AbortSignal.timeout(20_000));
        if (error && !refreshedOnce && isAuthOrJwtError(error as { code?: string; message?: string; status?: number })) {
          refreshedOnce = true;
          await scope.client.auth.refreshSession().catch(() => {});
          if (!scope.current()) return [];
          ({ data, error } = await scope.client.from("writer_cloud_projects")
            .select("project_id,payload").eq("user_id", scope.userId)
            .order("project_id").range(offset, offset + 24).abortSignal(AbortSignal.timeout(20_000)));
        }
        if (!scope.current() || error || !data) {
          return cloudListCache?.key === key ? cloudListCache.projects : [];
        }
        for (const row of data) {
          const payload = row.payload as Project | undefined;
          if (payload?.projectId === row.project_id && !isProjectPermanentlyDeleted(payload, fetchNowMs)) {
            projects.push(payload);
          }
        }
        if (data.length < 25) {
          if (scope.current()) {
            cloudListCache = {
              key,
              projects,
              expiresAt: Date.now() + CLOUD_LIST_CACHE_TTL_MS,
            };
          }
          return projects;
        }
      }
    } catch {
      return cloudListCache?.key === key ? cloudListCache.projects : [];
    }
  })().finally(() => {
    if (cloudListInFlight?.key === key) {
      cloudListInFlight = null;
    }
  });

  cloudListInFlight = { key, promise: run };
  return run;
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
      removeFromCloudListCache(scope.userId, projectId);
    } else if (!isIgnorableCloudDeleteError(error as { code?: string; message?: string; status?: number })) {
      console.warn("[writer-cloud] non-fatal cloud delete warning:", error.message);
    }
  } catch (err) {
    console.warn("[writer-cloud] cloud delete skipped:", err instanceof Error ? err.message : err);
  }
}
