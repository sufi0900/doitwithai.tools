"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Check,
  CirclePause,
  Copy,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  ListTree,
  Loader2,
  PenLine,
  Radar,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { bodyOf, workspace } from "./model";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";
import { isSectionWritten } from "./jobs";
import {
  writerProgress,
  writerProjectTitle,
  writerStepLabels,
  type WriterJobLogEntry,
  type WriterJobView,
  type WriterStep,
  type WriterSubStep,
} from "./background-writer";
import type { PipelineStageId, Project } from "./types";
import { INITIAL_PIPELINE_STAGES } from "./writer-pipeline";
import styles from "./writing-progress.module.css";

const steps: WriterStep[] = ["research", "outline", "draft", "review"];

const ORDERED_STAGE_IDS: PipelineStageId[] = [
  "analyze",
  "internal_links",
  "web_research",
  "keywords",
  "serp_meta",
  "outline",
  "featured_image",
  "sections",
  "infographics",
  "readability_eeat",
  "social_video",
];

const stageDisplay = {
  analyze: { label: "Article brief", Icon: FileText },
  keywords: { label: "Keywords & search intent", Icon: Search },
  web_research: { label: "Source research", Icon: Globe },
  internal_links: { label: "Internal links", Icon: Link2 },
  serp_meta: { label: "Search title & metadata", Icon: FileText },
  featured_image: { label: "Featured image", Icon: ImageIcon },
  outline: { label: "Article outline", Icon: ListTree },
  sections: { label: "Section drafts", Icon: PenLine },
  infographics: { label: "Section visuals", Icon: BarChart3 },
  readability_eeat: { label: "Editorial review", Icon: ShieldCheck },
  social_video: { label: "Social & video assets", Icon: Share2 },
} satisfies Record<PipelineStageId, { label: string; Icon: typeof FileText }>;

const SUB_STEP_TO_STAGE: Record<WriterSubStep, PipelineStageId> = {
  brief_policy: "analyze",
  internal_links: "internal_links",
  web_research: "web_research",
  keyword_intent: "keywords",
  serp_outline: "outline",
  featured_image: "featured_image",
  draft_section: "sections",
  editorial_review: "social_video",
};

const STAGE_PROGRESS_CEILING: Record<PipelineStageId, number> = {
  analyze: 8,
  internal_links: 14,
  web_research: 21,
  keywords: 26,
  serp_meta: 30,
  outline: 34,
  featured_image: 38,
  sections: 80,
  infographics: 87,
  readability_eeat: 93,
  social_video: 98,
};

const STAGE_MIN_DWELL_MS = 3200;
const FINAL_STAGE_DWELL_MS = 1600;

