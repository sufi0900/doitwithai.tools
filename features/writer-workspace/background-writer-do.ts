import { runWithTelemetryScope } from "@/lib/studio/telemetry.server";
// @ts-ignore Cloudflare provides this module at runtime.
import { DurableObject } from "cloudflare:workers";
import type { StudioAnalyticsEngineBinding, StudioKvBinding } from "@/lib/studio/cloudflare-bindings.server";
import {
  EVERGREEN_LOWEST_GEMINI_ALIAS,
  markModelCooldown,
  withHardTimeout,
  wrapResilientGatewayClient,
} from "@/lib/studio/writer-kv-resilience.server";
import {
  chargeArticleQuotaInDurableObject,
  checkArticleQuotaInDurableObject,
} from "@/lib/billing/studio-quota-do.server";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";
import {
  querySiteInventoryRagLite,
  siteHasReadyKnowledgeVaultAssetsLite,
} from "@/lib/studio/do-rag-lite.server";
import {
  appendWriterJobLog,
  computeWriterStepBackoffMs,
  isWriterJobActive,
  isWriterJobPending,
  resolveStartStepForProject,
  summarizeWriterJob,
  writerProgress,
  type WriterJobLogEntry,
  type WriterJobStatus,
  type WriterJobSummary,
  type WriterJobView,
  type WriterStep,
  type WriterStepTelemetry,
  type WriterSubStep,
} from "./background-writer";
import { sanitizeProjectInternalLinks } from "./internal-link-rules";
import { enhanceSectionLinkingPayload } from "./internal-linking-engine";
import { pendingSections } from "./jobs";
import { patchWorkspace, synthesizeGroundedFaqs, workspace } from "./model";
import type { Project } from "./types";

type AtomicRuntime = {
  atomicResearch: (request: Request) => Promise<Response>;
  createAtomicRunner: typeof import("./writer-atomic-runner").createAtomicRunner;
};

type GenerationRuntime = {
  generate: (request: Request) => Promise<Response>;
  createWriterPipeline: typeof import("./writer-pipeline").createWriterPipeline;
};

let atomicRuntimePromise: Promise<AtomicRuntime> | null = null;
let generationRuntimePromise: Promise<GenerationRuntime> | null = null;

function loadAtomicResearchRuntime(kv?: StudioKvBinding | null) {
  if (!atomicRuntimePromise) {
    atomicRuntimePromise = Promise.all([
      import("./research-atomic.server"),
      import("@/lib/studio/studio-llm-gateway.server"),
      import("./writer-atomic-runner"),
    ])
      .then(([atomicResMod, gwMod, atomicRunMod]) => {
        const resilientGenerate = wrapResilientGatewayClient(
          gwMod.getStudioGeminiClient,
          kv ?? null,
          28_000,
          22_000,
        );
        return {
          atomicResearch: atomicResMod.createAtomicResearchHandler({
            generate: resilientGenerate,
            configured: gwMod.isStudioAiConfigured,
            limit: gwMod.checkStudioRateLimit,
            kv: kv ?? null,
            groundedSearch: gwMod.executeStudioGroundedSearch,
          }),
          createAtomicRunner: atomicRunMod.createAtomicRunner,
        };
      })
      .catch((error) => {
        atomicRuntimePromise = null;
        throw error;
      });
  }
  return atomicRuntimePromise;
}

function loadGenerationRuntime(kv?: StudioKvBinding | null) {
  if (!generationRuntimePromise) {
    generationRuntimePromise = Promise.all([
      import("./generation.server"),
      import("@/lib/studio/studio-llm-gateway.server"),
      import("./writer-pipeline"),
    ])
      .then(([genMod, gwMod, pipeMod]) => {
        const resilientGenerate = wrapResilientGatewayClient(
          gwMod.getStudioGeminiClient,
          kv ?? null,
          58_000,
          44_000,
        );
        return {
          generate: genMod.createGenerationHandler({
            generate: resilientGenerate,
            configured: gwMod.isStudioAiConfigured,
            limit: gwMod.checkStudioRateLimit,
            search: gwMod.executeStudioGroundedSearch,
          }),
          createWriterPipeline: pipeMod.createWriterPipeline,
        };
      })
      .catch((error) => {
        generationRuntimePromise = null;
        throw error;
      });
  }
  return generationRuntimePromise;
}

/**
 * Compacts oversized `/generate` payloads, optionally merges sub-20ms per-section
 * Postgres GIN RAG internal link candidates (for sites up to 10,000+ pages), and applies
 * the Universal Internal Linking Engine (page-type diversity, homepage mid-body guard,
 * raw-H1 tagline stripping, and natural anchor anti-repetition contract).
 */
