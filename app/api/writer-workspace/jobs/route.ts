import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeBlogProjectState } from "@/lib/blog-writer/project-state";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import {
  isWriterJobPending,
  resolveLegacyWriterJobsBinding,
  resolveWriterJobsBinding,
} from "@/features/writer-workspace/background-writer";
import { workspace } from "@/features/writer-workspace/model";
import type { WriterJobService } from "@/features/writer-workspace/background-writer-do";
import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";
import { checkStudioModuleAccess, checkStudioQuotaAvailable, getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { getStudioPlanPolicy } from "@/lib/billing/studio-plans";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";

export const dynamic = "force-dynamic";

const projectId = z.string().regex(/^[\w-]{1,100}$/);
const object = z.object({}).passthrough();
const sectionShape = z.object({
  id: z.string(),
  h2Text: z.string(),
  bodyMarkdown: z.string(),
  subHeadings: z.array(z.object({ h3Text: z.string(), bodyMarkdown: z.string() }).passthrough()).max(8),
  infographicConfig: object,
}).passthrough();

const startProject = z.object({
  projectId,
  brandSiteUrl: z.string().max(500),
  rawUserBriefOrSourceText: z.string().max(32_000),
  keywordCluster: z.object({ primaryKeyword: z.string().max(240) }).passthrough(),
  metaPack: object,
  sections: z.array(sectionShape).max(12),
}).passthrough();

const actionRequest = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    project: startProject,
    prepareOutline: z.boolean().optional(),
    scheduledFor: z.string().datetime().optional(),
  }),
  z.object({
    action: z.literal("retry_enrichment"),
    project: startProject,
  }),
  z.object({
    action: z.literal("reschedule"),
    id: projectId,
    scheduledFor: z.string().datetime(),
  }),
  z.object({ action: z.literal("pause"), id: projectId }),
  z.object({ action: z.literal("resume"), id: projectId }),
  z.object({ action: z.literal("delete"), id: projectId }),
]);

const json = (value: unknown, status = 200) =>
  NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });

function writerJobs(owner: string): WriterJobService | undefined {
  try {
    const { env } = getCloudflareContext();
    return resolveWriterJobsBinding<WriterJobService>(env as Record<string, unknown>, owner);
  } catch {
    return undefined;
  }
}

function legacyWriterJobs(owner: string): WriterJobService | undefined {
  try {
    const { env } = getCloudflareContext();
    return resolveLegacyWriterJobsBinding<WriterJobService>(env as Record<string, unknown>, owner);
  } catch {
    return undefined;
  }
}

function unavailable(action: string, message: string, error?: unknown) {
  const reference = crypto.randomUUID();
  globalThis.console.warn("Writer job request failed", {
    action,
    reference,
    kind: error instanceof Error ? error.name : "Unavailable",
    detail: error instanceof Error ? error.message.slice(0, 160) : String(error ?? ""),
  });
  return json({ code: "writer_jobs_unavailable", error: message, reference }, 503);
}

export const GET = requireWriterAccount(async (request, owner) => {
  const id = request.nextUrl.searchParams.get("id");
  if (id !== null && !projectId.safeParse(id).success) return json({ error: "Invalid article ID." }, 400);
  try {
    const jobs = writerJobs(owner);
    if (!jobs) return unavailable("read", "Background writing is temporarily unavailable.");
    const legacy = legacyWriterJobs(owner);
    if (id) {
      const found = await jobs.get(id);
      if (found) return json({ job: found });
      const legacyFound = legacy ? await legacy.get(id).catch(() => null) : null;
      return json({ job: legacyFound });
    }
    const [v2List, legacyList] = await Promise.all([
      jobs.list(),
      legacy ? legacy.list().catch(() => []) : Promise.resolve([]),
    ]);
    if (!legacyList.length) return json({ jobs: v2List });
    const seen = new Set(v2List.map((j) => j.projectId));
    const merged = [
      ...v2List,
      ...legacyList.filter((j) => !seen.has(j.projectId)),
    ].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    return json({ jobs: merged.slice(0, 100) });
  } catch (error) {
    return unavailable("read", "Could not load writing progress. Try again in a moment.", error);
  }
});

