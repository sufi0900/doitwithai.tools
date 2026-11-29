import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { normalizeBlogProjectState } from "@/lib/blog-writer/project-storage-db";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import type { WriterJobService } from "@/features/writer-workspace/background-writer-do";
import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";

export const dynamic = "force-dynamic";

type JobsBinding = { getByName(name: string): WriterJobService };
const projectId = /^[\w-]{1,100}$/;

const json = (value: unknown, status = 200) =>
  NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });

async function writerJobs(owner: string) {
  const context = await getCloudflareContext({ async: true }).catch(() => null);
  const env = context?.env as { WRITER_JOBS?: JobsBinding } | undefined;
  return env?.WRITER_JOBS?.getByName(owner);
}

export const GET = requireWriterAccount(async (request, owner) => {
  const jobs = await writerJobs(owner);
  if (!jobs) return json({ error: "Background writing is unavailable in this environment." }, 503);
  const id = request.nextUrl.searchParams.get("id");
  if (id && !projectId.test(id)) return json({ error: "Invalid article ID." }, 400);
  return id ? json({ job: await jobs.get(id) }) : json({ jobs: await jobs.list() });
});

export const POST = requireWriterAccount(async (request, owner) => {
  const jobs = await writerJobs(owner);
  if (!jobs) return json({ error: "Background writing is temporarily unavailable. Your brief remains saved." }, 503);
  try {
    const body = await readBoundedJson(request, 1_400_000) as { project?: unknown; id?: string; action?: string; prepareOutline?: boolean };
    if (body.action === "start") {
      const project = normalizeBlogProjectState(body.project);
      if (!projectId.test(project.projectId) || project.sections.length > 10 ||
          typeof project.keywordCluster.primaryKeyword !== "string" ||
          project.keywordCluster.primaryKeyword.length > 160 ||
          typeof project.rawUserBriefOrSourceText !== "string" ||
          project.rawUserBriefOrSourceText.length > 16_000) {
        return json({ error: "This article exceeds the supported brief or outline limits." }, 422);
      }
      if (!project.keywordCluster.primaryKeyword.trim() && !project.rawUserBriefOrSourceText.trim() && !project.sections.length) {
        return json({ error: "Add a keyword or brief before starting the article." }, 422);
      }
      const existing = await jobs.get(project.projectId);
      if (existing && existing.status !== "done") {
        return json({ job: await jobs.start(owner, project, body.prepareOutline === true) });
      }
      const userRequest = new Request(request.url, { headers: { "x-real-ip": `writer-job:${owner}` } });
      const limit = await checkStudioRateLimit(userRequest, "writer-job-start", { dailyLimit: 25, burstLimit: 5 });
      if (!limit.allowed) return json({ error: "You reached the background article limit. Try again later." }, 429);
      return json({ job: await jobs.start(owner, project, body.prepareOutline === true) }, 202);
    }
    if (typeof body.id !== "string" || !projectId.test(body.id)) return json({ error: "Invalid article ID." }, 400);
    if (body.action === "pause" || body.action === "resume" || body.action === "delete") {
      return json({ job: await jobs.change(body.id, body.action) });
    }
    return json({ error: "Choose a valid writing action." }, 400);
  } catch (error) {
    if (error instanceof BodyError) return json({ error: error.message }, error.status);
    if (error instanceof Error && error.message.includes("queue three articles")) {
      return json({ error: error.message }, 409);
    }
    return json({ error: "The writing request could not be saved. Please try again." }, 503);
  }
});
