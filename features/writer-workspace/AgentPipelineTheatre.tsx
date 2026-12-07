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
  editorial_review: "readability_eeat",
};

const SUB_STEP_CEILING: Record<WriterSubStep, number> = {
  brief_policy: 9,
  internal_links: 15,
  web_research: 21,
  keyword_intent: 25,
  serp_outline: 28,
  featured_image: 30,
  draft_section: 89,
  editorial_review: 99,
};

const STAGE_MIN_DWELL_MS = 3800;

function hostFromUrl(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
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
  const { run, research, featuredBanner, serpTitles } = workspace(project);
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
  const diagrams = written.filter((item) => item.infographicConfig?.nodes?.length).length;
  const step =
    job?.step ??
    (run.stage === "sections"
      ? "draft"
      : run.stage === "outline" || run.stage === "serp_meta" || run.stage === "featured_image"
        ? "outline"
        : "research");
  const activeStep = steps.indexOf(step);

  // Determine the single canonical backend active stage
  const backendActiveStage: PipelineStageId = useMemo(() => {
    if (job?.subStep && SUB_STEP_TO_STAGE[job.subStep]) {
      return SUB_STEP_TO_STAGE[job.subStep];
    }
    const firstActive = rawStages.find((s) => s.status === "active");
    if (firstActive) return firstActive.id;
    if (run.stage && stageDisplay[run.stage]) return run.stage;
    return "analyze";
  }, [job?.subStep, rawStages, run.stage]);

  // Smooth step-by-step pacing: enforce ~3.8s visual dwell per stage so fast cached
  // stages transition calmly one-by-one rather than flashing or lighting up in parallel.
  const [displayedStage, setDisplayedStage] = useState<PipelineStageId>(backendActiveStage);
  const stageEnteredAtRef = useRef<number>(Date.now());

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

    const elapsed = Date.now() - stageEnteredAtRef.current;
    const waitMs = Math.max(0, STAGE_MIN_DWELL_MS - elapsed);
    const timer = window.setTimeout(() => {
      stageEnteredAtRef.current = Date.now();
      setDisplayedStage(nextStage);
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [backendActiveStage, displayedStage, busy, isDone]);

  // Smooth 1%-by-1% honest progress counter that never crosses the next backend milestone early
  const backendProgress =
    job?.progress ?? writerProgress(project, step, isDone, job?.subStep);

  const progressCeiling = useMemo(() => {
    if (isDone) return 100;
    if (step === "draft" && project.sections.length > 0) {
      const nextWritten = Math.min(project.sections.length, written.length + 1);
      const nextMilestone = 30 + Math.floor((60 * nextWritten) / project.sections.length);
      return Math.max(backendProgress, Math.min(90, nextMilestone - 1));
    }
    if (job?.subStep && SUB_STEP_CEILING[job.subStep]) {
      return Math.max(backendProgress, SUB_STEP_CEILING[job.subStep]);
    }
    if (step === "research") return Math.max(backendProgress, 14);
    if (step === "outline") return Math.max(backendProgress, 29);
    if (step === "review") return Math.max(backendProgress, 99);
    return Math.max(backendProgress, 90);
  }, [backendProgress, isDone, job?.subStep, project.sections.length, step, written.length]);

  const [displayProgress, setDisplayProgress] = useState<number>(backendProgress);

  useEffect(() => {
    if (isDone) {
      setDisplayProgress(100);
      return;
    }
    if (backendProgress < displayProgress && backendProgress <= 4) {
      // Reset cleanly when starting a brand-new job
      setDisplayProgress(backendProgress);
      return;
    }
    const timer = window.setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev < backendProgress) return prev + 1;
        if (busy && prev < progressCeiling) return prev + 1;
        return prev;
      });
    }, displayProgress < backendProgress ? 85 : 950);

    return () => window.clearInterval(timer);
  }, [backendProgress, busy, displayProgress, isDone, progressCeiling]);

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
  const writingNextSection = busy && section && section.id !== latest?.id;

  const displayedStageIdx = ORDERED_STAGE_IDS.indexOf(displayedStage);
  const scannerStageLabel = stageDisplay[displayedStage]?.label || "Article preview";
  const telemetryNote = job?.stepMeta?.cacheHit
    ? "Edge KV cache"
    : job?.stepMeta?.provider
      ? job.stepMeta.provider
      : undefined;

  // Render dynamic Stage-Aware Live Intelligence Scanner inside the preview box
  const renderStageScannerBody = () => {
    // 1. Live drafting / completed section preview
    if (latest && excerpt && (displayedStage === "sections" || displayedStageIdx >= 7)) {
      return (
        <>
          <p className={styles.scannerSubLabel}>Latest saved section</p>
          <h3 dir="auto">{latest.h2Text}</h3>
          <p dir="auto">
            {excerpt}
            {excerpt.length === 340 ? "…" : ""}
          </p>
        </>
      );
    }

    // 2. Featured Image progressive blurred banner preview
    if (displayedStage === "featured_image") {
      const headline =
        featuredBanner?.headline || writerProjectTitle(project);
      const subheadline =
        featuredBanner?.subheadline ||
        research?.analyzedIntent ||
        "Composing 16:9 hero banner composition & WCAG alt text...";
      const badge = featuredBanner?.badge || research?.briefContract?.archetypeLabel || "Featured Guide";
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
            {featuredBanner?.altScore
              ? `1200×630 hero ready · WCAG Alt Score ${featuredBanner.altScore}/100`
              : "Generating 16:9 visual composition & accessible alt description…"}
          </p>
        </div>
      );
    }

    // 3. Keywords & Search Intent scanner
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
            {primaryKw && (
              <span className={styles.primaryChip}>Focus: {primaryKw}</span>
            )}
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
              <span /><span /><span />
            </div>
          )}
        </div>
      );
    }

    // 4. Source Research live URL scanner
    if (displayedStage === "web_research") {
      const sources = (research?.externalLinks || []).slice(0, 4);
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            {sources.length
              ? `Grounded ${sources.length} authority sources for factual verification:`
              : "Scanning live web results & authority references…"}
          </p>
          {sources.length > 0 ? (
            <ul className={styles.scannerList}>
              {sources.map((src) => (
                <li key={src.url}>
                  <Globe size={13} aria-hidden="true" />
                  <div>
                    <strong dir="auto">{src.title || hostFromUrl(src.url)}</strong>
                    <small>{hostFromUrl(src.url)}</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
              <span /><span /><span />
            </div>
          )}
        </div>
      );
    }

    // 5. Internal Links live site scanner
    if (displayedStage === "internal_links") {
      const siteHost = project.brandSiteUrl ? hostFromUrl(project.brandSiteUrl) : "your site";
      return (
        <div className={styles.scannerStack}>
          <p className={styles.scannerHint}>
            {internalLinks.length
              ? `Matched ${internalLinks.length} internal pages on ${siteHost}:`
              : `Scanning ${siteHost} sitemap & top pages for contextual links…`}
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
              <span /><span /><span />
            </div>
          )}
        </div>
      );
    }

    // 6. SERP Metadata & Outline preview
    if (project.sections.length > 0 || displayedStage === "serp_meta" || displayedStage === "outline") {
      const previewTitle = project.metaPack.metaTitle || serpTitles?.[0] || writerProjectTitle(project);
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
            <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
              <span /><span /><span />
            </div>
          )}
        </div>
      );
    }

    // 7. Article Brief & Niche Policy analyzer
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
            Classifying brief format, target audience, and editorial accuracy policy…
          </p>
        )}
        <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
          <span /><span /><span />
        </div>
      </div>
    );
  };

  return (
    <section className={styles.panel} aria-label="Article generation">
      <header className={styles.header}>
        <div>
          <div className={styles.status} role="status">
            {busy && <Loader2 size={14} className={styles.spinner} aria-hidden="true" />}
            {status}
          </div>
          <h2 dir="auto">{writerProjectTitle(project)}</h2>
          {run.stageLabel?.startsWith("Retrying automatically") ? (
            <p>{run.stageLabel}</p>
          ) : (
            job && busy && <p>You can leave Studio. Writing will continue in the background.</p>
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
              <RotateCcw size={16} /> {job?.status === "failed" ? "Retry step" : "Resume writing"}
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
        <div className={styles.progressTrack} role="progressbar" aria-label="Article progress" aria-valuenow={displayProgress} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressFill} style={{ width: `${displayProgress}%` }} />
        </div>
        <strong>{displayProgress}%</strong>
      </div>

      {showTerminal && (
        <div className={styles.terminalPanel} role="region" aria-label="Pipeline live execution terminal log">
          <div className={styles.terminalHeader}>
            <span className={styles.terminalTitle}>
              <Terminal size={13} aria-hidden="true" />
              Pipeline Terminal · {job?.projectId || project.projectId} · stage:{job?.subStep || step}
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
                <div key={`${entry.ts}-${idx}`} className={styles.terminalLine} data-level={entry.level}>
                  {formatLogLine(entry)}
                </div>
              ))
            ) : (
              <div className={styles.terminalLine} data-level="info">
                Waiting for pipeline telemetry events on step &ldquo;{job?.subStep || step}&rdquo;...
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
          {steps.map((item, index) => (
            <li key={item} aria-current={item === step ? "step" : undefined}>
              <span className={styles.stepMarker}>
                {index < activeStep ? <Check size={14} aria-label="Complete" /> : index + 1}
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
                    {diagrams ? ` · ${diagrams} ${diagrams === 1 ? "visual" : "visuals"}` : ""}
                  </small>
                )}
                {item === "draft" && section && busy && (
                  <small dir="auto">Writing {section.h2Text}</small>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className={styles.preview} data-scanning={busy}>
          <div className={styles.scannerHeader}>
            <span className={styles.scannerBadge}>
              <Radar size={13} className={busy ? styles.pulseIcon : undefined} aria-hidden="true" />
              Live preview · {scannerStageLabel}
            </span>
            {telemetryNote && <span className={styles.telemetryPill}>{telemetryNote}</span>}
          </div>

          {renderStageScannerBody()}

          {writingNextSection && (
            <div className={styles.nextSection}>
              <p className={styles.label} dir="auto">
                In progress · {section.h2Text}
              </p>
              <div className={styles.skeleton} data-busy="true" aria-hidden="true">
                <span /><span /><span />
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
            // Strictly highlight ONLY ONE active stage card at a time while busy
            const isSingleActive = busy && stage.id === displayedStage;
            const isDoneVisual =
              (stage.status === "done" && (!busy || (thisIdx >= 0 && thisIdx < displayedStageIdx))) ||
              (thisIdx >= 0 && thisIdx < displayedStageIdx && stage.status !== "skipped" && stage.status !== "error");
            const isErrorState =
              stage.status === "error" || (stage.status === "active" && !busy && !paused);

            const state = isSingleActive
              ? "Working"
              : isDoneVisual
                ? "Complete"
                : paused && stage.id === displayedStage
                  ? "Paused"
                  : isErrorState
                    ? "Needs attention"
                    : stage.status === "skipped"
                      ? "Skipped"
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
          <li className={styles.stageCard} data-active={false} data-done={Boolean(research || written.length > 0)}>
            <span className={styles.stageIcon}>
              <Sparkles size={15} aria-hidden="true" />
            </span>
            <div className={styles.stageText}>
              <strong>Article AI &amp; Knowledge Context</strong>
              <small>{research || written.length > 0 ? "Loaded" : "Standby"}</small>
              <p>Website Brand DNA &amp; live article structure synced for AI editing.</p>
            </div>
          </li>
        </ul>
      </section>
    </section>
  );
}