export const POST = requireWriterAccount(async (request, owner) => {
  let action = "validate";
  try {
    const rawBody = (await readBoundedJson(request, 2_000_000)) as Record<string, unknown> | null;
    if (rawBody && typeof rawBody === "object" && rawBody.project && typeof rawBody.project === "object") {
      const proj = rawBody.project as Record<string, unknown>;
      if (typeof proj.rawUserBriefOrSourceText === "string" && proj.rawUserBriefOrSourceText.length > 31_800) {
        proj.rawUserBriefOrSourceText = proj.rawUserBriefOrSourceText.slice(0, 31_800);
      }
      if (typeof proj.brandSiteUrl === "string" && proj.brandSiteUrl.length > 500) {
        proj.brandSiteUrl = proj.brandSiteUrl.slice(0, 500);
      }
      if (proj.keywordCluster && typeof proj.keywordCluster === "object") {
        const kc = proj.keywordCluster as Record<string, unknown>;
        if (typeof kc.primaryKeyword === "string" && kc.primaryKeyword.length > 240) {
          kc.primaryKeyword = kc.primaryKeyword.slice(0, 240);
        }
      }
      if (Array.isArray(proj.sections) && proj.sections.length > 12) {
        proj.sections = proj.sections.slice(0, 12);
      }
    }
    const parsed = actionRequest.safeParse(rawBody);
    if (!parsed.success) return json({ code: "writer_job_invalid", error: "Review your brief or outline before starting. Use a valid article with up to twelve sections and eight subheadings per section." }, 422);
    const body = parsed.data;
    action = body.action;
    const jobs = writerJobs(owner);
    if (!jobs) return unavailable(action, "Background writing is temporarily unavailable. You can retry this brief.");

    const validateScheduledTimestamp = (iso: string | undefined) => {
      if (!iso) return null;
      const ms = Date.parse(iso);
      const now = Date.now();
      if (!Number.isFinite(ms) || ms < now + 60_000) {
        return json(
          {
            code: "schedule_in_past",
            error: "Choose a future date and time at least 5 minutes from now.",
          },
          422,
        );
      }
      if (ms > now + 365 * 86_400_000) {
        return json(
          {
            code: "schedule_too_far",
            error: "Scheduled runs must be within the next 12 months.",
          },
          422,
        );
      }
      return null;
    };

    if (body.action === "start") {
      const scheduleErr = validateScheduledTimestamp(body.scheduledFor);
      if (scheduleErr) return scheduleErr;
      const ownerSnap = await getStudioQuotaSnapshotForUser(owner);
      if (body.scheduledFor && ownerSnap.enforcementEnabled) {
        const modCheck = checkStudioModuleAccess(ownerSnap.planTier, "editorial_planner");
        if (!modCheck.allowed) {
          return json({ code: "PLAN_UPGRADE_REQUIRED", error: modCheck.message, upgradeTarget: modCheck.requiredTier }, 403);
        }
      }
      const tierPolicy = getStudioPlanPolicy(ownerSnap.planTier);
      const rawProject = normalizeBlogProjectState(body.project);
      const maxSecs = tierPolicy.limits.maxArticleSections;
      const maxSubs = tierPolicy.limits.maxSubheadingsPerSection;
      const clampedSections = rawProject.sections.length > maxSecs
        ? [...rawProject.sections.slice(0, Math.max(1, maxSecs - 1)), rawProject.sections[rawProject.sections.length - 1]!]
        : rawProject.sections;
      const existingWs = rawProject.writerWorkspace ?? workspace(rawProject);
      const clampedTargetWords = existingWs.targetWords
        ? Math.max(600, Math.min(tierPolicy.limits.articleWordsMax, existingWs.targetWords))
        : tierPolicy.limits.articleWordsMax;

      // Server-side plan enforcement on per-article attachments & total attachment text budget
      const rawAttachments = existingWs.humanEdge?.articleAttachments || [];
      let remainingAttChars = tierPolicy.limits.articleAttachmentsMaxTotalChars;
      const clampedAttachments = rawAttachments
        .slice(0, tierPolicy.limits.articleContextAttachmentsMax)
        .map((att) => {
          const rawText = typeof att.textContent === "string" ? att.textContent : "";
          const allowedText = rawText ? rawText.slice(0, Math.max(0, remainingAttChars)) : undefined;
          if (allowedText) remainingAttChars = Math.max(0, remainingAttChars - allowedText.length);
          return {
            ...att,
            ...(allowedText !== undefined ? { textContent: allowedText } : {}),
          };
        });

      const project = {
        ...rawProject,
        sections: clampedSections.map((sec) => ({
          ...sec,
          subHeadings: sec.subHeadings.slice(0, maxSubs),
        })),
        writerWorkspace: {
          ...existingWs,
          planTier: ownerSnap.planTier,
          targetWords: clampedTargetWords,
          ...(existingWs.humanEdge
            ? {
                humanEdge: {
                  ...existingWs.humanEdge,
                  articleAttachments: clampedAttachments,
                },
              }
            : {}),
        },
      };
      if (!project.keywordCluster.primaryKeyword.trim() && !project.rawUserBriefOrSourceText.trim() && !project.sections.length) {
        return json({ error: "Add a keyword or brief before starting the article." }, 422);
      }
      const moderation = moderateStudioInput({
        texts: [
          project.keywordCluster.primaryKeyword,
          project.rawUserBriefOrSourceText,
          ...project.sections.map((s) => s.h2Text),
          ...(existingWs.humanEdge?.interviewQuestions || []).map((q) => q.answer || ""),
          ...clampedAttachments.map((a) => `${a.title || ""} ${a.textContent || ""}`),
        ],
        route: "/api/writer-workspace/jobs",
        userId: owner,
      });
      if (!moderation.allowed) {
        return json({ code: moderation.code, error: moderation.message }, 422);
      }
      const existing = await jobs.get(project.projectId);
      if (!existing || existing.status === "done") {
        const userRequest = new Request(request.url, { headers: { "x-real-ip": `writer-job:${owner}` } });
        const limit = await checkStudioRateLimit(userRequest, "writer-job-start", { dailyLimit: 25, burstLimit: 5 });
        if (!limit.allowed) return json({ error: "You reached the background article limit. Try again later." }, 429);
      }
      // Read-only pre-flight quota check (actual 1-credit charge happens once inside
      // WriterJobs DO when this article crosses >= 50% progress).
      if (!existing?.quotaCharged) {
        const quota = await checkStudioQuotaAvailable({
          userId: owner,
          action: "article",
          domain: project.brandSiteUrl || null,
        });
        if (!quota.allowed) {
          return json(
            {
              code: quota.reason || "QUOTA_EXCEEDED",
              error: quota.message,
              quotaExceeded: true,
              upgradeTarget: quota.upgradeTarget,
              used: quota.used,
              limit: quota.limit,
              periodEnd: quota.periodEnd,
            },
            quota.httpStatus,
          );
        }
        if (!quota.unlimited && quota.limit > 0) {
          const allJobs = await jobs.list();
          const periodEndMs = quota.periodEnd ? Date.parse(quota.periodEnd) : Number.POSITIVE_INFINITY;
          const targetRunMs = body.scheduledFor ? Date.parse(body.scheduledFor) : Date.now();
          const isFutureCycle =
            Number.isFinite(periodEndMs) && Number.isFinite(targetRunMs) && targetRunMs >= periodEndMs;

          if (isFutureCycle) {
            const cycleLengthMs = 30 * 86_400_000;
            const targetBucket = Math.floor((targetRunMs - periodEndMs) / cycleLengthMs);
            const scheduledInFutureBucket = allJobs.filter((j) => {
              if (j.projectId === project.projectId || j.quotaCharged || j.status !== "scheduled" || !j.scheduledFor) {
                return false;
              }
              const ms = Date.parse(j.scheduledFor);
              if (!Number.isFinite(ms) || ms < periodEndMs) return false;
              return Math.floor((ms - periodEndMs) / cycleLengthMs) === targetBucket;
            }).length;
            if (scheduledInFutureBucket >= tierPolicy.limits.articles) {
              return json(
                {
                  code: "QUOTA_EXCEEDED",
                  error: `You already have ${scheduledInFutureBucket}/${tierPolicy.limits.articles} articles scheduled for that future billing cycle on your ${tierPolicy.label} plan.`,
                  quotaExceeded: true,
                  upgradeTarget: quota.upgradeTarget,
                  used: scheduledInFutureBucket,
                  limit: tierPolicy.limits.articles,
                  periodEnd: quota.periodEnd,
                },
                429,
              );
            }
          } else {
            const pendingUnchargedInCycle = allJobs.filter((j) => {
              if (j.projectId === project.projectId || j.quotaCharged || !isWriterJobPending(j.status)) {
                return false;
              }
              if (j.status === "scheduled" && j.scheduledFor && Number.isFinite(periodEndMs)) {
                const ms = Date.parse(j.scheduledFor);
                if (Number.isFinite(ms) && ms >= periodEndMs) return false;
              }
              return true;
            }).length;
            if (pendingUnchargedInCycle >= quota.remaining) {
              return json(
                {
                  code: "QUOTA_EXCEEDED",
                  error: `You already have ${pendingUnchargedInCycle} article${pendingUnchargedInCycle === 1 ? "" : "s"} in progress or scheduled this billing cycle matching your remaining monthly quota (${quota.remaining}). Pause, cancel, or finish an existing job before adding another.`,
                  quotaExceeded: true,
                  upgradeTarget: quota.upgradeTarget,
                  used: quota.used,
                  limit: quota.limit,
                  periodEnd: quota.periodEnd,
                },
                429,
              );
            }
          }
        }
      }
      return json({
        job: await jobs.start(
          owner,
          project,
          body.prepareOutline === true,
          body.scheduledFor ? { scheduledFor: body.scheduledFor } : undefined,
        ),
      }, 202);
    }

    if (body.action === "retry_enrichment") {
      const ownerSnap = await getStudioQuotaSnapshotForUser(owner);
      const tierPolicy = getStudioPlanPolicy(ownerSnap.planTier);
      const rawProject = normalizeBlogProjectState(body.project);
      const existingWs = rawProject.writerWorkspace ?? workspace(rawProject);
      const project = {
        ...rawProject,
        writerWorkspace: {
          ...existingWs,
          planTier: ownerSnap.planTier,
          targetWords: existingWs.targetWords || tierPolicy.limits.articleWordsMax,
        },
      };
      return json({ job: await jobs.retryEnrichment(owner, project) }, 202);
    }

    if (body.action === "reschedule") {
      const snap = await getStudioQuotaSnapshotForUser(owner);
      if (snap.enforcementEnabled) {
        const modCheck = checkStudioModuleAccess(snap.planTier, "editorial_planner");
        if (!modCheck.allowed) {
          return json({ code: "PLAN_UPGRADE_REQUIRED", error: modCheck.message, upgradeTarget: modCheck.requiredTier }, 403);
        }
      }
      const scheduleErr = validateScheduledTimestamp(body.scheduledFor);
      if (scheduleErr) return scheduleErr;
      return json({ job: await jobs.change(body.id, "reschedule", { scheduledFor: body.scheduledFor }) });
    }

    if (body.action === "resume") {
      const existing = await jobs.get(body.id);
      const legacy = legacyWriterJobs(owner);
      const legacyJob = !existing && legacy ? await legacy.get(body.id).catch(() => null) : null;
      const targetJob = existing || legacyJob;
      if (targetJob && !targetJob.quotaCharged) {
        const quota = await checkStudioQuotaAvailable({
          userId: owner,
          action: "article",
          domain: targetJob.project?.brandSiteUrl || null,
        });
        if (!quota.allowed) {
          return json(
            {
              code: quota.reason || "QUOTA_EXCEEDED",
              error: quota.message,
              quotaExceeded: true,
              upgradeTarget: quota.upgradeTarget,
              used: quota.used,
              limit: quota.limit,
              periodEnd: quota.periodEnd,
            },
            quota.httpStatus,
          );
        }
      }
      // Seamlessly migrate legacy WRITER_JOBS checkpoints onto the isolated WRITER_JOBS_V2 worker on Retry!
      if (!existing && legacyJob && legacyJob.project) {
        const migrated = await jobs.start(owner, legacyJob.project, false);
        void legacy?.change(body.id, "delete").catch(() => {});
        return json({ job: migrated });
      }
    }

    const updated = await jobs.change(body.id, body.action);
    if (!updated) {
      const legacy = legacyWriterJobs(owner);
      if (legacy) {
        return json({ job: await legacy.change(body.id, body.action) });
      }
    }
    return json({ job: updated });
  } catch (error) {
    if (error instanceof BodyError) return json({ error: error.message }, error.status);
    if (error instanceof Error && error.message.includes("is now locked")) return json({ code: "schedule_locked", error: error.message }, 423);
    if (error instanceof Error && error.message.includes("already booked")) return json({ code: "schedule_slot_conflict", error: error.message }, 409);
    if (error instanceof Error && (error.message.includes("queue three articles") || error.message.includes("scheduled articles"))) return json({ error: error.message }, 409);
    return unavailable(action, "Studio couldn’t confirm this writing request. Try again in a moment.", error);
  }
});
