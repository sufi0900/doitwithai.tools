import { browserAccounts } from "@/features/tools-workspace/supabase";
import { accountStorageGeneration, currentAccountId } from "@/lib/auth/session-isolation";
import type { Project } from "./types";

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

export async function listWriterCloudCopies(): Promise<Project[]> {
  const scope = await writerCloudScope();
  if (!scope) return [];
  const projects: Project[] = [];
  const timeout = AbortSignal.timeout(8_000);
  for (let offset = 0; ; offset += 25) {
    const { data, error } = await scope.client.from("writer_cloud_projects")
      .select("project_id,payload").eq("user_id", scope.userId)
      .order("project_id").range(offset, offset + 24).abortSignal(timeout);
    if (!scope.current() || error) return [];
    for (const row of data) {
      if (row.payload?.projectId === row.project_id) projects.push(row.payload as Project);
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
  return scope.current() && !error && data?.payload?.projectId === projectId ? data.payload as Project : undefined;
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