function hostFromUrl(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

function WorkingDots({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <span className={styles.workingDots} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function AgentPipelineTheatre({
  project,
  busy,
  onStop,
  job,
  onResume,
  actionPending,
  error,
}: {
  project: Project;
  busy: boolean;
  onStop: () => void;
  job?: WriterJobView | null;
  onResume?: () => void;
  actionPending?: boolean;
  error?: string;
}) {
  const { run, research, featuredBanner, serpTitles, social, videoScripts } = workspace(project);
  const rawStages = run.stages?.length ? run.stages : INITIAL_PIPELINE_STAGES;
  const paused = job?.status === "paused";
  const orderedStages = useMemo(() => {
    const idxOf = (id: PipelineStageId) => {
      const i = ORDERED_STAGE_IDS.indexOf(id);
      return i === -1 ? 999 : i;
    };
    return [...rawStages].sort((a, b) => idxOf(a.id) - idxOf(b.id));
  }, [rawStages]);
  const isDone = job?.status === "done";
  const section = project.sections.find((item) => item.id === run.current);
  const written = project.sections.filter((item) => isSectionWritten(item));
  const latest = written.at(-1);
  const latestVisualSection = useMemo(
    () =>
      [...written]
        .reverse()
        .find((item) => (item.infographicConfig?.nodes?.length || 0) > 0) ||
      latest,
    [latest, written],
  );
  const diagrams = written.filter((item) => item.infographicConfig?.nodes?.length).length;

  // Determine the single canonical backend active stage
  const backendActiveStage: PipelineStageId = useMemo(() => {
    if (isDone) return "social_video";
    if (job?.subStep && SUB_STEP_TO_STAGE[job.subStep]) {
      return SUB_STEP_TO_STAGE[job.subStep];
    }
    const firstActive = orderedStages.find((s) => s.status === "active");
    if (firstActive) return firstActive.id;
    if (run.stage && stageDisplay[run.stage]) return run.stage;
    return "analyze";
  }, [isDone, job?.subStep, orderedStages, run.stage]);

  // Smooth step-by-step pacing: enforce calm visual dwell per stage and cleanly step
  // through infographics -> readability_eeat -> social_video during finalization.
  const [displayedStage, setDisplayedStage] = useState<PipelineStageId>(backendActiveStage);
  const stageEnteredAtRef = useRef<number>(Date.now());

  const backendProgress =
    job?.progress ?? writerProgress(project, job?.step ?? "research", isDone, job?.subStep);

  useEffect(() => {
    if (!busy || isDone) {
      setDisplayedStage(backendActiveStage);
      return;
    }
    if (displayedStage === backendActiveStage) return;

    const currentIdx = ORDERED_STAGE_IDS.indexOf(displayedStage);
    const targetIdx = ORDERED_STAGE_IDS.indexOf(backendActiveStage);
    // Strictly monotonic forward-only progression while busy (reset only for brand-new job start)
    if (targetIdx <= currentIdx && currentIdx >= 0) {
      if (backendProgress <= 4 && backendActiveStage === "analyze") {
        setDisplayedStage("analyze");
      }
      return;
    }
    const nextStage = ORDERED_STAGE_IDS[currentIdx + 1] ?? backendActiveStage;
    const isFinalPhase =
      currentIdx >= ORDERED_STAGE_IDS.indexOf("sections") && targetIdx > currentIdx;
    const dwellMs = isFinalPhase ? FINAL_STAGE_DWELL_MS : STAGE_MIN_DWELL_MS;

    const elapsed = Date.now() - stageEnteredAtRef.current;
    const waitMs = Math.max(0, dwellMs - elapsed);
    const timer = window.setTimeout(() => {
      stageEnteredAtRef.current = Date.now();
      setDisplayedStage(nextStage);
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [backendActiveStage, backendProgress, displayedStage, busy, isDone]);

  // Map displayed stage to the 4 left-hand milestones so milestones & cards stay 100% synced
  const displayedStageIdx = ORDERED_STAGE_IDS.indexOf(displayedStage);
  const step: WriterStep = useMemo(() => {
    if (displayedStageIdx >= ORDERED_STAGE_IDS.indexOf("readability_eeat")) return "review";
    if (displayedStageIdx >= ORDERED_STAGE_IDS.indexOf("sections")) return "draft";
    if (displayedStageIdx >= ORDERED_STAGE_IDS.indexOf("serp_meta")) return "outline";
    return "research";
  }, [displayedStageIdx]);
  const activeStep = steps.indexOf(step);

  // Calibrated smooth progress ceiling that reserves 81–100% for the final 4 stages
  const progressCeiling = useMemo(() => {
    if (isDone) return 100;
    if (displayedStage === "sections" && project.sections.length > 0) {
      const nextWritten = Math.min(project.sections.length, written.length + 1);
      const nextMilestone = 38 + Math.floor((42 * nextWritten) / project.sections.length);
      return Math.min(80, Math.max(39, nextMilestone));
    }
    return STAGE_PROGRESS_CEILING[displayedStage] ?? 80;
  }, [displayedStage, isDone, project.sections.length, written.length]);

  // Calibrated backend target so "sections" does not prematurely jump to 99%
  const calibratedTarget = useMemo(() => {
    if (isDone) return 100;
    const stageCap = STAGE_PROGRESS_CEILING[displayedStage] ?? 80;
    if (displayedStage === "sections" && project.sections.length > 0) {
      const draftPct = 38 + Math.floor((42 * written.length) / project.sections.length);
      return Math.min(80, Math.max(draftPct, Math.min(backendProgress, 80)));
    }
    return Math.min(stageCap, backendProgress);
  }, [backendProgress, displayedStage, isDone, project.sections.length, written.length]);

  const [displayProgress, setDisplayProgress] = useState<number>(Math.min(calibratedTarget, 100));

  useEffect(() => {
    if (isDone) {
      setDisplayProgress(100);
      return;
    }
    if (backendProgress < displayProgress && backendProgress <= 4) {
      setDisplayProgress(backendProgress);
      return;
    }
    const timer = window.setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev < calibratedTarget) return prev + 1;
        if (busy && prev < progressCeiling) return prev + 1;
        return prev;
      });
    }, displayProgress < calibratedTarget ? 90 : 850);

    return () => window.clearInterval(timer);
  }, [backendProgress, busy, calibratedTarget, displayProgress, isDone, progressCeiling]);

  const [showTerminal, setShowTerminal] = useState(false);
  const [copiedLog, setCopiedLog] = useState(false);

  const terminalEntries: WriterJobLogEntry[] = useMemo(() => {
    if (job?.logs?.length) return job.logs;
    const entries: WriterJobLogEntry[] = [];
    if (job?.stepMeta?.subStep) {
      entries.push({
        ts: job.updatedAt,
        step: job.stepMeta.subStep,
        level: job.stepMeta.errorCode ? "error" : "info",
        event: job.stepMeta.errorCode ? "step_error" : "step_update",
        provider: job.stepMeta.provider,
        latencyMs: job.stepMeta.latencyMs,
        errorCode: job.stepMeta.errorCode,
        detail: job.error || run.stageLabel,
      });
    } else if (error || job?.error) {
      entries.push({
        ts: job?.updatedAt || new Date().toISOString(),
        step: job?.subStep || "brief_policy",
        level: "error",
        event: "pipeline_error",
        detail: error || job?.error,
      });
    }
    return entries;
  }, [error, job?.error, job?.logs, job?.stepMeta, job?.subStep, job?.updatedAt, run.stageLabel]);

  const formatLogLine = (entry: WriterJobLogEntry) => {
    const time = entry.ts.slice(11, 19);
    const parts = [
      `[${time}]`,
      `[${entry.step}]`,
      entry.event.toUpperCase(),
      entry.provider ? `provider=${entry.provider}` : "",
      typeof entry.latencyMs === "number" ? `${entry.latencyMs}ms` : "",
      entry.errorCode ? `code=${entry.errorCode}` : "",
      entry.detail ? `— ${entry.detail}` : "",
    ].filter(Boolean);
    return parts.join(" ");
  };

  const status = paused
    ? "Paused"
    : job?.status === "failed"
      ? "Needs attention"
      : job?.retrying
        ? "Retrying"
        : (job?.status === "queued" && backendProgress <= 1) || (actionPending && !job)
          ? "Queued"
          : isDone
            ? "Complete"
            : "Writing";

  const excerpt = latest
    ? bodyOf(latest)
        .replace(/^#{1,6} .+$/gm, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 340)
    : "";
  const evidenceCount = research?.externalLinks?.length ?? 0;
  const internalLinks = research?.internalLinks?.length
    ? research.internalLinks
    : (project.internalLinks || []).map((l) => ({
        url: l.targetUrl,
        title: l.targetTitle || l.anchorText,
        anchorText: l.anchorText,
      }));
  const writingNextSection =
    busy && displayedStage === "sections" && section && section.id !== latest?.id;

  const scannerStageLabel = stageDisplay[displayedStage]?.label || "Article preview";
  const telemetryNote = job?.stepMeta?.cacheHit
    ? "Edge KV cache"
    : job?.stepMeta?.provider
      ? job.stepMeta.provider
      : undefined;

  // Render dynamic Stage-Aware Live Intelligence Scanner strictly synced to `displayedStage`
  const renderStageScannerBody = () => {
    // 1. Section Visuals live miniature infographic preview
    if (displayedStage === "infographics") {
      const cfg = latestVisualSection?.infographicConfig;
      const layoutName = cfg?.templateName || cfg?.prismLayout || "Editorial Visual";
      const nodes = (cfg?.nodes || []).slice(0, 3);
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            Composing diverse standalone section infographics &amp; WCAG alt text
            <WorkingDots active={busy} />
          </p>
          <div className={styles.visualMiniPreview}>
            <div className={styles.visualMiniHeader}>
              <span className={styles.primaryChip}>{layoutName}</span>
              <span className={styles.intentChip}>
                {diagrams || 1} of {Math.max(1, project.sections.length)} visuals
              </span>
            </div>
            <h4 dir="auto">
              {cfg?.headline || latestVisualSection?.h2Text || writerProjectTitle(project)}
            </h4>
            {nodes.length > 0 ? (
              <div className={styles.visualMiniNodes}>
                {nodes.map((n, idx) => (
                  <div key={n.id || idx} className={styles.visualMiniNode}>
                    <small>{n.badge || `0${idx + 1}`}</small>
                    <strong dir="auto">{n.title}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
                <span />
                <span />
              </div>
            )}
          </div>
        </div>
      );
    }

    // 2. Editorial Review & QA preview
    if (displayedStage === "readability_eeat") {
      const faqCount = project.faqs?.length || 0;
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            Auditing links, readability rhythm, freshness signals &amp; FAQ coverage
            <WorkingDots active={busy} />
          </p>
          <div className={styles.scannerRow}>
            <span className={styles.primaryChip}>
              {written.length} sections verified
            </span>
            <span className={styles.intentChip}>
              {faqCount > 0 ? `${faqCount} FAQs ready` : "Generating FAQs"}
            </span>
            <span className={styles.entityChip}>Link &amp; WCAG alt check</span>
          </div>
          <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
      );
    }

    // 3. Social & Video Assets preview
    if (displayedStage === "social_video") {
      const firstSocial = Object.values(social || {}).find(
        (item) => item?.caption?.trim() || item?.headline?.trim(),
      );
      const socialHookPreview =
        firstSocial?.caption?.trim() ||
        firstSocial?.headline?.trim() ||
        videoScripts?.shortForm?.trim() ||
        videoScripts?.thumbnailHeadline?.trim() ||
        "";
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            Adapting article insights into social hooks, takeaways &amp; video outlines
            <WorkingDots active={busy} />
          </p>
          {socialHookPreview ? (
            <div className={styles.serpMiniCard}>
              <strong>Social Hook Preview</strong>
              <p dir="auto">{socialHookPreview.slice(0, 180)}</p>
            </div>
          ) : (
            <div className={styles.scannerRow}>
              <span className={styles.primaryChip}>LinkedIn &amp; X hooks</span>
              <span className={styles.intentChip}>Short-form script</span>
              <span className={styles.entityChip}>YouTube outline</span>
            </div>
          )}
        </div>
      );
    }

    // 4. Live Section Drafting preview
    if (displayedStage === "sections") {
      if (latest && excerpt) {
        return (
          <>
            <p className={styles.scannerSubLabel}>
              Latest saved section ({written.length} of {Math.max(1, project.sections.length)})
            </p>
            <h3 dir="auto">{latest.h2Text}</h3>
            <p dir="auto">
              {excerpt}
              <WorkingDots active={busy} />
            </p>
          </>
        );
      }
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            Drafting structured practitioner prose for {section?.h2Text || "Section 1"}
            <WorkingDots active={busy} />
          </p>
          <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      );
    }

    // 5. Featured Image progressive blurred banner preview
    if (displayedStage === "featured_image") {
      const headline = featuredBanner?.headline || writerProjectTitle(project);
      const subheadline =
        featuredBanner?.subheadline ||
        research?.analyzedIntent ||
        "Composing 16:9 hero banner composition & WCAG alt text";
      const badge =
        featuredBanner?.badge || research?.briefContract?.archetypeLabel || "Featured Guide";
      const bannerReady = Boolean(featuredBanner?.altScore && !busy);
      return (
        <div className={styles.bannerPreviewWrap}>
          <div
            className={styles.bannerPreviewCard}
            data-blurred={!bannerReady}
            data-busy={busy}
          >
            <span className={styles.bannerBadge}>{badge}</span>
            <h3 dir="auto">{headline}</h3>
            <p dir="auto">{subheadline.slice(0, 140)}</p>
          </div>
          <p className={styles.scannerHint}>
            {featuredBanner?.altScore ? (
              `1200×630 hero ready · WCAG Alt Score ${featuredBanner.altScore}/100`
            ) : (
              <>
                Generating 16:9 visual composition &amp; accessible alt description
                <WorkingDots active={busy} />
              </>
            )}
          </p>
        </div>
      );
    }

    // 6. Keywords & Search Intent scanner
    if (displayedStage === "keywords") {
      const primaryKw = research?.primaryKeyword || project.keywordCluster.primaryKeyword;
      const secondary = (
        research?.secondaryKeywords?.length
          ? research.secondaryKeywords
          : project.keywordCluster.secondaryKeywords
      ).slice(0, 6);
      const entities = (
        research?.lsiEntities?.length ? research.lsiEntities : project.keywordCluster.lsiEntities
      ).slice(0, 6);
      return (
        <div className={styles.scannerStack}>
          <div className={styles.scannerRow}>
            {primaryKw && <span className={styles.primaryChip}>Focus: {primaryKw}</span>}
            {research?.searchIntent && (
              <span className={styles.intentChip}>Intent: {research.searchIntent}</span>
            )}
          </div>
          {secondary.length > 0 || entities.length > 0 ? (
            <div className={styles.chipGrid}>
              {[...secondary, ...entities].slice(0, 10).map((term) => (
                <span key={term} className={styles.entityChip}>
                  {term}
                </span>
              ))}
            </div>
          ) : (
            <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      );
    }

    // 7. Source Research live URL scanner (3-track: Authority + Web Research + Competitor SERP)
    if (displayedStage === "web_research") {
      const ws = workspace(project);
      const isStandardResearch = Boolean(
        research?.serpPlanGated ||
          (ws.planTier && !canUseLiveWebSerpResearch(ws.planTier)),
      );
      const mergedLiveSources = [
        ...(research?.authoritySources || research?.externalLinks || []).map((src) => ({
          url: src.url,
          title: src.title || hostFromUrl(src.url),
          track: isStandardResearch ? "Public Ref" : "Authority",
        })),
        ...(research?.webResearchSources || research?.researchedWebSources || []).map((src) => ({
          url: src.url,
          title: src.title || hostFromUrl(src.url),
          track: isStandardResearch ? "Public Ref" : "Web Research",
        })),
        ...(research?.competitorResearch || []).map((comp) => ({
          url: comp.url,
          title: comp.title || comp.domain,
          track: "Competitor SERP",
        })),
      ];
      const deduped = Array.from(
        new Map(mergedLiveSources.map((item) => [item.url, item])).values(),
      ).slice(0, 5);
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            {deduped.length ? (
              isStandardResearch
                ? `Mapped ${deduped.length} public reference${deduped.length === 1 ? "" : "s"} & site Brand DNA:`
                : `Grounded ${deduped.length} live sources across Authority, Web & SERP tracks:`
            ) : isStandardResearch ? (
              <>
                Mapping Brand DNA, sitemap links &amp; public references
                <WorkingDots active={busy} />
              </>
            ) : (
              <>
                Scanning live Google SERP, official authorities &amp; competitor gaps
                <WorkingDots active={busy} />
              </>
            )}
          </p>
          {deduped.length > 0 ? (
            <ul className={styles.scannerList}>
              {deduped.map((src) => (
                <li key={src.url}>
                  <Globe size={13} aria-hidden="true" />
                  <div>
                    <strong dir="auto">{src.title}</strong>
                    <small>
                      {src.track} · {hostFromUrl(src.url)}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      );
    }

    // 8. Internal Links live site scanner
    if (displayedStage === "internal_links") {
      const siteHost = project.brandSiteUrl ? hostFromUrl(project.brandSiteUrl) : "your site";
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            {internalLinks.length ? (
              `Matched ${internalLinks.length} internal pages on ${siteHost}:`
            ) : (
              <>
                Scanning {siteHost} sitemap &amp; top pages for contextual links
                <WorkingDots active={busy} />
              </>
            )}
          </p>
          {internalLinks.length > 0 ? (
            <ul className={styles.scannerList}>
              {internalLinks.slice(0, 4).map((link) => (
                <li key={link.url}>
                  <Link2 size={13} aria-hidden="true" />
                  <div>
                    <strong dir="auto">{link.title || link.anchorText}</strong>
                    <small>{link.url.replace(/^https?:\/\//, "")}</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      );
    }

    // 9. SERP Metadata & Outline preview
    if (displayedStage === "serp_meta" || displayedStage === "outline") {
      const previewTitle =
        project.metaPack.metaTitle || serpTitles?.[0] || writerProjectTitle(project);
      return (
        <div className={styles.scannerStack}>
          {project.metaPack.metaDescription && (
            <div className={styles.serpMiniCard}>
              <strong dir="auto">{previewTitle}</strong>
              <small>/{project.metaPack.urlSlug || "article-slug"}</small>
              <p dir="auto">{project.metaPack.metaDescription.slice(0, 145)}</p>
            </div>
          )}
          {project.sections.length > 0 ? (
            <>
              <p className={styles.scannerSubLabel}>
                Article outline ({project.sections.length} sections)
              </p>
              <ul>
                {project.sections.slice(0, 6).map((item) => (
                  <li key={item.id} dir="auto">
                    {item.h2Text}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className={styles.scannerHint}>
              Structuring H2/H3 outline and search metadata
              <WorkingDots active={busy} />
            </p>
          )}
        </div>
      );
    }

    // 10. Article Brief & Niche Policy analyzer (`analyze`)
    const contract = research?.briefContract;
    return (
      <div className={styles.scannerStack}>
        {contract ? (
          <div className={styles.scannerRow}>
            <span className={styles.primaryChip}>{contract.archetypeLabel}</span>
            <span className={styles.intentChip}>{contract.nicheLabel}</span>
            <span className={styles.entityChip}>~{contract.recommendedTargetWords} words</span>
          </div>
        ) : (
          <p className={styles.scannerHint}>
            Classifying brief format, target audience, and editorial accuracy policy
            <WorkingDots active={busy} />
          </p>
        )}
        <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  };

  return (
    <section className={styles.panel} aria-label="Article generation">
      <header className={styles.header}>
        <div>
          <span className={styles.status}>
            {busy && <Loader2 size={15} className={styles.spinner} aria-hidden="true" />}
            {status}
          </span>
          <h2 dir="auto">{writerProjectTitle(project)}</h2>
          {job && busy && (
            <p>You can leave Studio. Writing will continue in the background.</p>
          )}
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.terminalToggle}
            data-open={showTerminal}
            data-has-error={job?.status === "failed" || Boolean(error)}
            onClick={() => setShowTerminal((v) => !v)}
          >
            <Terminal size={15} aria-hidden="true" />
            <span>Live Log</span>
            {terminalEntries.length > 0 && (
              <span className={styles.logBadge}>{terminalEntries.length}</span>
            )}
          </button>
          {onResume ? (
            <button type="button" disabled={actionPending} onClick={onResume}>
              <RotateCcw size={16} />{" "}
              {job?.status === "failed" ? "Retry step" : "Resume writing"}
            </button>
          ) : (
            (!actionPending || job) && (
              <button type="button" disabled={actionPending} onClick={onStop}>
                <CirclePause size={16} /> Pause writing
              </button>
            )
          )}
        </div>
      </header>

      <div className={styles.progress}>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Article progress"
          aria-valuenow={displayProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={styles.progressFill}
            data-busy={busy && !isDone}
            style={{ width: `${displayProgress}%` }}
          />
        </div>
        <strong>{displayProgress}%</strong>
      </div>

      {showTerminal && (
        <div
          className={styles.terminalPanel}
          role="region"
          aria-label="Pipeline live execution terminal log"
        >
          <div className={styles.terminalHeader}>
            <span className={styles.terminalTitle}>
              <Terminal size={13} aria-hidden="true" />
              Pipeline Terminal · {job?.projectId || project.projectId} · stage:
              {job?.subStep || step}
            </span>
            <button
              type="button"
              className={styles.terminalCopyBtn}
              onClick={() => {
                const payload = terminalEntries.length
                  ? terminalEntries.map(formatLogLine).join("\n")
                  : `[${new Date().toISOString().slice(11, 19)}] [${job?.subStep || step}] status=${status}`;
                void navigator.clipboard?.writeText(payload);
                setCopiedLog(true);
                window.setTimeout(() => setCopiedLog(false), 1800);
              }}
            >
              {copiedLog ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedLog ? "Copied" : "Copy Log"}</span>
            </button>
          </div>
          <div className={styles.terminalBody}>
            {terminalEntries.length > 0 ? (
              terminalEntries.map((entry, idx) => (
                <div
                  key={`${entry.ts}-${idx}`}
                  className={styles.terminalLine}
                  data-level={entry.level}
                >
                  {formatLogLine(entry)}
                </div>
              ))
            ) : (
              <div className={styles.terminalLine} data-level="info">
                Waiting for pipeline telemetry events on step &ldquo;{job?.subStep || step}
                &rdquo;...
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {!error && (job?.status === "failed" || job?.status === "paused") && job.error && (
        <p className={styles.error} role="alert">
          {job.error}
        </p>
      )}

      <div className={styles.body}>
        <ol className={styles.steps} aria-label="Writing milestones">
          {steps.map((item, index) => {
            const milestoneDone = isDone || index < activeStep;
            const milestoneCurrent = !isDone && item === step;
            return (
              <li
                key={item}
                aria-current={milestoneCurrent ? "step" : undefined}
                data-done={milestoneDone}
              >
                <span className={styles.stepMarker}>
                  {milestoneDone ? (
                    <Check size={14} strokeWidth={2.5} aria-label="Complete" />
                  ) : (
                    index + 1
                  )}
                </span>
                <div>
                  <strong>{writerStepLabels[item]}</strong>
                  {item === "research" && research && (
                    <small>
                      {evidenceCount
                        ? `${evidenceCount} source${evidenceCount === 1 ? "" : "s"} collected`
                        : "Brief analyzed"}
                    </small>
                  )}
                  {item === "outline" && project.sections.length > 0 && (
                    <small>{project.sections.length} sections planned</small>
                  )}
                  {item === "draft" && project.sections.length > 0 && (
                    <small>
                      {written.length} of {project.sections.length} sections written
                      {diagrams
                        ? ` · ${diagrams} ${diagrams === 1 ? "visual" : "visuals"}`
                        : ""}
                    </small>
                  )}
                  {item === "draft" && section && busy && displayedStage === "sections" && (
                    <small dir="auto">Writing {section.h2Text}</small>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className={styles.preview} data-scanning={busy}>
          <div className={styles.scannerHeader}>
            <span className={styles.scannerBadge}>
              <Radar
                size={13}
                className={busy ? styles.pulseIcon : undefined}
                aria-hidden="true"
              />
              Live preview · {scannerStageLabel}
            </span>
            {telemetryNote && (
              <span className={styles.telemetryPill}>{telemetryNote}</span>
            )}
          </div>

          {renderStageScannerBody()}

          {writingNextSection && (
            <div className={styles.nextSection}>
              <p className={styles.label} dir="auto">
                In progress · {section.h2Text}
                <WorkingDots active={busy} />
              </p>
              <div className={styles.skeleton} data-busy="true" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
        </div>
      </div>

      <section className={styles.stageSection} aria-labelledby="writer-stage-heading">
        <h3 id="writer-stage-heading">Writing stages</h3>
        <ul className={styles.stageGrid}>
          {orderedStages.map((stage) => {
            const { label, Icon } = stageDisplay[stage.id];
            const thisIdx = ORDERED_STAGE_IDS.indexOf(stage.id);
            const isSingleActive = busy && !isDone && stage.id === displayedStage;
            const isSkippedResolved =
              stage.status === "skipped" &&
              (isDone || !busy || (thisIdx >= 0 && thisIdx < displayedStageIdx));
            const isDoneVisual =
              isDone ||
              isSkippedResolved ||
              (stage.status === "done" &&
                (!busy || (thisIdx >= 0 && thisIdx < displayedStageIdx))) ||
              (thisIdx >= 0 &&
                thisIdx < displayedStageIdx &&
                stage.status !== "error");
            const isErrorState =
              stage.status === "error" || (stage.status === "active" && !busy && !paused);

            const state = isSingleActive
              ? "Working"
              : isSkippedResolved
                ? "Complete · Brief mode"
                : isDoneVisual
                  ? "Complete"
                  : paused && stage.id === displayedStage
                    ? "Paused"
                    : isErrorState
                      ? "Needs attention"
                      : "Waiting";

            const StageIcon = isSingleActive ? Loader2 : isDoneVisual ? Check : Icon;
            return (
              <li
                key={stage.id}
                className={styles.stageCard}
                data-active={isSingleActive}
                data-done={isDoneVisual}
              >
                <span className={styles.stageIcon}>
                  <StageIcon
                    size={15}
                    strokeWidth={isDoneVisual ? 2.4 : 2}
                    className={isSingleActive ? styles.spinner : undefined}
                    aria-hidden="true"
                  />
                </span>
                <div className={styles.stageText}>
                  <strong>{label}</strong>
                  <small>{state}</small>
                  {stage.detail && <p dir="auto">{stage.detail}</p>}
                </div>
              </li>
            );
          })}
          <li
            className={styles.stageCard}
            data-active={false}
            data-done={isDone}
          >
            <span className={styles.stageIcon}>
              {isDone ? (
                <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Sparkles size={15} aria-hidden="true" />
              )}
            </span>
            <div className={styles.stageText}>
              <strong>Article AI &amp; Knowledge Context</strong>
              <small>{isDone ? "Complete" : "Waiting"}</small>
              <p>
                {isDone
                  ? "Website Brand DNA & live article structure synced for AI editing."
                  : "Syncs Brand DNA & final article structure once writing completes."}
              </p>
            </div>
          </li>
        </ul>
      </section>
    </section>
  );
}