function compactGeneratePayload(
  rawBody: string,
  isRetrySection: boolean,
  ragInternalLinks?: Array<{ url: string; title: string; snippet?: string }>,
  sectionVault?: {
    promptBlock?: string;
    placementImages?: Array<{
      tag?: string;
      title: string;
      url: string;
      altText: string;
      caption?: string;
    }>;
  },
): string {
  try {
    const payload = JSON.parse(rawBody) as Record<string, unknown>;
    if (isRetrySection) payload.sectionRetry = true;

    if (Array.isArray(payload.sources)) {
      payload.sources = payload.sources.slice(0, 3).map((src: any) => ({
        ...src,
        text: typeof src?.text === "string" ? src.text.slice(0, 1400) : "",
      }));
    }
    if (typeof payload.researchSummary === "string" && payload.researchSummary.length > 2200) {
      payload.researchSummary = payload.researchSummary.slice(0, 2200);
    }
    if (Array.isArray(payload.declaredCompetitorDomains)) {
      payload.declaredCompetitorDomains = payload.declaredCompetitorDomains
        .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
        .slice(0, 10);
    }
    if (payload.operation === "section") {
      if (ragInternalLinks?.length) {
        const existingLinks = Array.isArray(payload.verifiedLinks)
          ? (payload.verifiedLinks as Array<{
              url: string;
              title: string;
              kind: "internal" | "external";
              snippet?: string;
              capabilities?: string;
              nonCapabilities?: string;
            }>)
          : [];
        const seen = new Set(
          existingLinks.map((l) => l.url.trim().replace(/\/+$/, "").toLowerCase()),
        );
        const merged = [...existingLinks];
        for (const rag of ragInternalLinks) {
          const cleanUrl = (rag.url || "").trim();
          if (!/^https?:\/\//i.test(cleanUrl)) continue;
          const norm = cleanUrl.replace(/\/+$/, "").toLowerCase();
          if (!norm || seen.has(norm)) continue;
          seen.add(norm);
          merged.push({
            url: cleanUrl.slice(0, 1480),
            title: (rag.title || "").slice(0, 280),
            kind: "internal",
            ...(rag.snippet ? { snippet: rag.snippet.slice(0, 220) } : {}),
          });
        }
        payload.verifiedLinks = merged;
      }
      enhanceSectionLinkingPayload(payload);
      // Defensive ceiling clamps so section payloads can never trip requestSchema 422
      if (typeof payload.sectionAssetDirective === "string" && payload.sectionAssetDirective.length > 640) {
        payload.sectionAssetDirective = payload.sectionAssetDirective.slice(0, 640);
      }
      if (typeof payload.siteEditorialDnaSummary === "string" && payload.siteEditorialDnaSummary.length > 2350) {
        payload.siteEditorialDnaSummary = payload.siteEditorialDnaSummary.slice(0, 2350);
      }
      if (typeof payload.factLedgerSummary === "string" && payload.factLedgerSummary.length > 2750) {
        payload.factLedgerSummary = payload.factLedgerSummary.slice(0, 2750);
      }
      if (typeof payload.briefContractSummary === "string" && payload.briefContractSummary.length > 2350) {
        payload.briefContractSummary = payload.briefContractSummary.slice(0, 2350);
      }
      if (typeof payload.introduction === "string" && payload.introduction.length > 2450) {
        payload.introduction = payload.introduction.slice(0, 2450);
      }
      if (sectionVault?.promptBlock) {
        payload.vaultContextBlock = sectionVault.promptBlock.slice(0, 4800);
      }
      const usedImgSet = new Set(
        Array.isArray(payload.usedImageUrls)
          ? (payload.usedImageUrls as unknown[])
              .filter((u): u is string => typeof u === "string")
              .map((u) => u.trim().replace(/\/+$/, "").toLowerCase())
          : [],
      );
      if (sectionVault?.placementImages?.length) {
        const existingImgs = Array.isArray(payload.vaultPlacementImages)
          ? (payload.vaultPlacementImages as Array<{ url?: string }>).filter(
              (e) => !e?.url || !usedImgSet.has(e.url.trim().replace(/\/+$/, "").toLowerCase()),
            )
          : [];
        const mergedImgs = [...existingImgs];
        for (const img of sectionVault.placementImages) {
          const norm = img.url.trim().replace(/\/+$/, "").toLowerCase();
          if (!usedImgSet.has(norm) && !mergedImgs.some((e) => e?.url === img.url)) {
            mergedImgs.push(img);
          }
        }
        payload.vaultPlacementImages = mergedImgs.slice(0, 6);
      } else if (Array.isArray(payload.vaultPlacementImages) && usedImgSet.size > 0) {
        payload.vaultPlacementImages = (payload.vaultPlacementImages as Array<{ url?: string }>).filter(
          (e) => !e?.url || !usedImgSet.has(e.url.trim().replace(/\/+$/, "").toLowerCase()),
        );
      }
      if (typeof payload.globalBrandRules === "string" && payload.globalBrandRules.length > 1750) {
        payload.globalBrandRules = payload.globalBrandRules.slice(0, 1750);
      }
      if (typeof payload.vaultContextBlock === "string" && payload.vaultContextBlock.length > 5000) {
        payload.vaultContextBlock = payload.vaultContextBlock.slice(0, 5000);
      }
      if (typeof payload.informationGainSummary === "string" && payload.informationGainSummary.length > 2100) {
        payload.informationGainSummary = payload.informationGainSummary.slice(0, 2100);
      }
      if (typeof payload.previousEnding === "string" && payload.previousEnding.length > 1150) {
        payload.previousEnding = payload.previousEnding.slice(0, 1150);
      }
      if (Array.isArray(payload.verifiedLinks) && payload.verifiedLinks.length > 20) {
        payload.verifiedLinks = payload.verifiedLinks.slice(0, 20);
      }
      if (Array.isArray(payload.priorSections)) {
        payload.priorSections = payload.priorSections.slice(0, 12).map((ps: any) => ({
          heading: typeof ps?.heading === "string" ? ps.heading.slice(0, 240) : "",
          openingSentence: typeof ps?.openingSentence === "string" ? ps.openingSentence.slice(0, 320) : "",
          summary: typeof ps?.summary === "string" ? ps.summary.slice(0, 450) : "",
          ...(Array.isArray(ps?.coveredConcepts)
            ? { coveredConcepts: ps.coveredConcepts.map((c: unknown) => String(c || "").slice(0, 160)).filter(Boolean).slice(0, 8) }
            : {}),
          ...(Array.isArray(ps?.linksInserted)
            ? { linksInserted: ps.linksInserted.map((u: unknown) => String(u || "").slice(0, 1500)).filter(Boolean).slice(0, 6) }
            : {}),
          ...(Array.isArray(ps?.anchorsUsed)
            ? { anchorsUsed: ps.anchorsUsed.map((a: unknown) => String(a || "").slice(0, 260)).filter(Boolean).slice(0, 6) }
            : {}),
          ...(Array.isArray(ps?.linkLeadIns)
            ? { linkLeadIns: ps.linkLeadIns.map((l: unknown) => String(l || "").slice(0, 140)).filter(Boolean).slice(0, 6) }
            : {}),
        }));
      }
    }
    if (payload.operation === "enrichment") {
      // Enrichment only needs the article digest, outline headings, brand/tone & fact ledger.
      // Strip heavy/optional fields defensively so legacy or large jobs can never hit 422.
      payload.sources = [];
      payload.verifiedLinks = [];
      payload.researchSummary = "";
      payload.briefContractSummary = "";
      payload.declaredCompetitorDomains = [];
      payload.priorSections = [];
      payload.vaultContextBlock = undefined;
      payload.globalBrandRules = undefined;
      payload.informationGainSummary = undefined;
      payload.vaultPlacementImages = undefined;
      if (typeof payload.siteEditorialDnaSummary === "string" && payload.siteEditorialDnaSummary.length > 2200) {
        payload.siteEditorialDnaSummary = payload.siteEditorialDnaSummary.slice(0, 2200);
      }
      if (typeof payload.factLedgerSummary === "string" && payload.factLedgerSummary.length > 2400) {
        payload.factLedgerSummary = payload.factLedgerSummary.slice(0, 2400);
      }
      if (typeof payload.selection === "string" && payload.selection.length > 3200) {
        const lines = payload.selection.split("\n");
        const digest: string[] = [];
        let totalChars = 0;
        for (const line of lines) {
          const isHeading = /^#{1,3}\s+/.test(line.trim());
          const chunk = isHeading ? line.slice(0, 180) : line.slice(0, 220);
          if (totalChars + chunk.length > 3100 && !isHeading) continue;
          digest.push(chunk);
          totalChars += chunk.length + 1;
          if (totalChars >= 3200) break;
        }
        payload.selection = digest.join("\n").slice(0, 3200);
      }
    }
    return JSON.stringify(payload);
  } catch {
    return rawBody;
  }
}

const jobKey = (id: string) => `job:${id}`;
const summaryKey = (id: string) => `summary:${id}`;

/**
 * Strips bulky, redundant fields from a Project before storing or passing it through the
 * 128 MB Cloudflare Durable Object isolate so V8 heap & DO SQLite storage stay compact.
 * Preserves all drafted prose, FAQs, Email Newsletter, Featured Banner, and internal link pools.
 */
export function slimProjectForDurableObject(project: Project): Project {
  const ws = project.writerWorkspace;
  if (!ws) return project;

  let changed = false;

  // 1. Strip transient ProseMirror RichNode tree (rebuilt client-side from Markdown)
  let nextDocument = ws.document;
  if (nextDocument !== undefined) {
    nextDocument = undefined;
    changed = true;
  }

  // 2. Cap reference source text bodies so huge pasted excerpts never bloat DO checkpoints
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

  // 3. Bound research link pools inside DO storage (per-section GIN RAG still queries all site pages)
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
        ...(tooManyInternal
          ? { internalLinks: nextResearch.internalLinks.slice(0, 40) }
          : {}),
        ...(tooManyExternal
          ? { externalLinks: nextResearch.externalLinks.slice(0, 12) }
          : {}),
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

type Job = WriterJobView & {
  owner: string;
  planTier?: import("@/lib/billing/studio-plans").StudioPlanTier;
  forceOutline: boolean;
  attempts: number;
  oomRecoveries?: number;
  revision: number;
  runAfter: number;
  deferrals?: number;
};

function hashOwnerJitterMs(owner: string): number {
  let hash = 0;
  for (let i = 0; i < owner.length; i++) {
    hash = ((hash << 5) - hash + owner.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 240) * 1000; // 0 to 4 minutes deterministic spread
}

const SCHEDULE_LOCK_WINDOW_MS = 2 * 60_000;
const SCHEDULE_SLOT_MIN_GAP_MS = 14 * 60_000;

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
  start(
    owner: string,
    project: Project,
    prepareOutline: boolean,
    options?: { scheduledFor?: string },
  ): Promise<WriterJobView>;
  retryEnrichment(owner: string, project: Project): Promise<WriterJobView>;
  change(
    id: string,
    operation: "pause" | "resume" | "delete" | "reschedule",
    options?: { scheduledFor?: string },
  ): Promise<WriterJobView | null>;
}

function view(job: Job): WriterJobView {
  const { owner, planTier: _planTier, forceOutline, attempts, revision, runAfter, ...publicJob } = job;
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

function isNonBlockingSubStep(subStep: WriterSubStep): boolean {
  return NON_BLOCKING_SUBSTEPS.has(subStep);
}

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
        run: {
          ...wNow.run,
          error: undefined,
          stages: markStageSkipped("internal_links", "Skipped after timeout — continuing"),
        },
      }),
    };
  }
  if (subStep === "web_research") {
    return {
      nextStep: "research",
      nextSubStep: "keyword_intent",
      status: "queued",
      project: patchWorkspace(project, {
        run: {
          ...wNow.run,
          error: undefined,
          stages: markStageSkipped("web_research", "Skipped after timeout — continuing"),
        },
      }),
    };
  }
  if (subStep === "keyword_intent") {
    const nextStep: WriterStep =
      job.forceOutline || !project.sections.length ? "outline" : "draft";
    const nextSubStep: WriterSubStep =
      nextStep === "outline" ? "serp_outline" : "draft_section";
    return {
      nextStep,
      nextSubStep,
      status: "queued",
      project: patchWorkspace(project, {
        run: {
          ...wNow.run,
          error: undefined,
          stages: markStageSkipped("keywords", "Fallback entity clustering ready"),
        },
      }),
    };
  }
  if (subStep === "featured_image") {
    return {
      nextStep: "draft",
      nextSubStep: "draft_section",
      status: "queued",
      project: patchWorkspace(project, {
        run: {
          ...wNow.run,
          error: undefined,
          stages: markStageSkipped("featured_image", "Fallback banner ready — continuing"),
        },
      }),
    };
  }
  const finishedStages = stages.map((s) =>
    s.id === "readability_eeat" || s.id === "infographics"
      ? { ...s, status: "done" as const, detail: "Verified & ready" }
      : s.id === "social_video"
        ? { ...s, status: "skipped" as const, detail: "Available on demand in Studio" }
        : s,
  );
  const linkChecked = sanitizeProjectInternalLinks(project);
  const cleanProject =
    linkChecked.strippedCount > 0
      ? { ...project, sections: linkChecked.sections }
      : project;
  const finalProject =
    cleanProject.faqs.length < 3
      ? { ...cleanProject, faqs: synthesizeGroundedFaqs(cleanProject, 4) }
      : cleanProject;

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
          "FAQs & social pack enrichment timed out; your article and visuals were saved safely. Click Retry enrichment to populate FAQs & social angles.",
        stage: "readability_eeat",
        stageLabel: "Draft saved & unlocked — click Retry enrichment to populate FAQs & social angles.",
        stages: finishedStages,
      },
    }),
  };
}

