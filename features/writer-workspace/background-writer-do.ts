// @ts-ignore Cloudflare provides this module at runtime.
import { DurableObject } from "cloudflare:workers";
import { isWriterJobActive, summarizeWriterJob, type WriterJobStatus, type WriterJobSummary, type WriterJobView, type WriterStep } from "./background-writer";
import { pendingSections } from "./jobs";
import { patchWorkspace, workspace } from "./model";
import type { Project } from "./types";

let handlersPromise:
  | Promise<{
      generate: (request: Request) => Promise<Response>;
      research: (request: Request) => Promise<Response>;
      createWriterPipeline: typeof import("./writer-pipeline").createWriterPipeline;
    }>
  | null = null;

function loadWriterHandlers() {
  if (!handlersPromise) {
    handlersPromise = Promise.all([
      import("./generation.server"),
      import("./research.server"),
      import("@/lib/studio/studio-llm-gateway.server"),
      import("./writer-pipeline"),
    ]).then(([genMod, resMod, gwMod, pipeMod]) => {
      const deps = {
        generate: gwMod.getStudioGeminiClient,
        configured: gwMod.isStudioAiConfigured,
        limit: gwMod.checkStudioRateLimit,
      };
      return {
        generate: genMod.createGenerationHandler({
          ...deps,
          search: gwMod.executeStudioGroundedSearch,
        }),
        research: resMod.createResearchHandler({
          ...deps,
          groundedSearch: gwMod.executeStudioGroundedSearch,
        }),
        createWriterPipeline: pipeMod.createWriterPipeline,
      };
    }).catch((error) => {
      handlersPromise = null;
      throw error;
    });
  }
  return handlersPromise;
}

const jobKey = (id: string) => `job:${id}`;
const summaryKey = (id: string) => `summary:${id}`;

