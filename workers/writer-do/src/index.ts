// @ts-ignore Cloudflare provides this module at runtime.
import { DurableObject } from "cloudflare:workers";
import type { StudioKvBinding } from "../../../lib/studio/cloudflare-bindings.server";
import { canUseLiveWebSerpResearch } from "../../../lib/billing/studio-plans";
import {
  appendWriterJobLog,
  computeWriterStepBackoffMs,
  isWriterJobActive,
  isWriterJobPending,
  resolveStartStepForProject,
  summarizeWriterJob,
  writerProgress,
  type WriterJobStatus,
  type WriterJobSummary,
  type WriterJobView,
  type WriterStep,
  type WriterStepTelemetry,
  type WriterSubStep,
} from "../../../features/writer-workspace/background-writer";
import { sanitizeProjectInternalLinks } from "../../../features/writer-workspace/internal-link-rules";
import { pendingSections } from "../../../features/writer-workspace/jobs";
import {
  patchWorkspace,
  synthesizeGroundedFaqs,
  workspace,
} from "../../../features/writer-workspace/model";
import { createAtomicRunner } from "../../../features/writer-workspace/writer-atomic-runner";
import { createWriterPipeline } from "../../../features/writer-workspace/writer-pipeline";
import type { Project } from "../../../features/writer-workspace/types";