export class WriterJobs extends DurableObject implements WriterJobService {
  private readonly storage: Store;
  private readonly runtimeEnv: Record<string, unknown>;
  private active?: { id: string; abort: AbortController };

  constructor(state: { storage: Store }, env: unknown) {
    super(state, env);
    this.storage = state.storage;
    this.runtimeEnv = (env && typeof env === "object" ? env : {}) as Record<string, unknown>;
  }

  private get kvBinding(): StudioKvBinding | null {
    const kv = this.runtimeEnv.STUDIO_CACHE_KV as StudioKvBinding | undefined;
    return kv && typeof kv.get === "function" ? kv : null;
  }

  private get telemetryBinding(): StudioAnalyticsEngineBinding | undefined {
    const binding = this.runtimeEnv.STUDIO_TELEMETRY as StudioAnalyticsEngineBinding | undefined;
    return binding && typeof binding.writeDataPoint === "function" ? binding : undefined;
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
    const boundedLogs = Array.isArray(job.logs) && job.logs.length > 30
      ? job.logs.slice(-30)
      : job.logs;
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
    const wake = wakeAt !== undefined && (alarm === null || alarm > wakeAt)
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
      // Keep raw normalized string if URL parsing fails.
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
    const active = allSummaries.filter((summary) => isWriterJobActive(summary.status));
    const scheduled = allSummaries.filter((summary) => summary.status === "scheduled");
    const scheduledMs = options?.scheduledFor
      ? snapScheduledRunMs(options.scheduledFor, owner)
      : null;

    const promoteScheduledNow = async (target: Job, latestProject: Project) => {
      if (active.length >= 3) {
        throw new Error("You can queue three articles at a time.");
      }
      const forceOutlineNow =
        prepareOutline &&
        !latestProject.metaPack.metaDescription &&
        pendingSections(latestProject).length === latestProject.sections.length;
      const { step: nextStep, subStep: nextSubStep } = resolveStartStepForProject(
        latestProject,
        forceOutlineNow,
      );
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
        revision: target.revision + 1,
      };
      return this.write(promoted, queuedProject, now + 100);
    };

