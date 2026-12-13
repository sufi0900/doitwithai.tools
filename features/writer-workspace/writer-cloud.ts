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

async function writerCloudScope() {
  const userId = currentAccountId();
  const generation = accountStorageGeneration();
  const client = userId ? await browserAccounts() : null;
  const current = () => generation === accountStorageGeneration();
  return userId && client && current() ? { userId, client, current } : null;
}

export async function saveWriterCloudCopy(project: Project) {
  const scope = await writerCloudScope();
  if (!scope) throw new Error("Sign in with Google to save a cloud copy.");
  if (new Blob([JSON.stringify(project)]).size > 3_500_000) {
    throw new Error("This article is too large to save to the cloud. Download a local backup instead.");
  }
  const { error } = await scope.client.from("writer_cloud_projects").upsert({
    user_id: scope.userId,
    project_id: project.projectId,
    payload: project,
    saved_at: new Date().toISOString(),
  }, { onConflict: "user_id,project_id" }).abortSignal(AbortSignal.timeout(8_000));
  if (!scope.current() || error) throw new Error("The cloud copy could not be saved. Your local draft is still available.");
}

async function upsertWriterCloudBestEffort(project: Project): Promise<void> {
  const scope = await writerCloudScope();
  if (!scope) return;
  try {
    if (new Blob([JSON.stringify(project)]).size > 3_500_000) return;
    const { error } = await scope.client.from("writer_cloud_projects").upsert({
      user_id: scope.userId,
      project_id: project.projectId,
      payload: project,
      saved_at: new Date().toISOString(),
    }, { onConflict: "user_id,project_id" }).abortSignal(AbortSignal.timeout(8_000));
    if (error && !isIgnorableCloudDeleteError(error as { code?: string; message?: string; status?: number })) {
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
  const projects: Project[] = [];
  const timeout = AbortSignal.timeout(8_000);
  const nowMs = Date.now();
  for (let offset = 0; ; offset += 25) {
    const { data, error } = await scope.client.from("writer_cloud_projects")
      .select("project_id,payload").eq("user_id", scope.userId)
      .order("project_id").range(offset, offset + 24).abortSignal(timeout);
    if (!scope.current() || error) return [];
    for (const row of data) {
      const payload = row.payload as Project | undefined;
      if (payload?.projectId === row.project_id && !isProjectPermanentlyDeleted(payload, nowMs)) {
        projects.push(payload);
      }
    }
    if (data.length < 25) return projects;
  }
}

export async function readWriterCloudCopy(projectId: string): Promise<Project | undefined> {
  const scope = await writerCloudScope();
  if (!scope) return undefined;
  const { data, error } = await scope.client.from("writer_cloud_projects").select("payload")
    .eq("user_id", scope.userId).eq("project_id", projectId)
    .abortSignal(AbortSignal.timeout(8_000)).maybeSingle();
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
      .eq("user_id", scope.userId).eq("project_id", projectId).abortSignal(AbortSignal.timeout(8_000));
    if (error && !isIgnorableCloudDeleteError(error as { code?: string; message?: string; status?: number })) {
      console.warn("[writer-cloud] non-fatal cloud delete warning:", error.message);
    }
  } catch (err) {
    console.warn("[writer-cloud] cloud delete skipped:", err instanceof Error ? err.message : err);
  }
}
