"use client";

import React, { useId, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileCheck2,
  Globe,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import {
  computeContentScorecard,
  workspace,
  type ContentScoreTermItem,
} from "./model";
import { formatResearchAndVerificationLogMarkdown } from "./niche-policies";
import { saveBlob } from "./assets";
import { normalizeTrackedTerm } from "./term-matches";
import { writerAuthoritySignals } from "./authority-signals";
import { writerCitationReadiness } from "./citation-readiness";
import { documentHeadings } from "./WriterInspector";
import type { Project } from "./types";
import { CompetitorBenchmarkBar } from "./competitor-tools/CompetitorBenchmarkBar";
import type {
  MissingTermsSuggestion,
  SerpBenchmarkInput,
} from "./competitor-tools/serp-benchmark";
import styles from "./workspace.module.css";

type Props = {
  project: Project;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectTerm: (term: string) => void;
  onSelectHeading: (sectionId: string, headingText: string) => void;
  onRunResearch: () => void;
  researchBusy?: boolean;
  researchNotice?: string;
  inspectorView?: "score" | "fixes" | "brief_log";
  onJumpToHeading?: (index: number) => void;
  onOpenTerms?: () => void;
  onPlanTerm?: (term: string) => void;
  onUpdateTrackedTerms?: (update: (terms: string[]) => string[]) => void;
  onFixWithAi?: (label: string, detail: string) => void;
  onInsertBlock?: (suggestion: MissingTermsSuggestion) => void;
};

type ScoreTab = "keywords" | "headings" | "fixes" | "brief_log";

function StatusBadge({
  actual,
  min,
  max,
}: {
  actual: number;
  min: number;
  max: number;
}) {
  if (actual >= min && actual <= max) {
    return (
      <span className={styles.scoreStatOk} title={`Within target ${min}–${max}`}>
        <CheckCircle2 size={13} />
      </span>
    );
  }
  if (actual > max) {
    return (
      <span className={styles.scoreStatOver} title={`Above target ${min}–${max}`}>
        <ArrowUp size={13} />
      </span>
    );
  }
  return (
    <span className={styles.scoreStatUnder} title={`Below target ${min}–${max}`}>
      <ArrowDown size={13} />
    </span>
  );
}

function ResearchModeLabel({
  mode,
  serpPlanGated,
}: {
  mode: "live-google-grounding" | "live-serp-api" | "public-reference" | "brief-only";
  serpPlanGated?: boolean;
}) {
  if (mode === "live-google-grounding" || mode === "live-serp-api") {
    return "Live Google SERP";
  }
  if (serpPlanGated) {
    return "Standard (Site & Brief)";
  }
  if (mode === "public-reference") return "Public Web Sampled";
  return "Brief Only";
}

export function ContentScorePanel({
  project,
  collapsed,
  onToggleCollapse,
  onSelectTerm,
  onSelectHeading,
  onRunResearch,
  researchBusy,
  researchNotice,
  inspectorView,
  onJumpToHeading,
  onFixWithAi,
  onOpenTerms,
  onPlanTerm,
  onUpdateTrackedTerms,
  onInsertBlock,
}: Props) {
  const [tab, setActiveTab] = useState<ScoreTab>("keywords");
  const [filter, setFilter] = useState<"all" | "missing" | "done">("all");
  const [query, setQuery] = useState("");
  const [customTerm, setCustomTerm] = useState("");
  const [termFeedback, setTermFeedback] = useState("");
  const addTrackedTerm = () => {
    const term = normalizeTrackedTerm(customTerm);
    if (term.length < 2 || term.length > 100) {
      setTermFeedback("Enter a term of 2–100 characters.");
      return;
    }
    if (scorecard.terms.some((item) => item.term.toLowerCase() === term.toLowerCase())) {
      setTermFeedback("This term is already tracked.");
      return;
    }
    if ((w.trackedTerms?.length || 0) >= 20) {
      setTermFeedback("Remove a custom term before adding another (20 maximum).");
      return;
    }
    onUpdateTrackedTerms?.((terms) => [...terms, term]);
    setCustomTerm("");
    setQuery("");
    setFilter("all");
    setTermFeedback("");
  };
  const activeTab = inspectorView === "score" || !inspectorView ? tab : inspectorView;
  const scorecard = useMemo(() => computeContentScorecard(project), [project]);
  const missingTerms = useMemo(
    () =>
      scorecard.terms
        .filter((term) => term.actual < term.min)
        .map((term) => term.term),
    [scorecard.terms],
  );
  const benchmarkInput = useMemo<SerpBenchmarkInput>(() => {
    const coveredTerms = scorecard.terms.filter((t) => t.actual >= t.min).length;
    return {
      draftWords: scorecard.structure.words.actual,
      draftHeadings: scorecard.structure.headings.actual,
      draftImages: scorecard.structure.images.actual,
      coveredTerms,
      totalTerms: scorecard.terms.length,
      competitorAvgWords: Math.round(
        (scorecard.structure.words.min + scorecard.structure.words.max) / 2,
      ),
      competitorAvgHeadings: Math.round(
        (scorecard.structure.headings.min + scorecard.structure.headings.max) / 2,
      ),
      competitorAvgImages: Math.round(
        (scorecard.structure.images.min + scorecard.structure.images.max) / 2,
      ),
    };
  }, [scorecard]);
  const draftExcerpt = useMemo(
    () =>
      project.sections
        .map((sec) => sec.bodyMarkdown || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 600),
    [project.sections],
  );
  const benchmarkTitle =
    project.metaPack.h1Title ||
    project.projectTitle ||
    project.keywordCluster.primaryKeyword ||
    "Untitled Article";
  const citation = useMemo(() => inspectorView === "score" ? writerCitationReadiness(project) : null, [project, inspectorView]);
  const authority = useMemo(() => writerAuthoritySignals(project), [project]);
  const w = workspace(project);
  const headings = useMemo(() => inspectorView === "score" ? documentHeadings(project) : [], [project, inspectorView]);
  const terms = inspectorView === "score" ? scorecard.terms.filter((term) =>
    term.term.toLowerCase().includes(query.trim().toLowerCase()) &&
    (filter === "all" || (filter === "missing" ? term.actual < term.min : term.status === "optimal")),
  ) : scorecard.terms;

  const gaugeGradientId = useId();
  // Unified 100-point scale: 90 pts Core SEO + 10 pts Universal 4-Pillar E-E-A-T & Human Polish
  const score =
    scorecard.overallScore > 0
      ? Math.max(
          5,
          Math.min(100, Math.round(scorecard.overallScore * 0.9) + authority.eeatScore),
        )
      : 0;
  const arcLen = Math.PI * 82; // ~257.6
  const dashOffset = arcLen * (1 - score / 100);
  const theta = Math.PI - (score / 100) * Math.PI;
  const markerX = 110 + 82 * Math.cos(theta);
  const markerY = 108 - 82 * Math.sin(theta);

  const scoreToneClass =
    score >= 78
      ? styles.scoreToneGood
      : score >= 55
        ? styles.scoreToneMid
        : styles.scoreToneLow;

  const gauge = (
    <svg
      viewBox="0 0 220 124"
      className={styles.scoreGaugeSvg}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gaugeGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="52%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <path
        d="M 28 108 A 82 82 0 0 1 192 108"
        fill="none"
        stroke="currentColor"
        className={styles.scoreGaugeTrack}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 28 108 A 82 82 0 0 1 192 108"
        fill="none"
        stroke={`url(#${gaugeGradientId})`}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={arcLen}
        strokeDashoffset={dashOffset}
      />
      <circle
        cx={markerX}
        cy={markerY}
        r="6.5"
        className={styles.scoreGaugeKnob}
        strokeWidth="2.5"
      />
    </svg>
  );

  const voice = (
    <div className={styles.scoreVoiceBox}>
      <div className={styles.scoreVoiceTitle}>
        <Globe size={13} />
        <strong>Brand Voice DNA</strong>
      </div>
      <p>
        {w.research?.brandVoice
          ? `${w.research.brandVoice.voiceSummary} (${w.research.brandVoice.pointOfView}, ${w.research.brandVoice.sentenceRhythm})`
          : w.brandVoiceOverride?.voiceSummary
            ? w.brandVoiceOverride.voiceSummary
            : project.brandSiteUrl
              ? `Connected: ${project.brandSiteUrl}`
              : "Neutral editorial voice (no website connected)"}
      </p>
    </div>
  );

  const eeatChecklist = (
    <details className={styles.citationReadiness}>
      <summary>
        <span>E-E-A-T &amp; Authority</span>
        <strong
          aria-label={`${authority.passed} of ${authority.total} E-E-A-T pillars met, ${authority.eeatScore} of ${authority.maxEeatScore} points`}
        >
          {authority.passed}/{authority.total} · +{authority.eeatScore}/{authority.maxEeatScore}
        </strong>
        <ChevronRight size={14} aria-hidden="true" />
      </summary>
      <ul>
        {authority.checks.map((check) => (
          <li key={check.id}>
            <span>
              <strong>{check.label}</strong>
              <small>{check.detail}</small>
            </span>
            <span data-passed={check.passed}>
              {check.passed ? `+${check.points}/${check.maxPoints}` : `0/${check.maxPoints}`}
            </span>
          </li>
        ))}
      </ul>
      <p>
        Universal 4-pillar E-E-A-T scoring (10 of 100 Content Score pts). Human-Reviewed ✓ rewards real post-draft polish once—never spam edits.
      </p>
    </details>
  );

  if (collapsed) {
    return (
      <aside className={styles.scoreRailCollapsed} aria-label="Content Score summary">
        <button
          type="button"
          className={styles.scoreExpandRailBtn}
          onClick={onToggleCollapse}
          aria-label="Open Content Score inspector"
          title="Open Content Score & SERP benchmarks"
        >
          <ChevronLeft size={16} />
          <span className={`${styles.scoreRailBadge} ${scoreToneClass}`}>
            {score}
          </span>
          <span className={styles.scoreRailLabel}>Score</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className={styles.scoreSidebar} data-inspector-view={inspectorView} aria-label={inspectorView === "fixes" ? "Article fixes" : inspectorView === "brief_log" ? "Brief and verification log" : "Content score"}>
      {inspectorView === "score" && <>
        <div
          data-testid="unified-content-score-card"
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#14171D]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Content Score
            </span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
              Target {scorecard.targetBenchmark}+
            </span>
          </div>

          <div className="mt-2 flex flex-col items-center justify-center pb-1 pt-2">
            <div className="relative flex w-[188px] flex-col items-center">
              {gauge}
              <div className="-mt-12 flex flex-col items-center text-center">
                <strong className={`${scoreToneClass} text-3xl font-extrabold leading-none tracking-tight tabular-nums`}>
                  {score}
                  <span className="ml-0.5 text-xs font-semibold text-slate-400">/100</span>
                </strong>
                <span className="mt-1.5 inline-flex items-center rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                  {score >= 80 ? "Publish-Ready" : score >= 60 ? "Good Progress" : "Needs Optimization"}
                </span>
                <span className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <ResearchModeLabel mode={scorecard.researchMode} serpPlanGated={scorecard.serpPlanGated} />
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-slate-200/80 pt-3 text-center dark:border-white/[0.08]">
            <div title={`Target ${scorecard.structure.words.min}–${scorecard.structure.words.max}`}>
              <p className="flex items-center justify-center gap-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {scorecard.structure.words.actual.toLocaleString()}
                <StatusBadge {...scorecard.structure.words} />
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Words</p>
            </div>
            <div title={`Target ${scorecard.structure.headings.min}–${scorecard.structure.headings.max}`}>
              <p className="flex items-center justify-center gap-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {scorecard.structure.headings.actual}
                <StatusBadge {...scorecard.structure.headings} />
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Headings</p>
            </div>
            <div title="Optimal NLP terms covered">
              <p className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {scorecard.terms.filter((t) => t.status === "optimal").length}/{scorecard.terms.length}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">NLP Terms</p>
            </div>
            <div title={`Target ${scorecard.structure.images.min}–${scorecard.structure.images.max}`}>
              <p className="flex items-center justify-center gap-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {scorecard.structure.images.actual}
                <StatusBadge {...scorecard.structure.images} />
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Images</p>
            </div>
          </div>

          {scorecard.researchMode === "brief-only" && !scorecard.serpPlanGated && (
            <button
              type="button"
              className={`${styles.scoreGroundBtn} mt-3 w-full justify-center`}
              onClick={onRunResearch}
              disabled={researchBusy}
            >
              <RefreshCw size={13} className={researchBusy ? styles.spinIcon : undefined} />
              {researchBusy ? "Benchmarking SERP…" : "Benchmark against live competitors"}
            </button>
          )}
          {researchNotice && (
            <p className={styles.researchNotice} role="status">
              {researchNotice}
            </p>
          )}
        </div>
        <CompetitorBenchmarkBar
          articleTitle={benchmarkTitle}
          currentExcerpt={draftExcerpt}
          missingTerms={missingTerms}
          benchmarkInput={benchmarkInput}
          onInsertBlock={onInsertBlock}
          className="my-2.5"
        />
        {citation && <details className={styles.citationReadiness}>
          <summary>
            <span>AI citation readiness</span>
            <strong aria-label={`${citation.passed} of ${citation.checks.length} checks met`}>{citation.passed}/{citation.checks.length}</strong>
            <ChevronRight size={14} aria-hidden="true" />
          </summary>
          <ul>
            {citation.checks.map((check) => (
              <li key={check.id}>
                <span><strong>{check.label}</strong><small>{check.detail}</small></span>
                <span data-passed={check.passed}>{check.passed ? "Met" : "Review"}</span>
              </li>
            ))}
          </ul>
          <p>Draft checks for editorial review. AI search services choose what they cite.</p>
        </details>}
        {eeatChecklist}
        <div className={styles.scoreTabs} aria-label="Score details">
          <button type="button" aria-pressed={activeTab === "keywords"} onClick={() => { setActiveTab("keywords"); setQuery(""); }}>Terms ({scorecard.terms.length})</button>
          <button type="button" aria-pressed={activeTab === "headings"} onClick={() => { setActiveTab("headings"); setQuery(""); }}>Headings ({headings.length})</button>
        </div>
        <div className={styles.scoreFilters}>
          <input type="search" aria-label={activeTab === "keywords" ? "Find a term" : "Find a heading"}
            placeholder={activeTab === "keywords" ? "Find a term…" : "Find a heading…"}
            value={query} onChange={(event) => setQuery(event.target.value)} />
          {activeTab === "keywords" && <div aria-label="Filter terms">
            {(["all", "missing", "done"] as const).map((choice) => (
              <button type="button" key={choice} aria-pressed={filter === choice} onClick={() => setFilter(choice)}>{choice}</button>
            ))}
          </div>}
        </div>
      </>}
      {!inspectorView && <>
      <div className={styles.scoreTopBar}>
        <div className={styles.scoreTopTitle}>
          <span>Content Score</span>
          <span className={styles.scoreModePill}>
            <ResearchModeLabel mode={scorecard.researchMode} serpPlanGated={scorecard.serpPlanGated} />
          </span>
        </div>
        <button
          type="button"
          className={styles.scoreCollapseBtn}
          onClick={onToggleCollapse}
          aria-label="Collapse Content Score panel"
          title="Collapse score inspector"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Semi-Circular Speedometer Gauge */}
      <div className={styles.scoreGaugeWrap}>
        {gauge}
        <div className={styles.scoreGaugeCenter}>
          <span className={styles.scoreBenchmarkChip}>
            Target {scorecard.targetBenchmark}+
          </span>
          <strong className={`${styles.scoreBigNumber} ${scoreToneClass}`}>
            {score}
            <span>/100</span>
          </strong>
        </div>

        {scorecard.researchMode === "brief-only" && !scorecard.serpPlanGated ? (
          <button
            type="button"
            className={styles.scoreGroundBtn}
            onClick={onRunResearch}
            disabled={researchBusy}
          >
            <RefreshCw size={12} className={researchBusy ? styles.spinIcon : undefined} />
            {researchBusy ? "Benchmarking SERP…" : "Run Live Competitor Analysis"}
          </button>
        ) : null}
        {researchNotice && <p className={styles.researchNotice} role="status">{researchNotice}</p>}
      </div>

      <CompetitorBenchmarkBar
        articleTitle={benchmarkTitle}
        currentExcerpt={draftExcerpt}
        missingTerms={missingTerms}
        benchmarkInput={benchmarkInput}
        onInsertBlock={onInsertBlock}
        className="my-2.5"
      />

      {eeatChecklist}

      {/* 2x2 Structure Grid */}
      <div className={styles.scoreSectionHead}>
        <span>Structure</span>
        <small>
          {w.research?.competitorBenchmarks?.analyzedPages.length
            ? `Based on ${w.research.competitorBenchmarks.analyzedPages.length} SERP pages`
            : "Editorial benchmark"}
        </small>
      </div>
      <div className={styles.scoreStructGrid}>
        <div className={styles.scoreStructCell}>
          <span>Words</span>
          <strong>
            {scorecard.structure.words.actual.toLocaleString()}
            <StatusBadge
              actual={scorecard.structure.words.actual}
              min={scorecard.structure.words.min}
              max={scorecard.structure.words.max}
            />
          </strong>
          <small>
            {scorecard.structure.words.min.toLocaleString()} –{" "}
            {scorecard.structure.words.max.toLocaleString()}
          </small>
        </div>
        <div className={styles.scoreStructCell}>
          <span>Headings (H2)</span>
          <strong>
            {scorecard.structure.headings.actual}
            <StatusBadge
              actual={scorecard.structure.headings.actual}
              min={scorecard.structure.headings.min}
              max={scorecard.structure.headings.max}
            />
          </strong>
          <small>
            {scorecard.structure.headings.min} – {scorecard.structure.headings.max}
          </small>
        </div>
        <div className={styles.scoreStructCell}>
          <span>Paragraphs</span>
          <strong>
            {scorecard.structure.paragraphs.actual}
            <StatusBadge
              actual={scorecard.structure.paragraphs.actual}
              min={scorecard.structure.paragraphs.min}
              max={scorecard.structure.paragraphs.max}
            />
          </strong>
          <small>
            {Math.round(scorecard.structure.paragraphs.min)} –{" "}
            {Math.round(scorecard.structure.paragraphs.max)}
          </small>
        </div>
        <div className={styles.scoreStructCell}>
          <span>Images</span>
          <strong>
            {scorecard.structure.images.actual}
            <StatusBadge
              actual={scorecard.structure.images.actual}
              min={scorecard.structure.images.min}
              max={scorecard.structure.images.max}
            />
          </strong>
          <small>
            {scorecard.structure.images.min} – {scorecard.structure.images.max}
          </small>
        </div>
      </div>

      {/* Anti-stuffing alert */}
      {scorecard.stuffedPrimary && (
        <button
          type="button"
          className={styles.scoreStuffAlert}
          onClick={() =>
            project.keywordCluster.primaryKeyword.trim() &&
            onSelectTerm(project.keywordCluster.primaryKeyword.trim())
          }
        >
          <AlertTriangle size={14} />
          <span>
            Primary keyword is overused. Click to jump &amp; vary wording naturally.
          </span>
        </button>
      )}

      {/* Collapsible Research Brief & Verification Log Summary Drawer */}
      {(w.research || w.verificationLog) && (
        <details className={styles.scoreLogDrawer}>
          <summary className={styles.scoreLogDrawerSummary}>
            <FileCheck2 size={14} className="shrink-0" />
            <span className={styles.scoreLogTitle}>Brief &amp; Verify Log</span>
            <small>
              {w.verificationLog
                ? w.verificationLog.verificationStatus === "passed"
                  ? "Verified"
                  : w.verificationLog.verificationStatus === "passed-with-repairs"
                    ? `${w.verificationLog.repairsApplied.length} repaired`
                    : "Review needed"
                : w.research?.briefContract
                  ? "Brief ready"
                  : "Ready"}
            </small>
          </summary>
          <div className={styles.scoreLogDrawerBody}>
            {w.research?.briefContract ? (
              <p>
                <strong>Strategy:</strong> {w.research.briefContract.archetypeLabel} ·{" "}
                {w.research.briefContract.nicheLabel} ({w.research.briefContract.lengthMode} length ·{" "}
                {w.research.briefContract.resolvedTone})
              </p>
            ) : null}
            {w.verificationLog ? (
              <p>
                <strong>Audit:</strong>{" "}
                {w.verificationLog.fullTextCharsAudited.toLocaleString()} chars ·{" "}
                {w.verificationLog.repairsApplied.length} repair(s) ·{" "}
                {w.verificationLog.warnings.length} warning(s)
              </p>
            ) : null}
            <div className={styles.scoreLogActionRow}>
              <button
                type="button"
                className={styles.scoreGroundBtn}
                onClick={() => setActiveTab("brief_log")}
              >
                Open Full Brief &amp; Log Tab
              </button>
              <button
                type="button"
                className={styles.scoreGroundBtn}
                onClick={() => {
                  const mdLog = formatResearchAndVerificationLogMarkdown(project);
                  const slug =
                    project.metaPack.urlSlug ||
                    project.keywordCluster.primaryKeyword
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-") ||
                    "article";
                  saveBlob(
                    `${slug}-research-verification-log.md`,
                    mdLog,
                    "text/markdown;charset=utf-8",
                  );
                }}
              >
                <Download size={13} className="shrink-0" /> Export Log (.md)
              </button>
            </div>
          </div>
        </details>
      )}

      {/* Inspector Tabs: Keywords | Headings | Fixes | Brief & Log */}
      <div className={styles.scoreTabs} role="tablist" aria-label="Score details">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "keywords"}
          onClick={() => setActiveTab("keywords")}
        >
          Terms ({scorecard.terms.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "headings"}
          onClick={() => setActiveTab("headings")}
        >
          Headings ({project.sections.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "fixes"}
          onClick={() => setActiveTab("fixes")}
        >
          Fixes ({scorecard.issues.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "brief_log"}
          onClick={() => setActiveTab("brief_log")}
        >
          Brief &amp; Log
        </button>
      </div>

      </>}

      <div className={styles.scoreTabBody}>
        {activeTab === "keywords" && <>
          {inspectorView === "score" && <details className={styles.termTools}>
            <summary>Term sources &amp; custom tracking</summary>
            <p>Terms come from the article’s brief and saved draft research. Counts are exact phrases in the current draft. Ranges are editorial guides and make up 25 of 100 score points.</p>
            <p>Custom terms track mentions without changing the score.</p>
            {onUpdateTrackedTerms && <form onSubmit={(event) => { event.preventDefault(); addTrackedTerm(); }}>
              <input aria-label="Custom term" placeholder="Enter a keyword or phrase" value={customTerm} maxLength={100}
                onChange={(event) => { setCustomTerm(event.target.value); setTermFeedback(""); }} />
              <button type="submit">Add term</button>
            </form>}
            {termFeedback && <small role="status">{termFeedback}</small>}
          </details>}
          <div className={styles.scoreTermList}>
            {terms.length ? (
              terms.map((item: ContentScoreTermItem) => {
                const label = item.source === "custom" ? "Custom" : item.category === "primary"
                  ? "Focus keyword" : item.source === "research" ? "Draft research" : "Brief";
                const count = item.source === "custom" ? String(item.actual) : `${item.actual} / ${item.min}–${item.max}`;
                const termText = <span className={styles.termText}><strong>{item.term}</strong><small>{label}</small></span>;
                return <div className={styles.termRow} key={item.term} data-term-status={item.status}>
                  {item.actual ? (
                    <button type="button" className={styles.termMatchButton} onClick={() => onSelectTerm(item.term)}
                      title={`Find ${item.actual} exact match${item.actual === 1 ? "" : "es"} in draft`}>
                      {termText}<small className={styles.termCount}>{count}</small>
                    </button>
                  ) : (
                    <div className={styles.termMissing}>
                      {termText}<small className={styles.termCount}>{count}</small>
                    </div>
                  )}
                  {(!item.actual || item.source === "custom") && onPlanTerm && <button type="button" className={styles.termRowAction}
                    aria-label={`Plan coverage for ${item.term}`} title="Plan coverage in Article AI"
                    onClick={() => onPlanTerm(item.term)}><Sparkles size={14} /></button>}
                  {item.source === "custom" && onUpdateTrackedTerms && <button type="button" className={styles.termRowAction}
                    aria-label={`Remove ${item.term} from tracking`} title="Remove custom term"
                    onClick={() => onUpdateTrackedTerms((list) => list.filter((entry) => normalizeTrackedTerm(entry).toLowerCase() !== item.term.toLowerCase()))}><X size={14} /></button>}
                </div>;
              })
            ) : (
              <p className={styles.leftMetaSub}>
                {scorecard.terms.length ? "No terms match your filters." : "Add a primary keyword or benchmark against live competitors to see suggested terms."}
              </p>
            )}
          </div>
        </>}

        {activeTab === "headings" && (
          <div className={styles.scoreHeadingList}>
            {inspectorView === "score" ? (
              headings.some(({ text }) => text.trim() && text.toLowerCase().includes(query.trim().toLowerCase()))
                ? headings.map(({ text, level }, index) => (
                  text.trim() && text.toLowerCase().includes(query.trim().toLowerCase()) &&
                  <button type="button" key={index} className={styles.scoreHeadingItem} onClick={() => onJumpToHeading?.(index)}>
                    <span className={styles.scoreHeadingTag}>H{level}</span><span>{text}</span>
                  </button>
                ))
                : <p className={styles.leftMetaSub}>{query.trim() ? "No headings match your search." : "Add a heading in the editor to see it here."}</p>
            ) : <>
            {project.metaPack.h1Title ? (
              <button
                type="button"
                className={styles.scoreHeadingItem}
                onClick={() => onSelectHeading("", project.metaPack.h1Title)}
              >
                <span className={styles.scoreHeadingTag}>H1</span>
                <strong>{project.metaPack.h1Title}</strong>
              </button>
            ) : null}
            {project.sections.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className={styles.scoreHeadingItem}
                onClick={() => onSelectHeading(sec.id, sec.h2Text)}
              >
                <span className={styles.scoreHeadingTag}>H2.{idx + 1}</span>
                <span>{sec.h2Text}</span>
              </button>
            ))}
            </>}
            {scorecard.repeatedOpeners.length > 0 && (
              <p className={styles.scoreWarnNote}>
                Repeated opening hook detected ({scorecard.repeatedOpeners[0]}…). Vary H2 leads.
              </p>
            )}
          </div>
        )}

        {activeTab === "fixes" && (
          <div className={styles.scoreFixList}>
            {inspectorView && <div className={styles.seoInspectorTitle}>
              <h3>Draft fixes ({scorecard.issues.length})</h3>
              {onOpenTerms && <button type="button" onClick={onOpenTerms}>Tracked terms</button>}
            </div>}
            {scorecard.issues.length ? (
              scorecard.issues.map((issue) => (
                inspectorView ? <div key={issue.id} className={styles.inspectorFix}>
                  <strong>{issue.label}</strong>
                  <p>{issue.detail}</p>
                  <div>
                    {issue.searchTerm && <button type="button" onClick={() => onSelectTerm(issue.searchTerm!)}>Jump to issue</button>}
                    {onFixWithAi && <button type="button" onClick={() => onFixWithAi(issue.label, issue.detail)}>Fix with Article AI</button>}
                  </div>
                </div> : <button
                  key={issue.id}
                  type="button"
                  className={`${styles.scoreFixCard} ${
                    issue.severity === "error"
                      ? styles.scoreFixErr
                      : styles.scoreFixWarn
                  }`}
                  onClick={() => {
                    if (issue.searchTerm) onSelectTerm(issue.searchTerm);
                  }}
                >
                  <strong>{issue.label}</strong>
                  <span>{issue.detail}</span>
                </button>
              ))
            ) : (
              <div className={styles.scoreAllClear}>
                <Sparkles size={14} /> Structure, diversity, and readability look well-balanced.
              </div>
            )}

            {!inspectorView && voice}
          </div>
        )}

        {activeTab === "brief_log" && (
          <div className={styles.scoreBriefLogPanel}>
            {inspectorView && voice}
            {w.verificationLog ? (
              <div className={styles.scoreAxisGrid}>
                <div>
                  <span>Research</span>
                  <strong>{w.verificationLog.researchStatus}</strong>
                </div>
                <div>
                  <span>Draft</span>
                  <strong>{w.verificationLog.draftStatus}</strong>
                </div>
                <div>
                  <span>Verifier</span>
                  <strong>{w.verificationLog.verificationStatus}</strong>
                </div>
                <div>
                  <span>Assets</span>
                  <strong>{w.verificationLog.enrichmentStatus}</strong>
                </div>
              </div>
            ) : null}

            {w.research?.briefContract ? (
              <div className={styles.scoreVoiceBox}>
                <strong>{w.research.briefContract.archetypeLabel}</strong>
                <p>
                  <strong>Niche Policy:</strong> {w.research.briefContract.nicheLabel} (
                  {w.research.briefContract.editorialStrictness})
                </p>
                <p>
                  <strong>Length ({w.research.briefContract.lengthMode}):</strong>{" "}
                  {w.research.briefContract.lengthRationale}
                </p>
                <p>
                  <strong>Tone ({w.research.briefContract.toneMode}):</strong>{" "}
                  {w.research.briefContract.resolvedTone}
                </p>
              </div>
            ) : null}

            {w.verificationLog?.repairsApplied.length ? (
              <div className={styles.scoreVoiceBox}>
                <strong>
                  Auto-Repairs Applied ({w.verificationLog.repairsApplied.length})
                </strong>
                <ul className={styles.scoreLogList}>
                  {w.verificationLog.repairsApplied.map((rep, idx) => (
                    <li key={`rep-${idx}`}>{rep}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {w.claimAudit && w.claimAudit.totalClaimsChecked > 0 ? (
              <div className={styles.scoreVoiceBox}>
                <strong>
                  Claim Verification Audit ({w.claimAudit.verifiedCount}/{w.claimAudit.totalClaimsChecked} grounded
                  {w.claimAudit.needsVerificationCount > 0
                    ? ` · ${w.claimAudit.needsVerificationCount} to verify`
                    : " · 100% verified"}
                  )
                </strong>
                <ul className={styles.scoreLogList}>
                  {w.claimAudit.items.slice(0, 12).map((item) => (
                    <li key={item.id}>
                      <em>
                        [
                        {item.status === "verified_vault"
                          ? "Vault"
                          : item.status === "verified_interview"
                            ? "Interview"
                            : item.status === "verified_research"
                              ? "Research"
                              : "Verify"}
                        ]
                      </em>{" "}
                      <strong>{item.metricValue}</strong> ({item.sectionHeading}): {item.claimText}
                      {item.matchedSourceLabel ? ` — ${item.matchedSourceLabel}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {w.research?.vaultEvidenceChunks && w.research.vaultEvidenceChunks.length > 0 ? (
              <div className={styles.scoreVoiceBox}>
                <strong>
                  Brand Knowledge Vault Matches ({w.research.vaultEvidenceChunks.length} chunks)
                </strong>
                <ul className={styles.scoreLogList}>
                  {Array.from(
                    new Map(
                      w.research.vaultEvidenceChunks.map((c) => [c.assetId, c]),
                    ).values(),
                  ).map((chunk) => (
                    <li key={chunk.assetId}>
                      <em>[{chunk.assetKind}]</em> {chunk.assetTitle}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {w.verificationLog?.claimsChecked.length ? (
              <div className={styles.scoreVoiceBox}>
                <strong>
                  Verification Ledger ({w.verificationLog.fullTextCharsAudited.toLocaleString()} chars)
                </strong>
                <ul className={styles.scoreLogList}>
                  {w.verificationLog.claimsChecked.map((c) => (
                    <li key={c.id}>
                      <em>[{c.status}]</em> {c.claimText} — {c.detail}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {w.research?.externalLinks.length ? (
              <div className={styles.scoreVoiceBox}>
                <strong>Grounded Sources ({w.research.externalLinks.length})</strong>
                <ul className={styles.scoreLogList}>
                  {w.research.externalLinks.map((ext) => (
                    <li key={ext.url}>
                      <a href={ext.url} target="_blank" rel="noreferrer noopener">
                        {ext.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <button
              type="button"
              className={styles.scoreGroundBtn}
              onClick={() => {
                const mdLog = formatResearchAndVerificationLogMarkdown(project);
                const slug =
                  project.metaPack.urlSlug ||
                  project.keywordCluster.primaryKeyword
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-") ||
                  "article";
                saveBlob(
                  `${slug}-research-verification-log.md`,
                  mdLog,
                  "text/markdown;charset=utf-8",
                );
              }}
            >
              <Download size={13} className="shrink-0" /> Export Research &amp; Verification Log (.md)
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
