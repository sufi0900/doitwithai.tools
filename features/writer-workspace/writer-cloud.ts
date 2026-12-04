import { browserAccounts } from "@/features/tools-workspace/supabase";
import type { Project } from "./types";

export async function saveWriterCloudCopy(project: Project) {
  const client = await browserAccounts();
  const user = (await client?.auth.getUser())?.data.user;
  if (!client || !user || user.is_anonymous) throw new Error("Sign in with Google to save a cloud copy.");
  const serialized = JSON.stringify(project);
  if (new Blob([serialized]).size > 3_500_000) {
    throw new Error("This article is too large to save to the cloud. Download a local backup instead.");
  }
  const { error } = await client.from("writer_cloud_projects").upsert({
    user_id: user.id,
    project_id: project.projectId,
    payload: project,
    saved_at: new Date().toISOString(),
  }, { onConflict: "user_id,project_id" });
  if (error) throw new Error("The cloud copy could not be saved. Your local draft is still available.");
}