type Job = WriterJobView & {
  owner: string;
  forceOutline: boolean;
  attempts: number;
  revision: number;
  runAfter: number;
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

export interface WriterJobService {
  list(): Promise<WriterJobSummary[]>;
  get(projectId: string): Promise<WriterJobView | null>;
  start(owner: string, project: Project, prepareOutline: boolean): Promise<WriterJobView>;
  change(id: string, operation: "pause" | "resume" | "delete"): Promise<WriterJobView | null>;
}

function view(job: Job): WriterJobView {
  const { owner, forceOutline, attempts, revision, runAfter, ...publicJob } = job;
  return publicJob;
}

export class WriterJobs extends DurableObject implements WriterJobService {
  private readonly storage: Store;
  private active?: { id: string; abort: AbortController };

  constructor(state: { storage: Store }, env: unknown) {
    super(state, env);
    this.storage = state.storage;
  }

  private async summaries() {
    return [...(await this.storage.list<StoredSummary>({ prefix: "summary:" })).values()];
  }

  async list() {
    const summaries = await this.summaries();
    return summaries
      .filter(
        (summary): summary is StoredSummary =>
          Boolean(
            summary &&
              typeof summary === "object" &&
              typeof summary.projectId === "string" &&
              summary.projectId.length > 0,
          ),
      )
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
      .slice(0, 100)
      .map(({ runAfter, ...summary }) => summary);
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

  private async write(job: Job, project: Project = job.project, wakeAt?: number) {
    // Read before writing so storage can commit the checkpoint and wakeup together.
    const alarm = wakeAt === undefined ? null : await this.storage.getAlarm();
    const updatedAt = new Date().toISOString();
    const summary = summarizeWriterJob(project, job.status, job.step, updatedAt, job.attempts > 0 && job.status === "queued");
    const checkpoint = this.storage.put({
      [jobKey(job.projectId)]: { ...job, ...summary, project },
      [summaryKey(job.projectId)]: { ...summary, runAfter: job.runAfter },
    });
    const wake = wakeAt !== undefined && (alarm === null || alarm > wakeAt)
      ? this.storage.setAlarm(wakeAt)
      : undefined;
    await Promise.all([checkpoint, wake]);
    return { ...summary, project };
  }

  async start(owner: string, project: Project, prepareOutline: boolean) {
    const active = (await this.summaries()).filter((summary) => isWriterJobActive(summary.status));
    const existing = await this.storage.get<Job>(jobKey(project.projectId));
    if (existing && (existing.status !== "done" ||
        workspace(project).backgroundCheckpoint !== existing.updatedAt)) {
      if (isWriterJobActive(existing.status)) await this.wakeAt(existing.runAfter);
      return view(existing);
    }
    if (active.length >= 3) throw new Error("You can queue three articles at a time.");

    const forceOutline = prepareOutline && !project.metaPack.metaDescription &&
      pendingSections(project).length === project.sections.length;
    const step = forceOutline || !workspace(project).research ? "research" : project.sections.length ? "draft" : "outline";
    const now = Date.now();
    const queued = patchWorkspace(project, { run: { ...workspace(project).run, status: "planning", error: undefined } });
    return this.write({
      ...summarizeWriterJob(queued, "queued", step, new Date(now).toISOString()),
      project: queued, owner, forceOutline, runAfter: now,
      attempts: 0, revision: (existing?.revision ?? 0) + 1,
    }, queued, now + 100);
  }

  async change(id: string, operation: "pause" | "resume" | "delete") {
    const atCapacity = operation === "resume" &&
      (await this.summaries()).filter((summary) => isWriterJobActive(summary.status)).length >= 3;
    const existing = await this.storage.get<Job>(jobKey(id));
    if (!existing) return null;
    if (operation === "delete") {
      if (this.active?.id === id) this.active.abort.abort();
      await this.storage.delete([jobKey(id), summaryKey(id)]);
      return null;
    }
    const job = { ...existing };
    if (operation === "pause" && isWriterJobActive(job.status)) {
      job.status = "paused";
      if (this.active?.id === id) this.active.abort.abort();
    } else if (operation === "resume" && (job.status === "failed" || job.status === "paused")) {
      if (atCapacity) throw new Error("You can queue three articles at a time.");
      job.status = "queued";
      job.attempts = 0;
      job.runAfter = Date.now();
    } else {
      if (isWriterJobActive(existing.status)) await this.wakeAt(existing.runAfter);
      return view(existing);
    }
    job.revision++;
    return this.write(job, patchWorkspace(job.project, {
      run: { ...workspace(job.project).run, status: job.status === "paused" ? "paused" : "planning", error: undefined },
    }), job.status === "queued" ? job.runAfter + 100 : undefined);
  }

  async alarm() {
    if (this.active) {
      await this.wakeAt(Date.now() + 2_000);
      return;
    }
    const active = (await this.summaries()).filter((job) => isWriterJobActive(job.status))
      .sort((a, b) => a.runAfter - b.runAfter);
    if (!active.length) return;
    const next = active[0];
    if (next.runAfter > Date.now()) {
      await this.wakeAt(next.runAfter);
      return;
    }

    const job = await this.storage.get<Job>(jobKey(next.projectId));
    if (job && isWriterJobActive(job.status)) await this.advance(job);
    const remaining = (await this.summaries()).filter((summary) => isWriterJobActive(summary.status));
    if (remaining.length) await this.wakeAt(Math.max(Date.now() + 50, Math.min(...remaining.map((summary) => summary.runAfter))));
  }

  private async advance(job: Job) {
    const id = job.projectId;
    if (job.attempts >= 3) {
      await this.fail(job, "This step was interrupted repeatedly. Retry to continue from the saved checkpoint.");
      return;
    }
    const abort = new AbortController();
    this.active = { id, abort };
    const revision = ++job.revision;
    job.attempts++;
    job.status = "running";
    job.runAfter = Date.now() + 95_000;
    try {
      // A future alarm recovers the running checkpoint if the process is evicted.
      await this.write(job, job.project, job.runAfter);

      const current = { current: job.project };
      const stillCurrent = async () => {
        const stored = await this.storage.get<Job>(jobKey(id));
        return !abort.signal.aborted && stored?.revision === revision && stored.status === "running";
      };
      const { generate, research, createWriterPipeline } = await loadWriterHandlers();
      const engine = createWriterPipeline({
        current,
        update: (patch) => {
          current.current = typeof patch === "function" ? patch(current.current) : patch;
          return current.current;
        },
        save: async (project) => {
          if (await stillCurrent()) await this.write(job, project);
        },
      }, async (path, init) => {
        abort.signal.throwIfAborted();
        const headers = new Headers(init.headers);
        headers.set("x-real-ip", `writer-job:${job.owner}`);
        let body = init.body;
        if (job.step === "draft" && job.attempts > 1 && typeof body === "string") {
          body = JSON.stringify({ ...JSON.parse(body), sectionRetry: true });
        }
        // Job ownership is checked at enqueue time; no browser token is needed by later steps.
        const request = new Request(`https://writer.internal${path}`, { ...init, body, headers });
        if (await stillCurrent()) await this.write(job, current.current);
        return path.endsWith("/research") ? research(request) : generate(request);
      }, () => abort.signal.aborted ? -1 : revision, false);

      let step: WriterStep = job.step;
      let status: WriterJobStatus = "queued";
      if (step === "research") {
        await engine.runResearchStep(abort, revision, true);
        step = job.forceOutline || !current.current.sections.length ? "outline" : "draft";
      } else if (step === "outline") {
        await engine.runPlanStep(abort, revision, id);
        step = "draft";
      } else if (step === "draft") {
        await engine.runDraftStep(abort, revision, 1);
        if (!pendingSections(current.current).length) step = "review";
      } else {
        await engine.runEnrichmentStep(abort, revision, true);
        status = "done";
      }
      if (await stillCurrent()) {
        const runAfter = Date.now();
        await this.write({ ...job, step, status, attempts: 0, runAfter }, current.current,
          status === "queued" ? runAfter + 50 : undefined);
      }
    } catch (error) {
      const saved = await this.storage.get<Job>(jobKey(id));
      if (!saved || saved.revision !== revision || saved.status !== "running" || abort.signal.aborted) return;
      const message = error instanceof Error ? error.message : "The writing step could not finish.";
      if (saved.attempts >= 3 || /not configured/i.test(message)) {
        await this.fail(saved, message);
      } else {
        const runAfter = Date.now() + 3_000 * saved.attempts;
        await this.write({ ...saved, status: "queued", runAfter }, saved.project, runAfter);
      }
    } finally {
      this.active = undefined;
    }
  }

  private async fail(job: Job, error: string) {
    return this.write({ ...job, status: "failed" }, patchWorkspace(job.project, {
      run: { ...workspace(job.project).run, status: "failed", error },
    }));
  }
}