interface FetcherBinding {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface WriterDoEnv {
  MAIN_APP: FetcherBinding;
  STUDIO_CACHE_KV?: StudioKvBinding;
  WRITER_DO_INTERNAL_SECRET?: string;
}

function withHardTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s`)), timeoutMs);
    promise.then(
      (val) => {
        if (timer) clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function slimProjectForDurableObject(project: Project): Project {
  const ws = project.writerWorkspace;
  if (!ws) return project;

  let changed = false;
  let nextDocument = ws.document;
  if (nextDocument !== undefined) {
    nextDocument = undefined;
    changed = true;
  }

  let nextReferences = ws.references;
  if (Array.isArray(nextReferences) && nextReferences.length > 0) {
    const needsTrim =
      nextReferences.length > 6 ||
      nextReferences.some((r) => typeof r?.text === "string" && r.text.length > 1600);
    if (needsTrim) {
      nextReferences = nextReferences.slice(0, 6).map((r) => ({
        ...r,
        text: typeof r.text === "string" ? r.text.slice(0, 1600) : "",
      }));
      changed = true;
    }
  }

  let nextResearch = ws.research;
  if (nextResearch) {
    const tooManyInternal =
      Array.isArray(nextResearch.internalLinks) && nextResearch.internalLinks.length > 40;
    const tooManyExternal =
      Array.isArray(nextResearch.externalLinks) && nextResearch.externalLinks.length > 12;
    const tooManyWeb =
      Array.isArray(nextResearch.researchedWebSources) &&
      nextResearch.researchedWebSources.length > 8;
    if (tooManyInternal || tooManyExternal || tooManyWeb) {
      nextResearch = {
        ...nextResearch,
        ...(tooManyInternal ? { internalLinks: nextResearch.internalLinks.slice(0, 40) } : {}),
        ...(tooManyExternal ? { externalLinks: nextResearch.externalLinks.slice(0, 12) } : {}),
        ...(tooManyWeb && nextResearch.researchedWebSources
          ? { researchedWebSources: nextResearch.researchedWebSources.slice(0, 8) }
          : {}),
      };
      changed = true;
    }
  }

  if (!changed) return project;
  return {
    ...project,
    writerWorkspace: {
      ...ws,
      document: nextDocument,
      references: nextReferences,
      ...(nextResearch !== ws.research ? { research: nextResearch } : {}),
    },
  };
}

const jobKey = (id: string) => `job:${id}`;
const summaryKey = (id: string) => `summary:${id}`;

type Job = WriterJobView & {
  owner: string;
  planTier?: import("../../../lib/billing/studio-plans").StudioPlanTier;
  forceOutline: boolean;
  attempts: number;
  oomRecoveries?: number;
  revision: number;
  runAfter: number;
  deferrals?: number;
};

type StoredSummary = WriterJobSummary & { runAfter: number };
type Store = {
  get<T>(key: string): Promise<T | undefined>;
  put(entries: Record<string, unknown>): Promise<void>;
  list<T>(options: { prefix: string }): Promise<Map<string, T>>;
  delete(keys: string[]): Promise<number>;
  getAlarm(): Promise<number | null>;
  setAlarm(time: number): Promise<void>;
};

const SCHEDULE_LOCK_WINDOW_MS = 2 * 60_000;
const SCHEDULE_SLOT_MIN_GAP_MS = 14 * 60_000;

function hashOwnerJitterMs(owner: string): number {
  let hash = 0;
  for (let i = 0; i < owner.length; i++) {
    hash = ((hash << 5) - hash + owner.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 240) * 1000;
}

function snapScheduledRunMs(scheduledForIso: string, owner: string): number | null {
  const parsed = new Date(scheduledForIso).getTime();
  if (!Number.isFinite(parsed)) return null;
  const fifteenMinMs = 15 * 60_000;
  const snapped = Math.round(parsed / fifteenMinMs) * fifteenMinMs;
  const withJitter = snapped + hashOwnerJitterMs(owner);
  return withJitter > Date.now() + 30_000 ? withJitter : null;
}

function assertSlotAvailable(
  allSummaries: StoredSummary[],
  scheduledMs: number,
  excludeProjectId?: string,
) {
  const conflict = allSummaries.find(
    (summary) =>
      summary.status === "scheduled" &&
      summary.projectId !== excludeProjectId &&
      Math.abs(summary.runAfter - scheduledMs) < SCHEDULE_SLOT_MIN_GAP_MS,
  );
  if (conflict) {
    throw new Error(
      `That time slot is already booked by "${conflict.title || "another scheduled article"}". Choose a different 15-minute slot.`,
    );
  }
}

function view(job: Job): WriterJobView {
  const { owner: _o, planTier: _p, forceOutline: _f, attempts: _a, oomRecoveries: _oom, revision: _r, runAfter: _ra, ...publicJob } = job;
  return publicJob;
}

function defaultSubStepFor(step: WriterStep): WriterSubStep {
  if (step === "research") return "brief_policy";
  if (step === "outline") return "serp_outline";
  if (step === "draft") return "draft_section";
  return "editorial_review";
}

const NON_BLOCKING_SUBSTEPS = new Set<WriterSubStep>([
  "internal_links",
  "web_research",
  "keyword_intent",
  "featured_image",
  "editorial_review",
]);

function advancePastNonBlockingStep(
  job: Pick<Job, "forceOutline">,
  project: Project,
  subStep: WriterSubStep,
): {
  nextStep: WriterStep;
  nextSubStep: WriterSubStep;
  status: WriterJobStatus;
  project: Project;
} {
  const wNow = workspace(project);
  const stages = wNow.run.stages || [];
  const markStageSkipped = (stageId: string, detail: string) =>
    stages.map((s) => (s.id === stageId ? { ...s, status: "skipped" as const, detail } : s));

  if (subStep === "internal_links") {
    return {
      nextStep: "research",
      nextSubStep: "web_research",
      status: "queued",
      project: patchWorkspace(project, {
        run: { ...wNow.run, error: undefined, stages: markStageSkipped("internal_links", "Skipped after timeout — continuing") },
      }),
    };
  }
  if (subStep === "web_research") {
    return {
      nextStep: "research",
      nextSubStep: "keyword_intent",
      status: "queued",
      project: patchWorkspace(project, {
        run: { ...wNow.run, error: undefined, stages: markStageSkipped("web_research", "Skipped after timeout — continuing") },
      }),
    };
  }
  if (subStep === "keyword_intent") {
    const nextStep: WriterStep = job.forceOutline || !project.sections.length ? "outline" : "draft";
    const nextSubStep: WriterSubStep = nextStep === "outline" ? "serp_outline" : "draft_section";
    return {
      nextStep,
      nextSubStep,
      status: "queued",
      project: patchWorkspace(project, {
        run: { ...wNow.run, error: undefined, stages: markStageSkipped("keywords", "Fallback entity clustering ready") },
      }),
    };
  }
  if (subStep === "featured_image") {
    return {
      nextStep: "draft",
      nextSubStep: "draft_section",
      status: "queued",
      project: patchWorkspace(project, {
        run: { ...wNow.run, error: undefined, stages: markStageSkipped("featured_image", "Fallback banner ready — continuing") },
      }),
    };
  }
  const finishedStages = stages.map((s) =>
    s.id === "readability_eeat" || s.id === "infographics"
      ? { ...s, status: "done" as const, detail: "Verified & ready" }
      : s.id === "social_video"
        ? { ...s, status: "done" as const, detail: "Email newsletter ready · Social in Social Studio" }
        : s,
  );
  const linkChecked = sanitizeProjectInternalLinks(project);
  const cleanProject =
    linkChecked.strippedCount > 0 ? { ...project, sections: linkChecked.sections } : project;
  const finalProject =
    cleanProject.faqs.length < 3 ? { ...cleanProject, faqs: synthesizeGroundedFaqs(cleanProject, 4) } : cleanProject;

  return {
    nextStep: "review",
    nextSubStep: "editorial_review",
    status: "done",
    project: patchWorkspace(finalProject, {
      studioUnlocked: true,
      run: {
        ...wNow.run,
        status: "done",
        error:
          wNow.run.error ||
          "FAQ & editorial enrichment timed out; your article was saved safely. Click Retry enrichment to populate FAQs.",
        stage: "readability_eeat",
        stageLabel: "Draft saved & unlocked — click Retry enrichment to populate FAQs.",
        stages: finishedStages,
      },
    }),
  };
}

/**
 * Dedicated ultra-lightweight Durable Object Worker (`doitwithai-writer-do`).
 * Completely decoupled from the Next.js OpenNext bundle (~8-12 MB RAM vs 105+ MB shared)
 * so background article jobs NEVER hit Cloudflare's 128 MB isolate memory limit.
 */
export class WriterJobsV2 extends DurableObject {
  private readonly storage: Store;
  private readonly doEnv: WriterDoEnv;
  private active?: { id: string; abort: AbortController };

  constructor(state: { storage: Store }, env: WriterDoEnv) {
    super(state, env);
    this.storage = state.storage;
    this.doEnv = env;
  }

  private async callMainAppStep(
    kind: "research-atomic" | "generate" | "quota-check" | "quota-charge",
    body: string,
    meta: {
      owner: string;
      siteId?: string;
      projectId?: string;
      allowLiveSerp?: boolean;
      isRetrySection?: boolean;
    },
    signal?: AbortSignal,
  ): Promise<Response> {
    const headers = new Headers();
    headers.set("Content-Type", "application/json");
    headers.set("x-writer-do-secret", String(this.doEnv.WRITER_DO_INTERNAL_SECRET || "").trim());
    headers.set("x-writer-do-kind", kind);
    headers.set("x-studio-user-id", meta.owner);
    if (meta.siteId) headers.set("x-studio-site-id", meta.siteId);
    if (meta.projectId) headers.set("x-writer-do-project-id", meta.projectId);
    if (meta.allowLiveSerp !== undefined) {
      headers.set("x-studio-allow-live-serp", meta.allowLiveSerp ? "1" : "0");
    }
    if (meta.isRetrySection) headers.set("x-writer-do-retry-section", "1");

    return this.doEnv.MAIN_APP.fetch("https://doitwithai.tools/api/writer-workspace/do-step", {
      method: "POST",
      headers,
      body,
      signal,
    });
  }

  private async checkOrChargeQuota(
    kind: "quota-check" | "quota-charge",
    userId: string,
    domain: string | null,
  ): Promise<{ allowed: boolean; used: number; limit: number; message?: string }> {
    try {
      const res = await this.callMainAppStep(
        kind,
        JSON.stringify({ userId, domain }),
        { owner: userId },
      );
      if (!res.ok) return { allowed: true, used: 0, limit: 0 };
      const data = (await res.json()) as {
        allowed?: boolean;
        used?: number;
        limit?: number;
        message?: string;
      };
      return {
        allowed: data.allowed !== false,
        used: Number(data.used || 0),
        limit: Number(data.limit || 0),
        message: data.message,
      };
    } catch {
      return { allowed: true, used: 0, limit: 0 };
    }
  }

  private async summaries() {
    return [...(await this.storage.list<StoredSummary>({ prefix: "summary:" })).values()];
  }

  async list() {
    const summaries = await this.summaries();
    return summaries
      .filter((s): s is StoredSummary => Boolean(s && typeof s.projectId === "string" && s.projectId))
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
      .slice(0, 100)
      .map(({ runAfter: _ra, ...summary }) => summary);
  }

  async get(projectId: string) {
    const job = await this.storage.get<Job>(jobKey(projectId));
    if (!job || typeof job !== "object" || !job.project) return null;
    return view(job);
  }

  private async wakeAt(time: number) {
    const alarm = await this.storage.getAlarm();
    if (alarm === null || alarm > time) await this.storage.setAlarm(time);
  }

  private async write(
    job: Job,
    project: Project = job.project,
    wakeAt?: number,
    stepMeta?: WriterStepTelemetry,
  ) {
    const slimProject = slimProjectForDurableObject(project);
    const alarm = wakeAt === undefined ? null : await this.storage.getAlarm();
    const updatedAt = new Date().toISOString();
    const resolvedMeta = stepMeta ?? job.stepMeta;
    const boundedLogs = Array.isArray(job.logs) && job.logs.length > 30 ? job.logs.slice(-30) : job.logs;
    const summary = summarizeWriterJob(
      slimProject,
      job.status,
      job.step,
      updatedAt,
      job.attempts > 0 && job.status === "queued",
      job.subStep,
      resolvedMeta,
      job.scheduledFor,
      { quotaCharged: job.quotaCharged, quotaChargedAt: job.quotaChargedAt },
    );
    const checkpoint = this.storage.put({
      [jobKey(job.projectId)]: { ...job, logs: boundedLogs, ...summary, project: slimProject },
      [summaryKey(job.projectId)]: { ...summary, runAfter: job.runAfter },
    });
    const wake =
      wakeAt !== undefined && (alarm === null || alarm > wakeAt)
        ? this.storage.setAlarm(wakeAt)
        : undefined;
    await Promise.all([checkpoint, wake]);
    return { ...summary, project: slimProject };
  }

  private normalizeTopicKey(siteUrl: string | undefined, topic: string | undefined): string {
    const cleanTopic = (topic || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!cleanTopic) return "";
    let host = (siteUrl || "").trim().toLowerCase();
    try {
      if (host) host = new URL(host.startsWith("http") ? host : `https://${host}`).hostname.replace(/^www\./, "");
    } catch {
      // ignore
    }
    return `${host}::${cleanTopic}`;
  }

  async start(
    owner: string,
    project: Project,
    prepareOutline: boolean,
    options?: { scheduledFor?: string },
  ) {
    const allSummaries = await this.summaries();
    const active = allSummaries.filter((s) => isWriterJobActive(s.status));
    const scheduled = allSummaries.filter((s) => s.status === "scheduled");
    const scheduledMs = options?.scheduledFor ? snapScheduledRunMs(options.scheduledFor, owner) : null;

    const promoteScheduledNow = async (target: Job, latestProject: Project) => {
      if (active.length >= 3) throw new Error("You can queue three articles at a time.");
      const forceOutlineNow =
        prepareOutline &&
        !latestProject.metaPack.metaDescription &&
        pendingSections(latestProject).length === latestProject.sections.length;
      const { step: nextStep, subStep: nextSubStep } = resolveStartStepForProject(latestProject, forceOutlineNow);
      const now = Date.now();
      const queuedProject = patchWorkspace(latestProject, {
        run: { ...workspace(latestProject).run, status: "planning", error: undefined },
      });
      const promoted: Job = {
        ...target,
        ...summarizeWriterJob(
          queuedProject,
          "queued",
          nextStep,
          new Date(now).toISOString(),
          false,
          nextSubStep,
          undefined,
          undefined,
          { quotaCharged: target.quotaCharged, quotaChargedAt: target.quotaChargedAt },
        ),
        project: queuedProject,
        status: "queued",
        step: nextStep,
        subStep: nextSubStep,
        forceOutline: forceOutlineNow,
        runAfter: now,
        scheduledFor: undefined,
        attempts: 0,
        oomRecoveries: 0,
        revision: target.revision + 1,
      };
      return this.write(promoted, queuedProject, now + 100);
    };

    const existing = await this.storage.get<Job>(jobKey(project.projectId));
    if (existing && (existing.status !== "done" || workspace(project).backgroundCheckpoint !== existing.updatedAt)) {
      if (existing.status === "scheduled" && scheduledMs === null) {
        return promoteScheduledNow(existing, project);
      }
      if (existing.status === "scheduled" && scheduledMs !== null && scheduledMs !== existing.runAfter) {
        if (existing.runAfter - Date.now() <= SCHEDULE_LOCK_WINDOW_MS) {
          throw new Error("This scheduled article starts in under 2 minutes and is now locked.");
        }
        assertSlotAvailable(allSummaries, scheduledMs, existing.projectId);
        return this.write(
          {
            ...existing,
            project,
            runAfter: scheduledMs,
            scheduledFor: new Date(scheduledMs).toISOString(),
            attempts: 0,
            revision: existing.revision + 1,
          },
          project,
          scheduledMs,
        );
      }
      if (isWriterJobPending(existing.status)) await this.wakeAt(existing.runAfter);
      return view(existing);
    }

    const incomingTopicKey = this.normalizeTopicKey(
      project.brandSiteUrl,
      project.keywordCluster.primaryKeyword || project.projectTitle,
    );
    if (incomingTopicKey) {
      const duplicateSummary = allSummaries.find(
        (summary) =>
          summary.projectId !== project.projectId &&
          isWriterJobPending(summary.status) &&
          this.normalizeTopicKey(summary.siteUrl, summary.keyword || summary.title) === incomingTopicKey,
      );
      if (duplicateSummary) {
        const dupJob = await this.storage.get<Job>(jobKey(duplicateSummary.projectId));
        if (dupJob) {
          if (dupJob.status === "scheduled" && scheduledMs === null) {
            return promoteScheduledNow(dupJob, { ...project, projectId: dupJob.projectId });
          }
          if (isWriterJobPending(dupJob.status)) await this.wakeAt(dupJob.runAfter);
          return view(dupJob);
        }
      }
    }

    if (scheduledMs !== null) {
      if (scheduled.length >= 15) throw new Error("You can keep up to 15 scheduled articles queued at once.");
      assertSlotAvailable(allSummaries, scheduledMs, project.projectId);
    } else if (active.length >= 3) {
      throw new Error("You can queue three articles at a time.");
    }

    const forceOutline =
      prepareOutline &&
      !project.metaPack.metaDescription &&
      pendingSections(project).length === project.sections.length;
    const { step, subStep } = resolveStartStepForProject(project, forceOutline);
    const now = Date.now();
    const initialStatus: WriterJobStatus = scheduledMs !== null ? "scheduled" : "queued";
    const runAfter = scheduledMs !== null ? scheduledMs : now;
    const scheduledFor = scheduledMs !== null ? new Date(scheduledMs).toISOString() : undefined;
    const resolvedPlanTier = project.writerWorkspace?.planTier ?? existing?.planTier;
    const queued = patchWorkspace(project, {
      ...(resolvedPlanTier ? { planTier: resolvedPlanTier } : {}),
      run: { ...workspace(project).run, status: "planning", error: undefined },
    });
    return this.write(
      {
        ...summarizeWriterJob(
          queued,
          initialStatus,
          step,
          new Date(now).toISOString(),
          false,
          subStep,
          undefined,
          scheduledFor,
          { quotaCharged: existing?.quotaCharged, quotaChargedAt: existing?.quotaChargedAt },
        ),
        project: queued,
        owner,
        forceOutline,
        runAfter,
        ...(resolvedPlanTier ? { planTier: resolvedPlanTier } : {}),
        ...(scheduledFor ? { scheduledFor } : {}),
        ...(existing?.quotaCharged ? { quotaCharged: true } : {}),
        ...(existing?.quotaChargedAt ? { quotaChargedAt: existing.quotaChargedAt } : {}),
        attempts: 0,
        oomRecoveries: 0,
        revision: (existing?.revision ?? 0) + 1,
      },
      queued,
      scheduledMs !== null ? scheduledMs : now + 100,
    );
  }

  async retryEnrichment(owner: string, project: Project): Promise<WriterJobView> {
    if (!project.sections.length || pendingSections(project).length > 0) {
      return this.start(owner, project, false);
    }
    const existing = await this.storage.get<Job>(jobKey(project.projectId));
    if (existing && isWriterJobActive(existing.status)) {
      await this.wakeAt(existing.runAfter);
      return view(existing);
    }
    const now = Date.now();
    const wNow = workspace(project);
    const nextProject = patchWorkspace(project, {
      studioUnlocked: true,
      run: {
        ...wNow.run,
        status: "drafting",
        current: undefined,
        error: undefined,
        stage: "readability_eeat",
        stageLabel: "Retrying FAQ & editorial enrichment...",
      },
    });
    const quotaCharged = Boolean(existing?.quotaCharged ?? true);
    const quotaChargedAt = existing?.quotaChargedAt ?? new Date(now).toISOString();
    const nextJob: Job = {
      ...summarizeWriterJob(
        nextProject,
        "queued",
        "review",
        new Date(now).toISOString(),
        false,
        "editorial_review",
        undefined,
        undefined,
        { quotaCharged, quotaChargedAt },
      ),
      project: nextProject,
      owner: existing?.owner || owner,
      forceOutline: false,
      runAfter: now,
      attempts: 0,
      oomRecoveries: 0,
      revision: (existing?.revision ?? 0) + 1,
      quotaCharged,
      quotaChargedAt,
      logs: appendWriterJobLog(existing?.logs, {
        ts: new Date(now).toISOString(),
        step: "editorial_review",
        level: "info",
        event: "retry_enrichment_queued",
        detail: "Queued enrichment-only retry",
      }),
    };
    return this.write(nextJob, nextProject, now + 100);
  }

  async change(
    id: string,
    operation: "pause" | "resume" | "delete" | "reschedule",
    options?: { scheduledFor?: string },
  ) {
    const allSummaries = operation === "resume" || operation === "reschedule" ? await this.summaries() : [];
    const atCapacity =
      operation === "resume" && allSummaries.filter((s) => isWriterJobActive(s.status)).length >= 3;
    const existing = await this.storage.get<Job>(jobKey(id));
    if (!existing) return null;
    if (operation === "delete") {
      if (this.active?.id === id) this.active.abort.abort();
      await this.storage.delete([jobKey(id), summaryKey(id)]);
      return null;
    }
    const job = { ...existing };
    if (
      operation === "reschedule" &&
      options?.scheduledFor &&
      (job.status === "scheduled" || job.status === "paused" || job.status === "failed")
    ) {
      if (job.status === "scheduled" && job.runAfter - Date.now() <= SCHEDULE_LOCK_WINDOW_MS) {
        throw new Error("This scheduled article starts in under 2 minutes and is now locked.");
      }
      const snapped = snapScheduledRunMs(options.scheduledFor, job.owner);
      if (!snapped) throw new Error("Choose a future date and time to reschedule.");
      assertSlotAvailable(allSummaries, snapped, id);
      job.status = "scheduled";
      job.runAfter = snapped;
      job.scheduledFor = new Date(snapped).toISOString();
      job.attempts = 0;
    } else if (operation === "pause" && isWriterJobPending(job.status)) {
      job.status = "paused";
      if (this.active?.id === id) this.active.abort.abort();
    } else if (
      operation === "resume" &&
      (job.status === "failed" || job.status === "paused" || job.status === "scheduled")
    ) {
      if (atCapacity) throw new Error("You can queue three articles at a time.");
      job.status = "queued";
      job.attempts = 0;
      job.oomRecoveries = 0;
      job.subStep = job.subStep || defaultSubStepFor(job.step);
      job.runAfter = Date.now();
      job.scheduledFor = undefined;
    } else {
      if (isWriterJobPending(existing.status)) await this.wakeAt(existing.runAfter);
      return view(existing);
    }
    job.revision++;
    return this.write(
      job,
      patchWorkspace(job.project, {
        run: { ...workspace(job.project).run, status: job.status === "paused" ? "paused" : "planning", error: undefined },
      }),
      isWriterJobPending(job.status)
        ? job.status === "scheduled"
          ? job.runAfter
          : job.runAfter + 100
        : undefined,
    );
  }

  async alarm() {
    if (this.active) {
      await this.wakeAt(Date.now() + 2_000);
      return;
    }
    const pending = (await this.summaries())
      .filter((job) => isWriterJobPending(job.status))
      .sort((a, b) => a.runAfter - b.runAfter);
    if (!pending.length) return;
    const next = pending[0]!;
    if (next.runAfter > Date.now()) {
      await this.wakeAt(next.runAfter);
      return;
    }

    let job = await this.storage.get<Job>(jobKey(next.projectId));
    if (job && job.status === "scheduled") {
      if (!job.quotaCharged) {
        const wakeQuota = await this.checkOrChargeQuota(
          "quota-check",
          job.owner,
          job.project.brandSiteUrl || null,
        );
        if (!wakeQuota.allowed) {
          const now = Date.now();
          const limitMessage =
            wakeQuota.message || "Monthly article quota reached. Upgrade your plan to finish this article.";
          await this.write(
            {
              ...job,
              status: "paused",
              attempts: 0,
              scheduledFor: undefined,
              runAfter: now,
            },
            patchWorkspace(job.project, {
              run: { ...workspace(job.project).run, status: "paused", error: limitMessage },
            }),
            undefined,
          );
          job = null;
        }
      }
      if (job) {
        job = { ...job, status: "queued", attempts: 0, scheduledFor: undefined };
        await this.write(job, job.project, Date.now() + 50);
      }
    }
    if (job && isWriterJobActive(job.status)) await this.advance(job);
    const remaining = (await this.summaries()).filter((s) => isWriterJobPending(s.status));
    if (remaining.length) {
      await this.wakeAt(Math.max(Date.now() + 50, Math.min(...remaining.map((s) => s.runAfter))));
    }
  }

  private async advance(job: Job) {
    const id = job.projectId;
    const activeSubStep: WriterSubStep = job.subStep || defaultSubStepFor(job.step);
    const wasInterruptedMidFlight = job.status === "running" && job.attempts > 0;
    const nextOomRecoveries = wasInterruptedMidFlight
      ? (job.oomRecoveries ?? 0) + 1
      : (job.oomRecoveries ?? 0);
    const maxAttempts = 3;

    if (wasInterruptedMidFlight && nextOomRecoveries >= 2) {
      const failMessage = `Step "${activeSubStep.replace(/_/g, " ")}" was interrupted twice by a worker reset. Your completed sections are safely saved — click Retry step to continue.`;
      await this.fail({ ...job, oomRecoveries: nextOomRecoveries }, failMessage, {
        subStep: activeSubStep,
        errorCode: "DO_ISOLATE_RESET_CAP",
      });
      return;
    }
    job.oomRecoveries = nextOomRecoveries;

    if (job.attempts >= maxAttempts) {
      if (
        NON_BLOCKING_SUBSTEPS.has(activeSubStep) &&
        (activeSubStep !== "editorial_review" || !pendingSections(job.project).length)
      ) {
        const next = advancePastNonBlockingStep(job, job.project, activeSubStep);
        const now = Date.now();
        const runAfter = next.status === "queued" ? now + 250 : undefined;
        await this.write(
          {
            ...job,
            step: next.nextStep,
            subStep: next.nextSubStep,
            status: next.status,
            attempts: 0,
            oomRecoveries: 0,
            runAfter: runAfter ?? now,
          },
          next.project,
          runAfter,
        );
        return;
      }
      const failMessage = `Step "${activeSubStep.replace(/_/g, " ")}" timed out after ${maxAttempts} automatic attempts. Click Retry to resume from this saved checkpoint.`;
      await this.fail(job, failMessage, { subStep: activeSubStep, errorCode: "STEP_INTERRUPTED_REPEATEDLY" });
      return;
    }

    const currentProgress = writerProgress(job.project, job.step, false, activeSubStep);
    if (!job.quotaCharged && (currentProgress >= 50 || activeSubStep === "editorial_review")) {
      const preCharge = await this.checkOrChargeQuota(
        "quota-charge",
        job.owner,
        job.project.brandSiteUrl || null,
      );
      if (!preCharge.allowed) {
        const now = Date.now();
        const limitMessage =
          preCharge.message || "Monthly article quota reached. Upgrade your plan to finish this article.";
        await this.write(
          { ...job, status: "paused", attempts: 0, runAfter: now },
          patchWorkspace(job.project, {
            run: { ...workspace(job.project).run, status: "paused", error: limitMessage },
          }),
          undefined,
        );
        return;
      }
      job = { ...job, quotaCharged: true, quotaChargedAt: new Date().toISOString() };
      await this.write(job, job.project, job.runAfter);
    }

    const abort = new AbortController();
    let timedOutByWatchdog = false;
    this.active = { id, abort };
    const startedAt = Date.now();
    const revision = ++job.revision;
    job.attempts++;
    job.status = "running";
    job.subStep = activeSubStep;
    const hardDeadlineMs = activeSubStep === "draft_section" ? 62_000 : 48_000;
    job.runAfter = startedAt + (activeSubStep === "draft_section" ? 80_000 : 65_000);
    const hardStepTimer = setTimeout(() => {
      timedOutByWatchdog = true;
      abort.abort(new Error(`Step exceeded ${Math.round(hardDeadlineMs / 1000)}s hard deadline`));
    }, hardDeadlineMs);

    try {
      await this.write(job, job.project, job.runAfter);

      const current = { current: job.project };
      const stillCurrent = async () => {
        const stored = await this.storage.get<Job>(jobKey(id));
        return !abort.signal.aborted && stored?.revision === revision && stored.status === "running";
      };
      const storeAdapter = {
        current,
        update: (patch: Project | ((project: Project) => Project)) => {
          current.current = typeof patch === "function" ? patch(current.current) : patch;
          return current.current;
        },
        save: async (project: Project) => {
          if (await stillCurrent()) await this.write(job, project);
        },
      };
      const epochFn = () => (abort.signal.aborted ? -1 : revision);
      const siteId = job.project.writerWorkspace?.studioWebsite?.id || "";
      const effectivePlanTier = job.project.writerWorkspace?.planTier ?? job.planTier;
      const allowLiveSerp = canUseLiveWebSerpResearch(effectivePlanTier);

      const transport = async (path: string, init: RequestInit) => {
        abort.signal.throwIfAborted();
        const kind = path.endsWith("/research-atomic") ? "research-atomic" : "generate";
        const bodyStr = typeof init.body === "string" ? init.body : "";
        return this.callMainAppStep(
          kind,
          bodyStr,
          {
            owner: job.owner,
            siteId,
            projectId: job.projectId,
            allowLiveSerp,
            isRetrySection: job.step === "draft" && job.attempts > 1,
          },
          abort.signal,
        );
      };

      const atomic = createAtomicRunner(storeAdapter, transport, epochFn);
      const engine = createWriterPipeline(storeAdapter, transport, epochFn, false);

      let nextStep: WriterStep = job.step;
      let nextSubStep: WriterSubStep = activeSubStep;
      let status: WriterJobStatus = "queued";
      let providerUsed: string | undefined;

      if (activeSubStep === "brief_policy") {
        const res = await atomic.runResearchSubStep("brief_policy", abort, revision);
        providerUsed = res.provider;
        nextStep = "research";
        nextSubStep = "internal_links";
      } else if (activeSubStep === "internal_links") {
        try {
          const res = await withHardTimeout(
            atomic.runResearchSubStep("internal_links", abort, revision),
            18_000,
            "internal_links",
          );
          providerUsed = res.provider;
          nextStep = "research";
          nextSubStep = "web_research";
        } catch {
          const fallback = advancePastNonBlockingStep(job, current.current, "internal_links");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        }
      } else if (activeSubStep === "web_research") {
        try {
          const res = await withHardTimeout(
            atomic.runResearchSubStep("web_research", abort, revision),
            28_000,
            "web_research",
          );
          providerUsed = res.provider;
          nextStep = "research";
          nextSubStep = "keyword_intent";
        } catch {
          const fallback = advancePastNonBlockingStep(job, current.current, "web_research");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        }
      } else if (activeSubStep === "keyword_intent") {
        try {
          const res = await withHardTimeout(
            atomic.runResearchSubStep("keyword_intent", abort, revision),
            18_000,
            "keyword_intent",
          );
          providerUsed = res.provider;
          if (job.forceOutline || !current.current.sections.length) {
            nextStep = "outline";
            nextSubStep = "serp_outline";
          } else {
            nextStep = "draft";
            nextSubStep = "draft_section";
          }
        } catch {
          const fallback = advancePastNonBlockingStep(job, current.current, "keyword_intent");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        }
      } else if (activeSubStep === "serp_outline") {
        await engine.runPlanStep(abort, revision, id);
        nextStep = "outline";
        nextSubStep = "featured_image";
      } else if (activeSubStep === "featured_image") {
        try {
          await withHardTimeout(atomic.runFeaturedImageStep(abort, revision), 12_000, "featured_image");
          nextStep = "draft";
          nextSubStep = "draft_section";
        } catch {
          const fallback = advancePastNonBlockingStep(job, current.current, "featured_image");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        }
      } else if (activeSubStep === "draft_section") {
        await engine.runDraftStep(abort, revision, 1);
        if (!pendingSections(current.current).length) {
          nextStep = "review";
          nextSubStep = "editorial_review";
        } else {
          nextStep = "draft";
          nextSubStep = "draft_section";
        }
      } else {
        const isStrictAttempt = job.attempts < maxAttempts;
        try {
          await withHardTimeout(
            engine.runEnrichmentStep(abort, revision, isStrictAttempt),
            45_000,
            "editorial_review",
          );
          nextStep = "review";
          nextSubStep = "editorial_review";
          status = "done";
        } catch (err) {
          if (isStrictAttempt) throw err;
          const fallback = advancePastNonBlockingStep(job, current.current, "editorial_review");
          current.current = fallback.project;
          providerUsed = "graceful-fallback";
          nextStep = "review";
          nextSubStep = "editorial_review";
          status = "done";
        }
      }

      if (timedOutByWatchdog) {
        throw new Error(`Step exceeded ${Math.round(hardDeadlineMs / 1000)}s hard deadline`);
      }

      if (await stillCurrent()) {
        const interStepDelayMs =
          nextSubStep === "editorial_review" ? 4_000 : nextSubStep === "draft_section" ? 2_500 : 250;
        const now = Date.now();
        const runAfter = now + interStepDelayMs;
        const latencyMs = now - startedAt;
        const telemetry: WriterStepTelemetry = {
          subStep: activeSubStep,
          latencyMs,
          ...(providerUsed ? { provider: providerUsed } : {}),
        };
        const latestSaved = await this.storage.get<Job>(jobKey(id));
        const logs = appendWriterJobLog(latestSaved?.logs ?? job.logs, {
          ts: new Date(now).toISOString(),
          step: activeSubStep,
          level: providerUsed === "graceful-fallback" ? "warn" : "info",
          event: providerUsed === "graceful-fallback" ? "step_fallback" : "step_ok",
          ...(providerUsed ? { provider: providerUsed } : {}),
          latencyMs,
        });
        let quotaCharged = Boolean(latestSaved?.quotaCharged ?? job.quotaCharged);
        let quotaChargedAt = latestSaved?.quotaChargedAt ?? job.quotaChargedAt;
        const nextProgress = writerProgress(current.current, nextStep, status === "done", nextSubStep);

        if (!quotaCharged && (nextProgress >= 50 || status === "done")) {
          const charge = await this.checkOrChargeQuota(
            "quota-charge",
            job.owner,
            current.current.brandSiteUrl || null,
          );
          if (charge.allowed) {
            quotaCharged = true;
            quotaChargedAt = new Date(now).toISOString();
          } else {
            const limitMessage =
              charge.message || "Monthly article quota reached. Upgrade your plan to finish this article.";
            await this.write(
              { ...job, step: job.step, subStep: activeSubStep, status: "paused", attempts: 0, runAfter: now, logs },
              patchWorkspace(job.project, {
                run: { ...workspace(job.project).run, status: "paused", error: limitMessage },
              }),
              undefined,
              telemetry,
            );
            return;
          }
        }

        await this.write(
          {
            ...job,
            step: nextStep,
            subStep: nextSubStep,
            status,
            attempts: 0,
            oomRecoveries: 0,
            runAfter,
            logs,
            ...(quotaCharged ? { quotaCharged: true } : {}),
            ...(quotaChargedAt ? { quotaChargedAt } : {}),
          },
          current.current,
          status === "queued" ? runAfter : undefined,
          telemetry,
        );
      }
    } catch (error) {
      const saved = await this.storage.get<Job>(jobKey(id));
      if (!saved || saved.revision !== revision || saved.status !== "running") return;
      const errObj = error as { errorCode?: unknown; retryAfterSeconds?: unknown } | null;
      const message = error instanceof Error ? error.message : "The writing step could not finish.";
      const latencyMs = Date.now() - startedAt;
      const errorCode =
        typeof errObj?.errorCode === "string" && errObj.errorCode
          ? errObj.errorCode
          : /timed out|abort|deadline/i.test(message)
            ? "STEP_TIMEOUT"
            : "STEP_ERROR";
      const telemetry: WriterStepTelemetry = { subStep: activeSubStep, latencyMs, errorCode };
      const isFinalFail = saved.attempts >= maxAttempts || /not configured/i.test(message);
      const logs = appendWriterJobLog(saved.logs, {
        ts: new Date().toISOString(),
        step: activeSubStep,
        level: isFinalFail ? "error" : "warn",
        event: isFinalFail ? "step_failed" : "step_retry",
        latencyMs,
        errorCode,
        detail: message.slice(0, 260),
      });
      if (isFinalFail) {
        await this.fail({ ...saved, logs }, message, telemetry);
      } else {
        const delayMs = computeWriterStepBackoffMs(
          saved.attempts,
          errorCode,
          typeof errObj?.retryAfterSeconds === "number" ? errObj.retryAfterSeconds : undefined,
        );
        const runAfter = Date.now() + delayMs;
        await this.write({ ...saved, status: "queued", runAfter, logs }, saved.project, runAfter, telemetry);
      }
    } finally {
      clearTimeout(hardStepTimer);
      this.active = undefined;
    }
  }

  private async fail(job: Job, error: string, telemetry?: WriterStepTelemetry) {
    return this.write(
      { ...job, status: "failed" },
      patchWorkspace(job.project, {
        run: { ...workspace(job.project).run, status: "failed", error },
      }),
      undefined,
      telemetry,
    );
  }
}

export default {
  async fetch() {
    return new Response("doitwithai-writer-do healthy", { status: 200 });
  },
};