    const existing = await this.storage.get<Job>(jobKey(project.projectId));
    if (existing && (existing.status !== "done" ||
        workspace(project).backgroundCheckpoint !== existing.updatedAt)) {
      if (existing.status === "scheduled" && scheduledMs === null) {
        return promoteScheduledNow(existing, project);
      }
      if (existing.status === "scheduled" && scheduledMs !== null && scheduledMs !== existing.runAfter) {
        if (existing.runAfter - Date.now() <= SCHEDULE_LOCK_WINDOW_MS) {
          throw new Error("This scheduled article starts in under 2 minutes and is now locked.");
        }
        assertSlotAvailable(allSummaries, scheduledMs, existing.projectId);
        const updated: Job = {
          ...existing,
          project,
          runAfter: scheduledMs,
          scheduledFor: new Date(scheduledMs).toISOString(),
          attempts: 0,
          revision: existing.revision + 1,
        };
        return this.write(updated, project, scheduledMs);
      }
      if (isWriterJobPending(existing.status)) await this.wakeAt(existing.runAfter);
      return view(existing);
    }

    // Cross-tab / multi-project duplicate guard: prevent scheduling or queuing the same
    // article topic twice for the same site even if two browser tabs created distinct projectIds.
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
          if (dupJob.status === "scheduled" && scheduledMs !== null && scheduledMs !== dupJob.runAfter) {
            if (dupJob.runAfter - Date.now() <= SCHEDULE_LOCK_WINDOW_MS) {
              throw new Error("This scheduled article starts in under 2 minutes and is now locked.");
            }
            assertSlotAvailable(allSummaries, scheduledMs, dupJob.projectId);
            const updated: Job = {
              ...dupJob,
              runAfter: scheduledMs,
              scheduledFor: new Date(scheduledMs).toISOString(),
              attempts: 0,
              revision: dupJob.revision + 1,
            };
            return this.write(updated, updated.project, scheduledMs);
          }
          if (isWriterJobPending(dupJob.status)) await this.wakeAt(dupJob.runAfter);
          return view(dupJob);
        }
      }
    }

    if (scheduledMs !== null) {
      if (scheduled.length >= 15) {
        throw new Error("You can keep up to 15 scheduled articles queued at once.");
      }
      assertSlotAvailable(allSummaries, scheduledMs, project.projectId);
    } else if (active.length >= 3) {
      throw new Error("You can queue three articles at a time.");
    }

    const forceOutline = prepareOutline && !project.metaPack.metaDescription &&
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
    return this.write({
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
      project: queued, owner, forceOutline, runAfter,
      ...(resolvedPlanTier ? { planTier: resolvedPlanTier } : {}),
      ...(scheduledFor ? { scheduledFor } : {}),
      ...(existing?.quotaCharged ? { quotaCharged: true } : {}),
      ...(existing?.quotaChargedAt ? { quotaChargedAt: existing.quotaChargedAt } : {}),
      attempts: 0, revision: (existing?.revision ?? 0) + 1,
    }, queued, scheduledMs !== null ? scheduledMs : now + 100);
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

    const baseProject = existing?.project
      ? {
          ...project,
          sections:
            project.sections.length >= existing.project.sections.length
              ? project.sections
              : existing.project.sections,
          writerWorkspace: {
            ...workspace(existing.project),
            ...workspace(project),
            featuredAiImage:
              workspace(project).featuredAiImage ?? workspace(existing.project).featuredAiImage,
            featuredBanner:
              workspace(project).featuredBanner?.headline
                ? workspace(project).featuredBanner
                : workspace(existing.project).featuredBanner,
          },
        }
      : project;

    const now = Date.now();
    const wNow = workspace(baseProject);
    const nextProject = patchWorkspace(baseProject, {
      studioUnlocked: true,
      run: {
        ...wNow.run,
        status: "drafting",
        current: undefined,
        error: undefined,
        stage: "readability_eeat",
        stageLabel: "Retrying FAQ & social distribution enrichment...",
      },
    });

    const quotaCharged = Boolean(existing?.quotaCharged ?? true);
    const quotaChargedAt = existing?.quotaChargedAt ?? new Date(now).toISOString();
    const step: WriterStep = "review";
    const subStep: WriterSubStep = "editorial_review";
    const summary = summarizeWriterJob(
      nextProject,
      "queued",
      step,
      new Date(now).toISOString(),
      false,
      subStep,
      undefined,
      undefined,
      { quotaCharged, quotaChargedAt },
    );
    const nextJob: Job = {
      ...summary,
      project: nextProject,
      owner: existing?.owner || owner,
      forceOutline: false,
      runAfter: now,
      attempts: 0,
      revision: (existing?.revision ?? 0) + 1,
      quotaCharged,
      quotaChargedAt,
      logs: appendWriterJobLog(existing?.logs, {
        ts: new Date(now).toISOString(),
        step: "editorial_review",
        level: "info",
        event: "retry_enrichment_queued",
        detail: "Queued enrichment-only retry without touching drafted sections or visuals",
      }),
    };
    return this.write(nextJob, nextProject, now + 100);
  }

  async change(
    id: string,
    operation: "pause" | "resume" | "delete" | "reschedule",
    options?: { scheduledFor?: string },
  ) {
    const allSummaries =
      operation === "resume" || operation === "reschedule"
        ? await this.summaries()
        : [];
    const atCapacity = operation === "resume" &&
      allSummaries.filter((summary) => isWriterJobActive(summary.status)).length >= 3;
    const existing = await this.storage.get<Job>(jobKey(id));
    if (!existing) return null;
    if (operation === "delete") {
      if (this.active?.id === id) this.active.abort.abort();
      await this.storage.delete([jobKey(id), summaryKey(id)]);
      return null;
    }
    const job = { ...existing };
    if (operation === "reschedule" && options?.scheduledFor && (job.status === "scheduled" || job.status === "paused" || job.status === "failed")) {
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
    } else if (operation === "resume" && (job.status === "failed" || job.status === "paused" || job.status === "scheduled")) {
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
    return this.write(job, patchWorkspace(job.project, {
      run: { ...workspace(job.project).run, status: job.status === "paused" ? "paused" : "planning", error: undefined },
    }), isWriterJobPending(job.status) ? (job.status === "scheduled" ? job.runAfter : job.runAfter + 100) : undefined);
  }

  async alarm() {
    if (this.active) {
      await this.wakeAt(Date.now() + 2_000);
      return;
    }
    const pending = (await this.summaries()).filter((job) => isWriterJobPending(job.status))
      .sort((a, b) => a.runAfter - b.runAfter);
    if (!pending.length) return;
    const next = pending[0];
    if (next.runAfter > Date.now()) {
      await this.wakeAt(next.runAfter);
      return;
    }

    let job = await this.storage.get<Job>(jobKey(next.projectId));
    if (job && job.status === "scheduled") {
      const kv = this.kvBinding;
      let deferred = false;
      if (kv) {
        try {
          const rawCount = await kv.get("global:writer:active_window");
          const currentCount = Number(rawCount || "0");
          if (Number.isFinite(currentCount) && currentCount >= 12 && (job.deferrals ?? 0) < 3) {
            const deferUntil = Date.now() + 20 * 60_000;
            const deferrals = (job.deferrals ?? 0) + 1;
            const logs = appendWriterJobLog(job.logs, {
              ts: new Date().toISOString(),
              step: job.subStep || "brief_policy",
              level: "warn",
              event: "circuit_breaker_deferred",
              detail: `Deferred 20m due to API pool load (${deferrals}/3)`,
            });
            await this.write({ ...job, runAfter: deferUntil, deferrals, logs }, job.project, deferUntil);
            deferred = true;
          } else {
            const nextCount = Number.isFinite(currentCount) ? currentCount + 1 : 1;
            await kv.put("global:writer:active_window", String(nextCount), { expirationTtl: 60 });
          }
        } catch {
          // Non-blocking KV check
        }
      }
      if (!deferred) {
        if (!job.quotaCharged) {
          const wakeQuota = await checkArticleQuotaInDurableObject({
            env: this.runtimeEnv,
            userId: job.owner,
            domain: job.project.brandSiteUrl || null,
          });
          if (!wakeQuota.allowed) {
            const now = Date.now();
            const limitMessage =
              wakeQuota.message ||
              "Monthly article quota reached. Upgrade your plan or wait for your monthly reset.";
            const pausedLogs = appendWriterJobLog(job.logs, {
              ts: new Date(now).toISOString(),
              step: job.subStep || "brief_policy",
              level: "warn",
              event: "scheduled_quota_exceeded_at_wakeup",
              detail: limitMessage,
            });
            await this.write(
              {
                ...job,
                status: "paused",
                attempts: 0,
                scheduledFor: undefined,
                runAfter: now,
                logs: pausedLogs,
              },
              patchWorkspace(job.project, {
                run: {
                  ...workspace(job.project).run,
                  status: "paused",
                  error: limitMessage,
                },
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
      } else {
        job = null;
      }
    }
    if (job && isWriterJobActive(job.status)) await this.advance(job);
    const remaining = (await this.summaries()).filter((summary) => isWriterJobPending(summary.status));
    if (remaining.length) await this.wakeAt(Math.max(Date.now() + 50, Math.min(...remaining.map((summary) => summary.runAfter))));
  }

  private async advance(job: Job) {
    const id = job.projectId;
    const activeSubStep: WriterSubStep = job.subStep || defaultSubStepFor(job.step);
    // Detect mid-flight isolate crash / OOM reset: if the job is still marked "running"
    // when the watchdog alarm fires, the previous isolate died before reaching catch/finally.
    // Hard-cap OOM recoveries at 2 so a memory spike can NEVER loop and burn Bedrock credits!
    const wasInterruptedMidFlight = job.status === "running" && job.attempts > 0;
    const nextOomRecoveries = wasInterruptedMidFlight
      ? (job.oomRecoveries ?? 0) + 1
      : (job.oomRecoveries ?? 0);
    const maxAttempts =
      activeSubStep === "draft_section"
        ? 3
        : activeSubStep === "editorial_review"
          ? 3
          : 3;

    if (wasInterruptedMidFlight && nextOomRecoveries >= 2) {
      const failMessage = `Step "${activeSubStep.replace(/_/g, " ")}" was interrupted twice by a worker resource reset. Your completed sections are safely saved — click Retry step to continue.`;
      await this.fail(
        {
          ...job,
          oomRecoveries: nextOomRecoveries,
          logs: appendWriterJobLog(job.logs, {
            ts: new Date().toISOString(),
            step: activeSubStep,
            level: "error",
            event: "oom_recovery_cap_reached",
            errorCode: "DO_ISOLATE_RESET_CAP",
            detail: failMessage,
          }),
        },
        failMessage,
        { subStep: activeSubStep, errorCode: "DO_ISOLATE_RESET_CAP" },
      );
      return;
    }

    job.oomRecoveries = nextOomRecoveries;

    if (job.attempts >= maxAttempts) {
      if (
        isNonBlockingSubStep(activeSubStep) &&
        (activeSubStep !== "editorial_review" || !pendingSections(job.project).length)
      ) {
        const next = advancePastNonBlockingStep(job, job.project, activeSubStep);
        const now = Date.now();
        const runAfter = next.status === "queued" ? now + 250 : undefined;
        const logs = appendWriterJobLog(job.logs, {
          ts: new Date(now).toISOString(),
          step: activeSubStep,
          level: "warn",
          event: "max_attempts_skipped",
          provider: "graceful-fallback",
          detail: `Skipped after ${maxAttempts} attempts to prevent pipeline stall`,
        });
        await this.write(
          {
            ...job,
            step: next.nextStep,
            subStep: next.nextSubStep,
            status: next.status,
            attempts: 0,
            runAfter: runAfter ?? now,
            logs,
          },
          next.project,
          runAfter,
          {
            subStep: activeSubStep,
            latencyMs: 0,
            provider: "graceful-fallback",
          },
        );
        return;
      }
      await markModelCooldown(
        "gemini",
        EVERGREEN_LOWEST_GEMINI_ALIAS,
        "REPEATED_DO_INTERRUPTION",
        90,
        this.kvBinding,
      );
      const failMessage = `Step "${activeSubStep.replace(/_/g, " ")}" timed out after ${maxAttempts} automatic attempts. Click Retry to resume from this saved checkpoint.`;
      await this.fail(
        {
          ...job,
          logs: appendWriterJobLog(job.logs, {
            ts: new Date().toISOString(),
            step: activeSubStep,
            level: "error",
            event: "max_attempts_failed",
            errorCode: "STEP_INTERRUPTED_REPEATEDLY",
            detail: failMessage,
          }),
        },
        failMessage,
        { subStep: activeSubStep, errorCode: "STEP_INTERRUPTED_REPEATEDLY" },
      );
      return;
    }

    const currentProgress = writerProgress(job.project, job.step, false, activeSubStep);
    if (!job.quotaCharged && (currentProgress >= 50 || activeSubStep === "editorial_review")) {
      const preCharge = await chargeArticleQuotaInDurableObject({
        env: this.runtimeEnv,
        userId: job.owner,
        domain: job.project.brandSiteUrl || null,
      });
      if (!preCharge.allowed) {
        const now = Date.now();
        const limitMessage =
          preCharge.message ||
          "Monthly article quota reached. Upgrade your plan to finish this article.";
        const pausedLogs = appendWriterJobLog(job.logs, {
          ts: new Date(now).toISOString(),
          step: activeSubStep,
          level: "warn",
          event: "quota_exceeded_pre_step",
          detail: limitMessage,
        });
        await this.write(
          {
            ...job,
            status: "paused",
            attempts: 0,
            runAfter: now,
            logs: pausedLogs,
          },
          patchWorkspace(job.project, {
            run: {
              ...workspace(job.project).run,
              status: "paused",
              error: limitMessage,
            },
          }),
          undefined,
        );
        return;
      }
      const chargedAt = new Date().toISOString();
      job = {
        ...job,
        quotaCharged: true,
        quotaChargedAt: chargedAt,
        logs: appendWriterJobLog(job.logs, {
          ts: chargedAt,
          step: activeSubStep,
          level: "info",
          event: "article_quota_charged_50pct",
          detail: `Article credit counted before step at ${currentProgress}% progress (${preCharge.used}/${preCharge.limit})`,
        }),
      };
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
      const needsAtomicRuntime =
        activeSubStep === "brief_policy" ||
        activeSubStep === "internal_links" ||
        activeSubStep === "web_research" ||
        activeSubStep === "keyword_intent" ||
        activeSubStep === "featured_image";

      const atomicRuntime = needsAtomicRuntime
        ? await loadAtomicResearchRuntime(this.kvBinding)
        : null;
      const generationRuntime = needsAtomicRuntime
        ? null
        : await loadGenerationRuntime(this.kvBinding);

      const transport = async (path: string, init: RequestInit) => {
        abort.signal.throwIfAborted();
        const siteId = job.project.writerWorkspace?.studioWebsite?.id || "";
        const headers = new Headers(init.headers);
        headers.set("x-real-ip", `writer-job:${job.owner}`);
        headers.set("x-studio-user-id", job.owner);
        if (siteId) headers.set("x-studio-site-id", siteId);
        // Zero-Trust plan gate: job.planTier & job.project.writerWorkspace.planTier are server-stamped in
        // /api/writer-workspace/jobs from getStudioQuotaSnapshotForUser(owner) (fail-closed -> "free").
        const effectivePlanTier = job.project.writerWorkspace?.planTier ?? job.planTier;
        if (effectivePlanTier && job.project.writerWorkspace && !job.project.writerWorkspace.planTier) {
          job.project.writerWorkspace.planTier = effectivePlanTier;
        }
        const allowLiveSerp = canUseLiveWebSerpResearch(effectivePlanTier);
        headers.set("x-studio-allow-live-serp", allowLiveSerp ? "1" : "0");
        let body = init.body;
        if (typeof body === "string" && path.endsWith("/generate")) {
          let ragLinks: Array<{ url: string; title: string; snippet?: string }> | undefined;
          let sectionVault:
            | {
                promptBlock?: string;
                placementImages?: Array<{
                  tag?: string;
                  title: string;
                  url: string;
                  altText: string;
                  caption?: string;
                }>;
              }
            | undefined;
          if (siteId && job.owner) {
            try {
              const peek = JSON.parse(body) as {
                operation?: string;
                keyword?: string;
                section?: { heading?: string; subheadings?: string[] };
              };
              if (peek.operation === "section" && peek.section?.heading) {
                const sectionQuery = [
                  peek.section.heading,
                  ...(peek.section.subheadings || []).slice(0, 3),
                  peek.keyword || "",
                ]
                  .filter(Boolean)
                  .join(" ");
                const excludedVaultAssetIds =
                  job.project.writerWorkspace?.humanEdge?.excludedVaultAssetIds;
                // Zero-dependency PostgREST calls keep `cheerio` and `@supabase/supabase-js`
                // completely out of the 128 MB Durable Object heap unless Vault assets exist.
                const [hits, hasVaultAssets] = await Promise.all([
                  querySiteInventoryRagLite({
                    userId: job.owner,
                    siteId,
                    queryText: sectionQuery,
                    limit: 16,
                    timeoutMs: 2_000,
                    env: this.runtimeEnv,
                  }),
                  siteHasReadyKnowledgeVaultAssetsLite({
                    userId: job.owner,
                    siteId,
                    timeoutMs: 1_500,
                    env: this.runtimeEnv,
                  }),
                ]);
                if (hits.length > 0) {
                  ragLinks = hits;
                }
                if (hasVaultAssets) {
                  const vaultMod = await import("@/lib/studio/knowledge-vault.server");
                  const vaultChunks = await vaultMod.retrieveVaultForServiceRole({
                    userId: job.owner,
                    siteId,
                    queryText: sectionQuery,
                    matchCount: 3,
                    minSimilarity: 0.42,
                    useVector: true,
                    excludeAssetIds: excludedVaultAssetIds,
                    timeoutMs: 3_000,
                  });
                  if (vaultChunks.length > 0) {
                    const packed = vaultMod.formatSelectiveVaultPromptBlock({
                      chunks: vaultChunks,
                      maxTokens: 650,
                      mode: "section",
                    });
                    sectionVault = {
                      promptBlock: packed.promptBlock || undefined,
                      placementImages: packed.placementImages,
                    };
                  }
                }
              }
            } catch {
              // Non-fatal: fall back seamlessly to article-level verifiedLinks pool
            }
          }
          body = compactGeneratePayload(
            body,
            job.step === "draft" && job.attempts > 1,
            ragLinks,
            sectionVault,
          );
        }
        const request = new Request(`https://writer.internal${path}`, { ...init, body, headers });
        return runWithTelemetryScope(
          {
            userId: job.owner,
            scope: "studio",
            category: "articles",
            siteId,
            resourceId: job.projectId,
            routeGroup: "writer-api",
            pathname: path,
            telemetry: this.telemetryBinding,
          },
          async () => {
            if (path.endsWith("/research-atomic") && atomicRuntime) {
              return atomicRuntime.atomicResearch(request);
            }
            if (generationRuntime) {
              return generationRuntime.generate(request);
            }
            return Response.json({ error: `Unsupported DO writer route: ${path}` }, { status: 404 });
          },
        );
      };

      const atomic = atomicRuntime
        ? atomicRuntime.createAtomicRunner(storeAdapter, transport, epochFn)
        : null;
      const engine = generationRuntime
        ? generationRuntime.createWriterPipeline(storeAdapter, transport, epochFn, false)
        : null;

      let nextStep: WriterStep = job.step;
      let nextSubStep: WriterSubStep = activeSubStep;
      let status: WriterJobStatus = "queued";
      let providerUsed: string | undefined;
      let cacheHit = false;

      if (activeSubStep === "brief_policy") {
        const res = await atomic!.runResearchSubStep("brief_policy", abort, revision);
        providerUsed = res.provider;
        cacheHit = Boolean(res.cacheHit);
        nextStep = "research";
        nextSubStep = "internal_links";
      } else if (activeSubStep === "internal_links") {
        const stepAbort = new AbortController();
        const onOuter = () => stepAbort.abort(abort.signal.reason);
        abort.signal.addEventListener("abort", onOuter, { once: true });
        try {
          const res = await withHardTimeout(
            atomic!.runResearchSubStep("internal_links", stepAbort, revision),
            18_000,
            "internal_links",
          );
          providerUsed = res.provider;
          cacheHit = Boolean(res.cacheHit);
          nextStep = "research";
          nextSubStep = "web_research";
        } catch {
          stepAbort.abort();
          const fallback = advancePastNonBlockingStep(job, current.current, "internal_links");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        } finally {
          abort.signal.removeEventListener("abort", onOuter);
        }
      } else if (activeSubStep === "web_research") {
        const stepAbort = new AbortController();
        const onOuter = () => stepAbort.abort(abort.signal.reason);
        abort.signal.addEventListener("abort", onOuter, { once: true });
        try {
          const res = await withHardTimeout(
            atomic!.runResearchSubStep("web_research", stepAbort, revision),
            28_000,
            "web_research",
          );
          providerUsed = res.provider;
          cacheHit = Boolean(res.cacheHit);
          nextStep = "research";
          nextSubStep = "keyword_intent";
        } catch {
          stepAbort.abort();
          const fallback = advancePastNonBlockingStep(job, current.current, "web_research");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        } finally {
          abort.signal.removeEventListener("abort", onOuter);
        }
      } else if (activeSubStep === "keyword_intent") {
        const stepAbort = new AbortController();
        const onOuter = () => stepAbort.abort(abort.signal.reason);
        abort.signal.addEventListener("abort", onOuter, { once: true });
        try {
          const res = await withHardTimeout(
            atomic!.runResearchSubStep("keyword_intent", stepAbort, revision),
            18_000,
            "keyword_intent",
          );
          providerUsed = res.provider;
          cacheHit = Boolean(res.cacheHit);
          if (job.forceOutline || !current.current.sections.length) {
            nextStep = "outline";
            nextSubStep = "serp_outline";
          } else {
            nextStep = "draft";
            nextSubStep = "draft_section";
          }
        } catch {
          stepAbort.abort();
          const fallback = advancePastNonBlockingStep(job, current.current, "keyword_intent");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        } finally {
          abort.signal.removeEventListener("abort", onOuter);
        }
      } else if (activeSubStep === "serp_outline") {
        await engine!.runPlanStep(abort, revision, id);
        nextStep = "outline";
        nextSubStep = "featured_image";
      } else if (activeSubStep === "featured_image") {
        const stepAbort = new AbortController();
        const onOuter = () => stepAbort.abort(abort.signal.reason);
        abort.signal.addEventListener("abort", onOuter, { once: true });
        try {
          await withHardTimeout(
            atomic!.runFeaturedImageStep(stepAbort, revision),
            12_000,
            "featured_image",
          );
          nextStep = "draft";
          nextSubStep = "draft_section";
        } catch {
          stepAbort.abort();
          const fallback = advancePastNonBlockingStep(job, current.current, "featured_image");
          current.current = fallback.project;
          nextStep = fallback.nextStep;
          nextSubStep = fallback.nextSubStep;
          status = fallback.status;
          providerUsed = "graceful-fallback";
        } finally {
          abort.signal.removeEventListener("abort", onOuter);
        }
      } else if (activeSubStep === "draft_section") {
        await engine!.runDraftStep(abort, revision, 1);
        if (!pendingSections(current.current).length) {
          nextStep = "review";
          nextSubStep = "editorial_review";
        } else {
          nextStep = "draft";
          nextSubStep = "draft_section";
        }
      } else {
        const enrichAbort = new AbortController();
        const isStrictAttempt = job.attempts < maxAttempts;
        try {
          await withHardTimeout(
            engine!.runEnrichmentStep(enrichAbort, revision, isStrictAttempt),
            45_000,
            "editorial_review",
          );
          nextStep = "review";
          nextSubStep = "editorial_review";
          status = "done";
        } catch (err) {
          enrichAbort.abort();
          if (isStrictAttempt) {
            throw err;
          }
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
          nextSubStep === "editorial_review"
            ? 8_000
            : nextSubStep === "draft_section"
              ? 4_500
              : 250;
        const now = Date.now();
        const runAfter = now + interStepDelayMs;
        const latencyMs = now - startedAt;
        const telemetry: WriterStepTelemetry = {
          subStep: activeSubStep,
          latencyMs,
          ...(providerUsed ? { provider: providerUsed } : {}),
          cacheHit,
        };
        const latestSaved = await this.storage.get<Job>(jobKey(id));
        const logs = appendWriterJobLog(latestSaved?.logs ?? job.logs, {
          ts: new Date(now).toISOString(),
          step: activeSubStep,
          level: providerUsed === "graceful-fallback" ? "warn" : "info",
          event: providerUsed === "graceful-fallback" ? "step_fallback" : "step_ok",
          ...(providerUsed ? { provider: providerUsed } : {}),
          latencyMs,
          ...(cacheHit ? { detail: "edge cache hit" } : {}),
        });
        let quotaCharged = Boolean(latestSaved?.quotaCharged ?? job.quotaCharged);
        let quotaChargedAt = latestSaved?.quotaChargedAt ?? job.quotaChargedAt;
        let nextLogs = logs;
        const nextProgress = writerProgress(
          current.current,
          nextStep,
          status === "done",
          nextSubStep,
        );

        // Strict 50% threshold billing rule:
        // - Pausing or stopping before 50% consumes 0 article credits.
        // - Crossing >= 50% (or completing) charges strictly 1 credit once per projectId.
        // - Subsequent resumes, refreshes, retries, or re-opens NEVER double-charge.
        if (!quotaCharged && (nextProgress >= 50 || status === "done")) {
          const charge = await chargeArticleQuotaInDurableObject({
            env: this.runtimeEnv,
            userId: job.owner,
            domain: current.current.brandSiteUrl || null,
          });
          if (charge.allowed) {
            quotaCharged = true;
            quotaChargedAt = new Date(now).toISOString();
            nextLogs = appendWriterJobLog(nextLogs, {
              ts: quotaChargedAt,
              step: activeSubStep,
              level: "info",
              event: "article_quota_charged_50pct",
              detail: `Article credit counted at ${nextProgress}% progress (${charge.used}/${charge.limit})`,
            });
          } else {
            const limitMessage =
              charge.message ||
              "Monthly article quota reached. Upgrade your plan to finish this article.";
            nextLogs = appendWriterJobLog(nextLogs, {
              ts: new Date(now).toISOString(),
              step: activeSubStep,
              level: "warn",
              event: "quota_exceeded_at_50pct",
              detail: limitMessage,
            });
            await this.write(
              {
                ...job,
                step: job.step,
                subStep: activeSubStep,
                status: "paused",
                attempts: 0,
                runAfter: now,
                logs: nextLogs,
              },
              patchWorkspace(job.project, {
                run: {
                  ...workspace(job.project).run,
                  status: "paused",
                  error: limitMessage,
                },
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
            logs: nextLogs,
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
      const errObj = error as {
        message?: unknown;
        errorCode?: unknown;
        diagnosticReason?: unknown;
        retryAfterSeconds?: unknown;
      } | null;
      const message = error instanceof Error ? error.message : "The writing step could not finish.";
      const latencyMs = Date.now() - startedAt;
      const errorCode =
        typeof errObj?.errorCode === "string" && errObj.errorCode
          ? errObj.errorCode
          : /timed out|abort|deadline/i.test(message)
            ? "STEP_TIMEOUT"
            : "STEP_ERROR";
      const diagnosticDetail =
        typeof errObj?.diagnosticReason === "string" && errObj.diagnosticReason
          ? errObj.diagnosticReason
          : message;
      const telemetry: WriterStepTelemetry = {
        subStep: activeSubStep,
        latencyMs,
        errorCode,
      };
      const isFinalFail = saved.attempts >= maxAttempts || /not configured/i.test(message);
      const logs = appendWriterJobLog(saved.logs, {
        ts: new Date().toISOString(),
        step: activeSubStep,
        level: isFinalFail ? "error" : "warn",
        event: isFinalFail ? "step_failed" : "step_retry",
        latencyMs,
        errorCode,
        detail: diagnosticDetail.slice(0, 260),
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
        await this.write(
          { ...saved, status: "queued", runAfter, logs },
          saved.project,
          runAfter,
          telemetry,
        );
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
