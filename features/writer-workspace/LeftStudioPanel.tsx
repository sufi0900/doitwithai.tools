"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  Link2,
  SlidersHorizontal,
  BookOpen,
  SearchCheck,
  Wand2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import {
  analyzeDocument,
  formatDuration,
  gradeLabel,
  targetPresets,
  type DocumentAnalysis,
  type IssueType,
} from "@/features/readability/engine";
import {
  articleMarkdown,
  auditBurstinessRhythm,
  auditClaimVerification,
  auditContentFreshnessAndDecay,
  auditContextualLinkOpportunities,
  auditEntitySalienceAndQuestions,
  auditFaqPaaReadiness,
  auditSectionSnippetReadiness,
  auditSubtopicCoverageGaps,
  draftLinkUrls,
  projectDocument,
  safeUrl,
  readiness,
  workspace,
} from "./model";
import type { Project } from "./types";
import {
  partitionPanelLinks,
  type PanelExternalLinkItem,
  type PanelInternalLinkItem,
} from "./internal-link-rules";
import { domainsMatch } from "./external-linking-engine";
import { CompetitorEvidencePanel } from "./CompetitorEvidencePanel";
import s from "./workspace.module.css";

export {
  partitionPanelLinks,
  type PanelExternalLinkItem,
  type PanelInternalLinkItem,
};

export type StudioLeftTab = "readability" | "seo";

export type ReadabilityHighlightToggles = {
  veryHard: boolean;
  hard: boolean;
  passive: boolean;
  simpler: boolean;
};

export function LeftStudioPanel({
  project,
  activeTab,
  embedded,
  highlightToggles,
  targetGrade,
  aiRevisionState,
  onChangeTab,
  onToggleHighlight,
  onChangeTargetGrade,
  onOpenBriefModal,
  onRunAiHelper,
  onQuickReadabilityPolish,
  onInsertLink,
  onLinkSelection,
  onJumpToSection,
  onAutoWeaveInternalLinks,
  onNormalizeFaqsPaa,
  onInjectUncoveredQuestions,
  onConvertH2sToQuestions,
  onApplyContentRefresh,
  onWeaveSectionTakeaways,
  onRunMasterAeoPolish,
  onRunResearch,
  researchBusy,
  researchNotice,
  onJumpToHeading,
  onApplySanitizedMarkdown,
}: {
  project: Project;
  activeTab: StudioLeftTab;
  embedded?: boolean;
  highlightToggles: ReadabilityHighlightToggles;
  targetGrade: number;
  aiRevisionState: {
    busy: boolean;
    original: string;
    proposed: string;
    scope: "selection" | "article";
    error?: string;
  };
  onChangeTab: (tab: StudioLeftTab) => void;
  onToggleHighlight: (key: keyof ReadabilityHighlightToggles) => void;
  onChangeTargetGrade: (grade: number) => void;
  onOpenBriefModal: () => void;
  onRunAiHelper: (instruction: string, scope: "selection" | "article") => void;
  onQuickReadabilityPolish?: () => void;
  onInsertLink: (title: string, url: string) => void;
  onLinkSelection?: (url: string) => boolean;
  onJumpToSection?: (id: string) => void;
  onAutoWeaveInternalLinks?: () => void;
  onNormalizeFaqsPaa?: () => void;
  onInjectUncoveredQuestions?: () => void;
  onConvertH2sToQuestions?: () => void;
  onApplyContentRefresh?: () => void;
  onWeaveSectionTakeaways?: () => void;
  onRunMasterAeoPolish?: () => void;
  onRunResearch?: () => void;
  researchBusy?: boolean;
  researchNotice?: string;
  onJumpToHeading?: (headingText: string) => void;
  onApplySanitizedMarkdown?: (markdown: string) => void;
}) {
  const w = workspace(project);
  const [linkNotice, setLinkNotice] = useState("");
  const linkedUrls = useMemo(() => embedded && activeTab === "seo" ? draftLinkUrls(projectDocument(project)) : new Set<string>(), [embedded, activeTab, project]);
  const md = useMemo(() => articleMarkdown(project), [project]);
  const r = useMemo(() => readiness(project), [project]);
  const claimAudit = useMemo(() => auditClaimVerification(md), [md]);
  const burstiness = useMemo(() => auditBurstinessRhythm(md), [md]);
  const snippetAudit = useMemo(
    () => auditSectionSnippetReadiness(project),
    [project],
  );
  const linkOpportunities = useMemo(
    () => auditContextualLinkOpportunities(project),
    [project],
  );
  const faqPaaAudit = useMemo(
    () => auditFaqPaaReadiness(project),
    [project],
  );
  const salienceAudit = useMemo(
    () => auditEntitySalienceAndQuestions(project),
    [project],
  );
  const subtopicGaps = useMemo(
    () => auditSubtopicCoverageGaps(project),
    [project],
  );
  const freshnessAudit = useMemo(
    () => auditContentFreshnessAndDecay(project),
    [project],
  );
  const infoGainAngles = useMemo(() => {
    const angles = [
      ...(w.research?.competitorAngles || []).map((text) => ({ tag: "Info Gain", text })),
      ...(w.research?.eeatSignals || []).map((text) => ({ tag: "E-E-A-T", text })),
      ...(w.research?.questionsToAnswer || []).slice(0, 3).map((text) => ({ tag: "User Query", text })),
    ];
    return angles.slice(0, 6);
  }, [w.research]);
  const docAnalysis: DocumentAnalysis = useMemo(
    () => analyzeDocument(md, { longThreshold: 22, targetGrade }),
    [md, targetGrade],
  );


  const isEnglish = !w.language || /^en(g|glish)?/i.test(w.language.trim());

  const kw = project.keywordCluster.primaryKeyword.trim();
  const secondaryKws = useMemo(
    () => [
      ...(project.keywordCluster.secondaryKeywords || []),
      ...(w.research?.secondaryKeywords || []),
      ...(w.research?.lsiEntities || []),
    ].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx),
    [project.keywordCluster.secondaryKeywords, w.research],
  );

  const lowerMd = md.toLowerCase();
  const ownSiteOrigin = w.studioWebsite?.url || project.brandSiteUrl || w.research?.siteScanned || "";
  const { internalLinks, externalLinks } = useMemo(
    () =>
      partitionPanelLinks({
        projectInternalLinks: project.internalLinks,
        researchInternalLinks: w.research?.internalLinks,
        researchExternalLinks: w.research?.externalLinks,
        references: w.references,
        ownSiteOrigin,
      }),
    [
      project.internalLinks,
      w.research?.internalLinks,
      w.research?.externalLinks,
      w.references,
      ownSiteOrigin,
    ],
  );

  const countFlagged = (type: IssueType) => docAnalysis.counts[type] || 0;
  const totalSentences = Math.max(1, r.readability.sentences.length);
  const readableSentencePct =
    r.words > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((totalSentences - r.readability.longSentences.length) /
                totalSentences) *
                100,
            ),
          ),
        )
      : 0;
  const keywordHitsCount = secondaryKws.filter((t) =>
    lowerMd.includes(t.toLowerCase()),
  ).length;
  const keywordCoveragePct = secondaryKws.length
    ? Math.round((keywordHitsCount / Math.min(14, secondaryKws.length)) * 100)
    : kw && lowerMd.includes(kw.toLowerCase())
      ? 100
      : 0;

  if (embedded && activeTab === "seo") {
    const internal = new Map(internalLinks.filter((link) => safeUrl(link.url)).map((link) => [safeUrl(link.url), link]));
    const hostBadge = (rawUrl: string): string => {
      try {
        return new URL(rawUrl).hostname.replace(/^www\./i, "").toLowerCase();
      } catch {
        return "";
      }
    };

    // Track 1: Authority Sources (official/primary verification sources eligible for inline citation)
    const authorityRaw = (w.research?.authoritySources?.length
      ? w.research.authoritySources
      : externalLinks.map((e) => ({
          url: e.url,
          title: e.title,
          anchorText: e.title,
          snippet: e.snippet,
          sourceKind: "external" as const,
        })));
    const authorityMap = new Map(
      authorityRaw
        .filter((link) => safeUrl(link.url) && !internal.has(safeUrl(link.url)))
        .map((link) => [
          safeUrl(link.url),
          {
            url: safeUrl(link.url),
            title: link.title || hostBadge(link.url),
            anchor: link.anchorText || link.title,
            snippet: link.snippet || "",
          },
        ]),
    );

    // Track 2: Competitor Research (analyzed SERP pages — structure & content gaps, never auto-linked)
    const competitorTrack =
      w.research?.competitorResearch?.length
        ? w.research.competitorResearch
        : (w.research?.competitorBenchmarks?.analyzedPages || []).map((p) => ({
            url: p.url,
            title: p.title || hostBadge(p.url),
            domain: hostBadge(p.url),
            wordCount: p.wordCount,
            h2Headings: p.h2Headings,
          }));

    // Track 3: Web Research Sources (live search snippets, current-year facts & PAA)
    const webTrackRaw = [
      ...(w.research?.webResearchSources || w.research?.researchedWebSources || []).map((item) => ({
        url: item.url,
        title: item.title,
        anchor: item.anchorText || item.title,
        snippet: item.snippet || "",
      })),
      ...externalLinks,
    ];
    const webResearchMap = new Map(
      webTrackRaw
        .filter((link) => safeUrl(link.url) && !internal.has(safeUrl(link.url)))
        .map((link) => [safeUrl(link.url), link]),
    );

    const linkedExternal = new Map<string, { title: string; url: string; snippet: string }>();
    for (const rawHref of linkedUrls) {
      const cleanHref = safeUrl(rawHref);
      if (!cleanHref) continue;
      if (ownSiteOrigin && domainsMatch(cleanHref, ownSiteOrigin)) continue;
      if (internal.has(cleanHref)) continue;
      const fromResearch = authorityMap.get(cleanHref) || webResearchMap.get(cleanHref);
      const fallbackTitle = (() => {
        try {
          const u = new URL(cleanHref);
          const last = u.pathname.split("/").filter(Boolean).pop();
          return last
            ? `${u.hostname.replace(/^www\./i, "")}: ${last.replace(/[-_]+/g, " ")}`
            : u.hostname.replace(/^www\./i, "");
        } catch {
          return cleanHref;
        }
      })();
      linkedExternal.set(
        cleanHref,
        fromResearch || { title: fallbackTitle, url: cleanHref, snippet: "Cited inline in draft" },
      );
    }

    const researchMode = w.research?.researchMode || "brief-only";
    const isSerpPlanGated = Boolean(w.research?.serpPlanGated);
    const providerLabel =
      researchMode === "live-google-grounding"
        ? "Live Google Grounding"
        : researchMode === "live-serp-api"
          ? `Live Google SERP (${w.research?.researchProvider || "API"})`
          : isSerpPlanGated
            ? "Standard Studio Research (Site DNA + Public Refs)"
            : researchMode === "public-reference"
              ? "Public Authority Fallback"
              : "Brief-Only Mode";
    const siteDna = w.research?.siteEditorialDna;
    const factLedger = w.research?.factLedger;

    const linkList = (
      links: typeof internal | typeof webResearchMap | typeof linkedExternal,
      type: "internal" | "authority" | "web" | "authority-linked",
    ) => (
      <ul className={s.inspectorLinkList}>
        {[...links].map(([url, link]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {link.title || url}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <span className={s.inspectorLinkUrl} title={url}>
              {hostBadge(url) ? `${hostBadge(url)} · ` : ""}
              {url}
            </span>
            {"snippet" in link && link.snippet && <small>{link.snippet.slice(0, 140)}</small>}
            <div className={s.inspectorCardActions}>
              {linkedUrls.has(url) ? (
                <small>In draft</small>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const linked = onLinkSelection?.(url);
                    setLinkNotice(
                      linked
                        ? "Link applied."
                        : "Select text in the editor, then choose Link selection.",
                    );
                  }}
                >
                  Link selection
                </button>
              )}
            </div>
          </li>
        ))}
        {!links.size && (
          <li>
            {type === "internal"
              ? "No internal pages saved for this article."
              : type === "authority-linked"
                ? "No external authority links cited in this draft yet."
                : type === "authority"
                  ? "No official/primary authority sources returned yet. Click Refresh research to scan."
                  : "No live web research sources saved for this article."}
          </li>
        )}
      </ul>
    );

    return (
      <section className={s.seoInspector} aria-label="Resources, research sources, and editorial review">
        <header className={s.seoInspectorTitle}>
          <h3>Resources &amp; research</h3>
          {onRunResearch && (
            <button type="button" onClick={onRunResearch} disabled={researchBusy}>
              {researchBusy ? "Refreshing…" : "Refresh research"}
            </button>
          )}
        </header>
        <p>
          <strong>Research status:</strong> {providerLabel}
          {!isSerpPlanGated && researchMode === "brief-only" && w.research?.researchFailureReason
            ? ` · Reason: ${w.research.researchFailureReason}`
            : ""}
        </p>
        {isSerpPlanGated && (
          <div className="my-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-2.5 text-xs text-slate-700 dark:border-indigo-500/30 dark:bg-indigo-950/30 dark:text-slate-200">
            <p className="font-semibold text-slate-900 dark:text-white">
              Live Google SERP &amp; Competitor Intelligence (Pro &amp; Agency)
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              This draft uses Standard Studio Research (Brand DNA, sitemap links &amp; public references). Upgrade to Pro to unlock real-time Google SERP citations, People Also Ask, and live competitor H2 gap benchmarks.
            </p>
            <a
              href="/studio/checkout?plan=pro"
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[11px] font-semibold text-white no-underline hover:bg-[#3F5EEB]"
            >
              Unlock Live SERP on Pro →
            </a>
          </div>
        )}
        {researchNotice && <p className={s.inspectorLinkNotice} role="status">{researchNotice}</p>}
        {linkNotice && <p role="status" className={s.inspectorLinkNotice}>{linkNotice}</p>}

        {/* Track 1: Authority Sources */}
        <details className={s.seoInspectorGroup} open>
          <summary>
            Authority sources <small>{authorityMap.size}</small>
          </summary>
          <p>Official and primary verification sources eligible for inline external citation.</p>
          {linkList(authorityMap, "authority")}
        </details>

        {/* Track 2: Competitor Research */}
        <details className={s.seoInspectorGroup} open={competitorTrack.length > 0}>
          <summary>
            Competitor research <small>{competitorTrack.length}</small>
          </summary>
          <p>Top SERP pages analyzed for word count, H2 structure, and content gaps (never auto-linked as citations).</p>
          <ul className={s.inspectorLinkList}>
            {competitorTrack.map((comp) => (
              <li key={comp.url}>
                <a href={comp.url} target="_blank" rel="noreferrer">
                  {comp.title || comp.domain}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                <span className={s.inspectorLinkUrl} title={comp.url}>
                  {comp.domain}
                  {comp.wordCount ? ` · ~${comp.wordCount.toLocaleString()} words` : ""}
                  {comp.h2Headings?.length ? ` · ${comp.h2Headings.length} H2s` : ""}
                </span>
                {comp.gapSummary && <small>Gap angles: {comp.gapSummary}</small>}
              </li>
            ))}
            {!competitorTrack.length && (
              <li>
                {isSerpPlanGated
                  ? "Live SERP competitor H2 & word-count analysis unlocks on Pro & Agency."
                  : "No competitor SERP pages analyzed yet."}
              </li>
            )}
          </ul>
        </details>

        {/* Track 3: Web Research Sources */}
        <details className={s.seoInspectorGroup} open>
          <summary>
            Web research sources <small>{webResearchMap.size}</small>
          </summary>
          {linkList(webResearchMap, "web")}
          {(w.research?.observedQuestions?.length ?? 0) > 0 && (
            <div style={{ marginTop: 8 }}>
              <small><strong>Observed People Also Ask:</strong></small>
              <ul className={s.inspectorSectionList}>
                {w.research!.observedQuestions!.slice(0, 5).map((q, idx) => (
                  <li key={idx}><span>{q}</span></li>
                ))}
              </ul>
            </div>
          )}
        </details>

        {/* Internal Links */}
        <details className={s.seoInspectorGroup} open>
          <summary>Internal links <small>{internal.size}</small></summary>
          {linkList(internal, "internal")}
        </details>

        {/* External Links Cited in Draft */}
        <details className={s.seoInspectorGroup}>
          <summary>External links in article <small>{linkedExternal.size}</small></summary>
          {linkedExternal.size > 0 && (
            <p className={s.inspectorLinkNotice}>
              Review these external links before publishing and confirm you want to keep them.
            </p>
          )}
          {linkList(linkedExternal, "authority-linked")}
        </details>

        {/* Site Editorial & Conversion DNA */}
        {siteDna && (
          <details className={s.seoInspectorGroup}>
            <summary>
              Site Editorial DNA <small>{siteDna.businessArchetype}</small>
            </summary>
            <p>
              <strong>Goal:</strong> {siteDna.userOverrideGoal || siteDna.primaryConversionGoal}
              {" · "}
              <strong>Assets:</strong> {siteDna.hasDownloadableAssets ? "Downloadables verified" : "Inline content only (no fake templates)"}
            </p>
            <p>
              <small>
                {siteDna.editorialStyleReference.tone} · {siteDna.editorialStyleReference.pointOfView} · ~{siteDna.editorialStyleReference.avgWordsPerSentence}w/sentence ({siteDna.sampledBlogCount} blogs sampled)
              </small>
            </p>
            {onRunResearch && (
              <div className={s.inspectorCardActions}>
                <button type="button" onClick={onRunResearch} disabled={researchBusy}>
                  {researchBusy ? "Refreshing DNA…" : "Refresh Site DNA"}
                </button>
              </div>
            )}
          </details>
        )}

        {/* Shared Fact Ledger */}
        {factLedger && (
          <details className={s.seoInspectorGroup}>
            <summary>
              Shared Fact Ledger{" "}
              <small>
                {factLedger.currentYear}
                {factLedger.isYmylRegulated ? ` · YMYL (${factLedger.ymylCategory})` : ""}
              </small>
            </summary>
            <p>
              {factLedger.verifiedFacts.length} verified facts · {factLedger.officialEntities.length} canonical entities synced across sections, FAQs &amp; visuals.
            </p>
          </details>
        )}

        <details className={s.seoInspectorGroup}>
          <summary>Section openings <small>{snippetAudit.totalSections}</small></summary>
          <p>Review how each section starts. The 35–65 word range is an editorial guideline for a concise lead.</p>
          <ol className={s.inspectorSectionList}>
            {snippetAudit.sections.map((sec) => (
              <li key={sec.id}>
                <strong>{sec.h2}</strong>
                <small>{sec.leadWords ? `${sec.leadWords} words in the lead` : "No opening paragraph detected"}</small>
                <div className={s.inspectorCardActions}>
                  <button type="button" onClick={() => onJumpToSection?.(sec.id)}>Go to section</button>
                  {sec.leadStatus !== "optimal" && <button type="button" onClick={() => onRunAiHelper(
                    `Review the lead of the section titled "${sec.h2}". Suggest a concise opening that answers the reader's question and fits this section. Preserve the meaning, facts, headings, sources, and remaining paragraphs. Change only the opening paragraph.`,
                    "article",
                  )}>Review lead with AI</button>}
                </div>
              </li>
            ))}
            {!snippetAudit.sections.length && <li>Add section headings to review their openings.</li>}
          </ol>
        </details>

        {claimAudit.unverifiedClaims.length > 0 && <details className={s.seoInspectorGroup}>
          <summary>Claims to check <small>{claimAudit.unverifiedClaims.length}</small></summary>
          <p>These sentences may need a source. Check that a citation supports the specific claim.</p>
          <ul className={s.inspectorSectionList}>
            {claimAudit.unverifiedClaims.map((claim, index) => <li key={index}>
              <span>{claim.sentence}</span>
              <div className={s.inspectorCardActions}><button type="button" onClick={() => onRunAiHelper(
                `Verify this exact claim with authoritative sources: "${claim.sentence}". Cite only sources that substantiate it. If it cannot be verified, suggest a revision or removal.`, "article",
              )}>Check with AI</button></div>
            </li>)}
          </ul>
        </details>}
        {(infoGainAngles.length > 0 || subtopicGaps.uncoveredQuestions.length > 0) && <details className={s.seoInspectorGroup}>
          <summary>Research ideas</summary>
          <p>Ideas from the saved research packet. Use the ones that help the reader.</p>
          {onInjectUncoveredQuestions && subtopicGaps.uncoveredQuestions.length > 0 &&
            <button type="button" className={s.inspectorGroupAction} onClick={onInjectUncoveredQuestions}>Add uncovered questions to FAQs</button>}
          <ul className={s.inspectorSectionList}>
            {infoGainAngles.map((idea, index) => <li key={index}>
              <span>{idea.text}</span>
              <div className={s.inspectorCardActions}><button type="button" onClick={() => onRunAiHelper(
                `Evaluate this research idea for the current article: "${idea.text}". If it adds value, suggest where it fits and how to develop it without inventing evidence.`, "article",
              )}>Discuss with AI</button></div>
            </li>)}
          </ul>
        </details>}

        <CompetitorEvidencePanel
          project={project}
          onJumpToHeading={onJumpToHeading}
          onApplySanitizedMarkdown={onApplySanitizedMarkdown}
          onAskArticleAi={(prompt) => onRunAiHelper(prompt, "article")}
        />
      </section>
    );
  }

  return (
    <aside className={s.sidebar} data-inspector-embedded={embedded || undefined} aria-label="Editorial studio controls">
      {!embedded && <>
      <div className={s.leftHeaderBar}>
        <div className={s.leftScoreHeaderTop}>
          <div className={s.scoreBar}>
            <span className={s.scoreNum}>{r.score}</span>
            <div>
              <strong>Readiness &amp; SEO Score</strong>
              <div className={s.leftMetaSub}>
                {r.words.toLocaleString()} words · {formatDuration(docAnalysis.readingSeconds)} read
              </div>
            </div>
          </div>
          <button
            type="button"
            className={s.briefTriggerBtn}
            onClick={onOpenBriefModal}
            title="Edit onboarding brief, outline headings, brand & references"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden />
            Brief
          </button>
        </div>

        {/* Visual Overall Readiness Progress Bar */}
        <div className={s.leftScoreProgressWrap}>
          <div className={s.leftScoreProgressLabels}>
            <span>Editorial &amp; Technical Readiness</span>
            <strong>{r.score}/100</strong>
          </div>
          <div className={s.scoreGaugeTrack} aria-hidden>
            <div
              className={
                r.score >= 80
                  ? s.scoreGaugeFillGood
                  : r.score >= 55
                    ? s.scoreGaugeFillWarn
                    : s.scoreGaugeFillLow
              }
              style={{ width: `${Math.max(4, Math.min(100, r.score))}%` }}
            />
          </div>
        </div>
      </div>

      <div className={s.tabs3} role="tablist" aria-label="Studio assistant panels">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "readability"}
          className={activeTab === "readability" ? s.tabOn : ""}
          onClick={() => onChangeTab("readability")}
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden />
          Readability
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "seo"}
          className={activeTab === "seo" ? s.tabOn : ""}
          onClick={() => onChangeTab("seo")}
        >
          <SearchCheck className="w-3.5 h-3.5" aria-hidden />
          Resources
        </button>
      </div>

      </>}

      {activeTab === "seo" && <details className={s.panelSection}>
        <summary>Insert a template block</summary>
          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Instant Markdown Block Generators (0 Tokens)</strong>
              <span>1-Click Insert</span>
            </div>
            <div className={s.blockGenGrid}>
              <button
                type="button"
                className={s.blockGenBtn}
                onClick={() =>
                  onInsertLink(
                    `__MD_BLOCK__:| Evaluation Criterion | Baseline Approach | Optimized ${kw || "AI SEO"} Workflow |\n| --- | --- | --- |\n| Primary Objective | Manual section drafting | Intent-aligned 40–60w answer blocks |\n| Verification Standard | Unchecked claims | Grounded citations & schema markup |\n| Reader Scannability | Dense text walls | Grade 8 rhythm, tables & visuals |`,
                    "https://doitwithai.tools",
                  )
                }
              >
                + Comparison Table
              </button>
              <button
                type="button"
                className={s.blockGenBtn}
                onClick={() =>
                  onInsertLink(
                    `__MD_BLOCK__:- **Verify Search Intent Alignment:** Confirm the H2 heading and opening 40–60 word answer directly resolve the reader's primary question.\n- **Audit Quantitative Claims:** Attach a verified primary documentation link to every benchmark or statistic.\n- **Check Mobile Scannability:** Keep paragraphs to 2–3 crisp sentences with bold lead-ins.`,
                    "https://doitwithai.tools",
                  )
                }
              >
                + Action Checklist
              </button>
              <button
                type="button"
                className={s.blockGenBtn}
                onClick={() =>
                  onInsertLink(
                    `__MD_BLOCK__:> **Key Takeaway:** Focusing on a direct 40–60 word opening answer beneath each heading, supported by comparison tables and verified citations, maximizes both reader comprehension and AI Overview citation eligibility.`,
                    "https://doitwithai.tools",
                  )
                }
              >
                + Key Takeaway Box
              </button>
              <button
                type="button"
                className={s.blockGenBtn}
                onClick={() =>
                  onInsertLink(
                    `__MD_BLOCK__:1. **Define the Core Question:** Frame the section heading around the exact problem your audience needs to solve.\n2. **Lead with a 50-Word Answer:** State the direct takeaway in the opening two sentences before expanding.\n3. **Validate with Evidence:** Pair every recommendation with a concrete example or verified source link.\n4. **Review Readability Rhythm:** Keep sentences under 20 words on average for effortless scanning.`,
                    "https://doitwithai.tools",
                  )
                }
              >
                + 4-Step Framework
              </button>
            </div>
          </div>


      </details>}

      {activeTab === "readability" ? (
        <div className={s.panelSection}>
          {!isEnglish ? (
            <div className={s.langGuardNotice}>
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden />
              <span>
                Language is set to <strong>{w.language}</strong>. Automated English syllable/passive heuristics are informational only.
              </span>
            </div>
          ) : null}

          <div className={s.readabilityHeroGrid}>
            <div className={s.readabilityMetricCard}>
              <span>Grade Level</span>
              <strong>Grade {docAnalysis.grade}</strong>
              <small>{gradeLabel(docAnalysis.grade, docAnalysis.words > 0)}</small>
            </div>
            <div className={s.readabilityMetricCard}>
              <span>Flesch Ease</span>
              <strong>{docAnalysis.fleschEase ?? "—"}</strong>
              <small>Avg {docAnalysis.averageSentenceWords} words/sentence</small>
            </div>
            {embedded && <div className={s.readabilityMetricCard}>
              <span>Clarity</span>
              <strong>{readableSentencePct}%</strong>
              <small>Sentences ≤25 words</small>
            </div>}
          </div>

          {!embedded && <div className={s.leftScoreProgressWrap}>
            <div className={s.leftScoreProgressLabels}>
              <span>Sentence Clarity Rate (&le;25w)</span>
              <strong>{readableSentencePct}%</strong>
            </div>
            <div className={s.scoreGaugeTrack} aria-hidden>
              <div
                className={
                  readableSentencePct >= 80
                    ? s.scoreGaugeFillGood
                    : s.scoreGaugeFillWarn
                }
                style={{ width: `${Math.max(5, readableSentencePct)}%` }}
              />
            </div>
          </div>

          }

          <div>
            <label className={s.label} htmlFor="readability-target-grade">
              Target Reading Audience
            </label>
            <select
              id="readability-target-grade"
              className={s.input}
              value={targetGrade}
              onChange={(e) => onChangeTargetGrade(Number(e.target.value))}
            >
              {targetPresets.map((preset) => (
                <option key={preset.id} value={preset.grade}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className={s.highlightCounters}>
            <div className={s.label}>Inline Highlight Overlays in Editor</div>
            <button
              type="button"
              className={`${s.highlightToggle} ${s.hlVeryHard} ${highlightToggles.veryHard ? s.hlActive : ""}`}
              aria-pressed={highlightToggles.veryHard}
              onClick={() => onToggleHighlight("veryHard")}
            >
              <span className={s.hlCountBadge}>{countFlagged("veryHard")}</span>
              <span>Very hard sentences (split or simplify)</span>
            </button>
            <button
              type="button"
              className={`${s.highlightToggle} ${s.hlHard} ${highlightToggles.hard ? s.hlActive : ""}`}
              aria-pressed={highlightToggles.hard}
              onClick={() => onToggleHighlight("hard")}
            >
              <span className={s.hlCountBadge}>{countFlagged("hard")}</span>
              <span>Hard-to-read sentences (22+ words)</span>
            </button>
            <button
              type="button"
              className={`${s.highlightToggle} ${s.hlPassive} ${highlightToggles.passive ? s.hlActive : ""}`}
              aria-pressed={highlightToggles.passive}
              onClick={() => onToggleHighlight("passive")}
            >
              <span className={s.hlCountBadge}>{countFlagged("passive")}</span>
              <span>Passive voice constructions</span>
            </button>
            <button
              type="button"
              className={`${s.highlightToggle} ${s.hlSimpler} ${highlightToggles.simpler ? s.hlActive : ""}`}
              aria-pressed={highlightToggles.simpler}
              onClick={() => onToggleHighlight("simpler")}
            >
              <span className={s.hlCountBadge}>
                {countFlagged("simpler") + countFlagged("weakener")}
              </span>
              <span>Wordy phrases &amp; weak qualifiers</span>
            </button>
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Human Burstiness &amp; Sentence Rhythm</strong>
              <span>{burstiness.burstinessScore}/100 · &sigma;={burstiness.stdDev}w</span>
            </div>
            <div className={s.rhythmBandBar} aria-hidden>
              <div
                className={s.rhythmBandShort}
                style={{ width: `${Math.max(8, burstiness.shortPct)}%` }}
                title={`Short sentences (<=11w): ${burstiness.shortPct}%`}
              />
              <div
                className={s.rhythmBandMed}
                style={{ width: `${Math.max(8, burstiness.mediumPct)}%` }}
                title={`Medium sentences (12-20w): ${burstiness.mediumPct}%`}
              />
              <div
                className={s.rhythmBandLong}
                style={{ width: `${Math.max(4, burstiness.longPct)}%` }}
                title={`Long sentences (>=21w): ${burstiness.longPct}%`}
              />
            </div>
            <div className={s.rhythmLegendRow}>
              <span>Short (&le;11w): <strong>{burstiness.shortPct}%</strong></span>
              <span>Med (12–20w): <strong>{burstiness.mediumPct}%</strong></span>
              <span>Long (&ge;21w): <strong>{burstiness.longPct}%</strong></span>
            </div>
            <div className={s.leftMetaSub}>
              {burstiness.clichesFound.length === 0
                ? `Zero AI clichés detected · ${burstiness.monotoneRuns} monotone runs`
                : `Flagged clichés: ${burstiness.clichesFound.join(", ")}`}
            </div>
          </div>

          <div className={s.readabilityStructureList}>
            <div>Paragraphs: <strong>{docAnalysis.paragraphs}</strong></div>
            <div>Lists: <strong>{docAnalysis.listItems}</strong></div>
            <div>Headings: <strong>{docAnalysis.headings}</strong></div>
            <div>Longest sentence: <strong>{docAnalysis.longestSentenceWords}w</strong></div>
          </div>

          {onQuickReadabilityPolish ? (
            <button
              type="button"
              className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
              disabled={aiRevisionState.busy}
              onClick={onQuickReadabilityPolish}
            >
              <Zap className="w-4 h-4" aria-hidden /> Suggest Clarity Edits (Review Before Applying)
            </button>
          ) : null}

          {countFlagged("veryHard") + countFlagged("hard") > 0 ? (
            <button
              type="button"
              className={`${s.btn} ${s.fullWidthBtn}`}
              disabled={aiRevisionState.busy}
              onClick={() => {
                onRunAiHelper(
                  `Improve readability to Grade ${targetGrade}: shorten sentences over 18 words, add bullet points with bold lead-ins, keep all ## and ### headings on their own lines, and preserve all facts.`,
                  "article",
                );
              }}
            >
              <Wand2 className="w-4 h-4" aria-hidden /> Simplify Dense Prose with AI
            </button>
          ) : null}
        </div>
      ) : null}

      {activeTab === "seo" ? (
        <div className={s.panelSection}>
          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Keyword &amp; Entity Coverage</strong>
              {onRunResearch ? (
                <button
                  type="button"
                  className={s.inlineRefreshBtn}
                  disabled={researchBusy}
                  onClick={onRunResearch}
                >
                  {researchBusy ? "Scanning..." : "Refresh Research"}
                </button>
              ) : null}
            </div>
            {researchNotice && <p className={s.researchNotice} role="status">{researchNotice}</p>}
            {kw ? (
              <div className={s.primaryKwStatus}>
                <span
                  className={
                    lowerMd.includes(kw.toLowerCase()) ? s.kwHitBadge : s.kwMissBadge
                  }
                >
                  {lowerMd.includes(kw.toLowerCase()) ? "Covered" : "Missing"}
                </span>
                <span>{kw}</span>
              </div>
            ) : (
              <div className={s.leftMetaSub}>No focus keyword set yet.</div>
            )}

            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>Semantic Entity Coverage</span>
                <strong>{keywordCoveragePct}%</strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    keywordCoveragePct >= 65
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(6, keywordCoveragePct)}%` }}
                />
              </div>
            </div>

            {secondaryKws.length ? (
              <div className={s.entityCloud}>
                {secondaryKws.slice(0, 14).map((term) => {
                  const hit = lowerMd.includes(term.toLowerCase());
                  return (
                    <span
                      key={term}
                      className={`${s.entityPill} ${hit ? s.entityHit : s.entityMiss}`}
                      title={hit ? "Used in article" : "Consider weaving naturally"}
                    >
                      {hit ? "✓ " : "+ "}
                      {term}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Entity Salience &amp; Question-Heading AEO</strong>
              <span>{salienceAudit.salienceScore}% salience</span>
            </div>
            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>Google NLP Subject Salience &amp; Entity Spread</span>
                <strong>{salienceAudit.salienceScore}/100</strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    salienceAudit.salienceScore >= 75
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(8, salienceAudit.salienceScore)}%` }}
                />
              </div>
            </div>
            <div className={s.snippetBadgeRow}>
              <span className={`${s.snippetFormatPill} ${salienceAudit.inH1 ? s.snippetFormatPillOn : ""}`}>
                {salienceAudit.inH1 ? "✓ H1 Entity" : "○ H1 Entity"}
              </span>
              <span className={`${s.snippetFormatPill} ${salienceAudit.inOpeningSentence ? s.snippetFormatPillOn : ""}`}>
                {salienceAudit.inOpeningSentence ? "✓ 1st Sentence SPO" : "○ 1st Sentence SPO"}
              </span>
              <span className={`${s.snippetFormatPill} ${salienceAudit.inFirst60Words ? s.snippetFormatPillOn : ""}`}>
                {salienceAudit.inFirst60Words ? "✓ First 60w" : "○ First 60w"}
              </span>
              <span className={`${s.snippetFormatPill} ${salienceAudit.questionRatioOptimal ? s.snippetFormatPillOn : ""}`}>
                H2 Questions: {salienceAudit.questionH2Count}/{salienceAudit.totalH2Count} ({salienceAudit.questionHeadingRatioPct}%)
              </span>
            </div>
            {onConvertH2sToQuestions &&
            salienceAudit.totalH2Count > 0 &&
            salienceAudit.questionHeadingRatioPct < 35 ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onConvertH2sToQuestions}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> Convert H2s to AEO Question Headings (0 Tokens)
              </button>
            ) : null}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Content Freshness &amp; Anti-Decay Audit</strong>
              <span>{freshnessAudit.freshnessScore}/100 fresh</span>
            </div>
            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>AI Citation Recency &amp; First-30% Extractability</span>
                <strong>{freshnessAudit.freshnessScore}%</strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    freshnessAudit.freshnessScore >= 80
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(8, freshnessAudit.freshnessScore)}%` }}
                />
              </div>
            </div>
            <div className={s.snippetBadgeRow}>
              <span className={`${s.snippetFormatPill} ${freshnessAudit.frontLoadedCitationReady ? s.snippetFormatPillOn : ""}`}>
                {freshnessAudit.frontLoadedCitationReady ? "✓ First-30% Answer" : "○ First-30% Answer"}
              </span>
              <span className={`${s.snippetFormatPill} ${freshnessAudit.hasCurrentYearSignal ? s.snippetFormatPillOn : ""}`}>
                {freshnessAudit.hasCurrentYearSignal ? "✓ 2026 Recency" : "○ 2026 Recency"}
              </span>
              <span className={`${s.snippetFormatPill} ${freshnessAudit.hasComparisonTable ? s.snippetFormatPillOn : ""}`}>
                {freshnessAudit.hasComparisonTable ? "✓ Matrix Table" : "○ Matrix Table"}
              </span>
              <span className={`${s.snippetFormatPill} ${freshnessAudit.staleYearsFound.length === 0 ? s.snippetFormatPillOn : ""}`}>
                {freshnessAudit.staleYearsFound.length === 0
                  ? "✓ Zero Stale Years"
                  : `Stale: ${freshnessAudit.staleYearsFound.join(", ")}`}
              </span>
            </div>
            {onApplyContentRefresh && freshnessAudit.freshnessScore < 100 ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onApplyContentRefresh}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> Run 1-Click Content Refresh &amp; Decay Upgrade
              </button>
            ) : null}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>
                <Link2 className="w-3.5 h-3.5 inline mr-1" aria-hidden />
                Verified Internal Links ({internalLinks.length})
              </strong>
              <span className={s.leftMetaSub}>
                {(() => {
                  if (!project.brandSiteUrl) return "doitwithai.tools";
                  try {
                    return new URL(
                      /^https?:\/\//i.test(project.brandSiteUrl)
                        ? project.brandSiteUrl
                        : `https://${project.brandSiteUrl}`,
                    ).hostname;
                  } catch {
                    return project.brandSiteUrl;
                  }
                })()}
              </span>
            </div>
            {onAutoWeaveInternalLinks &&
            internalLinks.some((l) => !md.includes(l.url)) ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onAutoWeaveInternalLinks}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> Auto-Weave Unlinked Internal Links in Body
              </button>
            ) : null}
            {internalLinks.length ? (
              <div className={s.linkSuggestionList}>
                {internalLinks.map((link) => {
                  const alreadyInDraft = md.includes(link.url);
                  const contextOpp = linkOpportunities.find(
                    (o) => o.url === link.url,
                  );
                  return (
                    <div key={link.url} className={s.linkCard}>
                      <div className={s.linkCardTop}>
                        <strong>{link.title}</strong>
                        <span className={alreadyInDraft ? s.kwHitBadge : s.linkNewBadge}>
                          {alreadyInDraft ? "Linked" : "Ready"}
                        </span>
                      </div>
                      <div className={s.linkUrlText}>{link.url}</div>
                      {!alreadyInDraft && contextOpp ? (
                        <div className={s.linkContextMatchBox}>
                          <span>
                            Context match in <strong>{contextOpp.sectionHeading}</strong>:
                          </span>
                          <em>&ldquo;{contextOpp.sentencePreview}&rdquo;</em>
                        </div>
                      ) : null}
                      <div className={s.linkActionDualRow}>
                        <button
                          type="button"
                          className={s.insertLinkBtn}
                          onClick={() => onInsertLink(link.anchor || link.title, link.url)}
                        >
                          Insert [{link.anchor || link.title}]
                        </button>
                        <button
                          type="button"
                          className={s.insertLinkBtn}
                          onClick={() =>
                            onInsertLink(
                              `__MD_BLOCK__:> **Related Tool:** Explore [${link.title}](${link.url}) to apply this workflow step by step.`,
                              link.url,
                            )
                          }
                        >
                          + Context Callout
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={s.leftMetaSub}>
                Click <strong>Refresh Research</strong> above to discover verified internal pages to interlink.
              </p>
            )}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>
                <ExternalLink className="w-3.5 h-3.5 inline mr-1" aria-hidden />
                External Research &amp; Authority Sources ({externalLinks.length})
              </strong>
            </div>
            {externalLinks.length > 0 && (
              <p className={s.leftMetaSub}>
                Review any external links added to your draft before publishing and confirm you want to keep them.
              </p>
            )}
            {externalLinks.length ? (
              <div className={s.linkSuggestionList}>
                {externalLinks.slice(0, 6).map((ext) => {
                  const alreadyCited = md.includes(ext.url);
                  return (
                    <div key={ext.url} className={s.linkCard}>
                      <div className={s.linkCardTop}>
                        <strong>{ext.title}</strong>
                        <span className={alreadyCited ? s.kwHitBadge : s.linkNewBadge}>
                          {alreadyCited ? "Cited" : "Verified"}
                        </span>
                      </div>
                      <div className={s.linkUrlText}>{ext.url}</div>
                      <div className={s.linkActionDualRow}>
                        <button
                          type="button"
                          className={s.insertLinkBtn}
                          onClick={() => onInsertLink(ext.title, ext.url)}
                        >
                          Cite inline link
                        </button>
                        <button
                          type="button"
                          className={s.insertLinkBtn}
                          onClick={() =>
                            onInsertLink(
                              `__MD_BLOCK__:> **Authority Citation:** According to [${ext.title}](${ext.url}), aligning technical structure and people-first clarity strengthens search visibility.`,
                              ext.url,
                            )
                          }
                        >
                          + Cited Callout
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={s.leftMetaSub}>
                Click <strong>Refresh Research</strong> to load verified authority citations.
              </p>
            )}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Information Gain &amp; E-E-A-T Angles ({infoGainAngles.length})</strong>
              <span>{subtopicGaps.coverageScore}% subtopics</span>
            </div>
            {subtopicGaps.totalTargets > 0 ? (
              <div className={s.leftScoreProgressWrap}>
                <div className={s.leftScoreProgressLabels}>
                  <span>Research Subtopic &amp; Question Coverage</span>
                  <strong>
                    {subtopicGaps.coveredCount}/{subtopicGaps.totalTargets} covered
                  </strong>
                </div>
                <div className={s.scoreGaugeTrack} aria-hidden>
                  <div
                    className={
                      subtopicGaps.coverageScore >= 75
                        ? s.scoreGaugeFillGood
                        : s.scoreGaugeFillWarn
                    }
                    style={{ width: `${Math.max(8, subtopicGaps.coverageScore)}%` }}
                  />
                </div>
              </div>
            ) : null}
            {onInjectUncoveredQuestions && subtopicGaps.uncoveredQuestions.length > 0 ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onInjectUncoveredQuestions}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> + Add {subtopicGaps.uncoveredQuestions.length} Uncovered Research Question{subtopicGaps.uncoveredQuestions.length === 1 ? "" : "s"} to FAQ
              </button>
            ) : null}
            {infoGainAngles.length ? (
              <div className={s.infoGainList}>
                {infoGainAngles.map((item, idx) => (
                  <div key={`${item.tag}-${idx}`} className={s.infoGainCard}>
                    <div className={s.infoGainTop}>
                      <span className={s.infoGainTag}>{item.tag}</span>
                    </div>
                    <div>{item.text}</div>
                    <div className={s.linkActionDualRow}>
                      <button
                        type="button"
                        className={s.insertLinkBtn}
                        onClick={() =>
                          onInsertLink(
                            `__MD_BLOCK__:> **${item.tag} Insight:** ${item.text}`,
                            "https://doitwithai.tools",
                          )
                        }
                      >
                        + Insert Callout
                      </button>
                      <button
                        type="button"
                        className={s.insertLinkBtn}
                        onClick={() => {
                          onRunAiHelper(
                            `Weave this specific Information Gain / E-E-A-T angle naturally into the article with a concrete practical example: "${item.text}"`,
                            "article",
                          );
                        }}
                      >
                        Weave with AI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={s.leftMetaSub}>
                Click <strong>Refresh Research</strong> to generate unique Information Gain angles and E-E-A-T proof cues.
              </p>
            )}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Claim &amp; Citation Fact-Check Guardrail</strong>
              <span>{claimAudit.groundingScore}% grounded</span>
            </div>
            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>Quantitative &amp; Research Claim Grounding</span>
                <strong>
                  {claimAudit.citedClaims}/{claimAudit.totalClaims} cited
                </strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    claimAudit.groundingScore >= 80
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(8, claimAudit.groundingScore)}%` }}
                />
              </div>
            </div>
            {claimAudit.unverifiedClaims.length ? (
              <div className={s.infoGainList}>
                {claimAudit.unverifiedClaims.map((uc, idx) => (
                  <div key={idx} className={s.claimAuditCard}>
                    <strong>Unlinked Claim #{idx + 1}</strong>
                    <span className={s.claimAuditQuote}>&ldquo;{uc.sentence}&rdquo;</span>
                    <small className={s.checkItemDetail}>{uc.cue}</small>
                    <button
                      type="button"
                      className={s.insertLinkBtn}
                      onClick={() => {
                        onRunAiHelper(
                          `Review this sentence for E-E-A-T accuracy: "${uc.sentence}". Either attribute it to one of our verified external references via Markdown [Source](url) or rephrase it into an honest, verifiable practitioner observation without invented statistics.`,
                          "article",
                        );
                      }}
                    >
                      Verify or Soften Claim with AI
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className={s.leftMetaSub}>
                Zero unlinked statistical or research claims detected in your draft.
              </p>
            )}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Section AEO Snippet &amp; Format Readiness</strong>
              <span>{snippetAudit.snippetReadyCount}/{snippetAudit.totalSections} ready</span>
            </div>
            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>40–60w Direct Answer &amp; Structural Format Score</span>
                <strong>{snippetAudit.averageScore}%</strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    snippetAudit.averageScore >= 75
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(8, snippetAudit.averageScore)}%` }}
                />
              </div>
            </div>
            {onWeaveSectionTakeaways &&
            snippetAudit.sections.some((sec) => !sec.hasCallout) ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onWeaveSectionTakeaways}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> + Weave Key Takeaway Callouts in All Sections
              </button>
            ) : null}
            {snippetAudit.sections.length ? (
              <div className={s.infoGainList}>
                {snippetAudit.sections.map((sec, idx) => (
                  <div key={sec.id || idx} className={s.snippetSectionCard}>
                    <div className={s.linkCardTop}>
                      <strong>H2 #{idx + 1}: {sec.h2}</strong>
                      <span
                        className={
                          sec.leadStatus === "optimal" ? s.kwHitBadge : s.linkNewBadge
                        }
                      >
                        {sec.leadWords}w lead ·{" "}
                        {sec.leadStatus === "optimal"
                          ? "Optimal 40-60w"
                          : sec.leadStatus === "short"
                            ? "Expand to 40-60w"
                            : "Trim to 40-60w"}
                      </span>
                    </div>
                    <div className={s.snippetBadgeRow}>
                      <span className={`${s.snippetFormatPill} ${sec.hasList ? s.snippetFormatPillOn : ""}`}>
                        {sec.hasList ? "✓ List" : "○ List"}
                      </span>
                      <span className={`${s.snippetFormatPill} ${sec.hasTable ? s.snippetFormatPillOn : ""}`}>
                        {sec.hasTable ? "✓ Table" : "○ Table"}
                      </span>
                      <span className={`${s.snippetFormatPill} ${sec.hasCallout ? s.snippetFormatPillOn : ""}`}>
                        {sec.hasCallout ? "✓ Callout" : "○ Callout"}
                      </span>
                      <span className={`${s.snippetFormatPill} ${sec.hasCitation ? s.snippetFormatPillOn : ""}`}>
                        {sec.hasCitation ? "✓ Cited" : "○ Cited"}
                      </span>
                    </div>
                    <div className={s.linkActionDualRow}>
                      <button
                        type="button"
                        className={s.insertLinkBtn}
                        onClick={() => {
                          onRunAiHelper(
                            `In H2 section "${sec.h2}", rewrite the opening paragraph immediately beneath the H2 into a direct, self-contained 45 to 55 word answer paragraph (inverted pyramid, zero throat-clearing) while keeping all ### subheadings, bullet lists, and links intact.`,
                            "article",
                          );
                        }}
                      >
                        Optimize 40–60w Lead
                      </button>
                      <button
                        type="button"
                        className={s.insertLinkBtn}
                        onClick={() =>
                          onInsertLink(
                            `__MD_BLOCK__:| ${sec.h2.slice(0, 32)} Dimension | Common Pitfall | Snippet-Ready Best Practice |\n| --- | --- | --- |\n| Opening Answer | Burying the answer after filler | State a 40–60 word direct answer first |\n| Structural Format | Long unstructured paragraphs | Pair bullet lists with a comparison table |\n| Proof & Grounding | Unlinked claims | Cite verified primary documentation |`,
                            "https://doitwithai.tools",
                          )
                        }
                      >
                        + Comparison Table
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>FAQ &amp; People Also Ask (PAA) Readiness</strong>
              <span>
                {faqPaaAudit.optimalCount}/{faqPaaAudit.totalFaqs} PAA-ready
              </span>
            </div>
            <div className={s.leftScoreProgressWrap}>
              <div className={s.leftScoreProgressLabels}>
                <span>35–55w Voice &amp; AI Overview Answer Score</span>
                <strong>{faqPaaAudit.paaReadyScore}%</strong>
              </div>
              <div className={s.scoreGaugeTrack} aria-hidden>
                <div
                  className={
                    faqPaaAudit.paaReadyScore >= 75
                      ? s.scoreGaugeFillGood
                      : s.scoreGaugeFillWarn
                  }
                  style={{ width: `${Math.max(6, faqPaaAudit.paaReadyScore)}%` }}
                />
              </div>
            </div>
            <div className={s.leftMetaSub}>
              {faqPaaAudit.totalFaqs === 0
                ? "Add FAQ items below the editor to capture Google People Also Ask and FAQPage rich results."
                : `${faqPaaAudit.optimalCount} of ${faqPaaAudit.totalFaqs} FAQ answers are in the 30–60 word PAA extraction window.`}
            </div>
            {onNormalizeFaqsPaa &&
            faqPaaAudit.totalFaqs > 0 &&
            faqPaaAudit.optimalCount < faqPaaAudit.totalFaqs ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onNormalizeFaqsPaa}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> Normalize FAQs to 35–55w PAA Window
              </button>
            ) : null}
          </div>

          <div className={s.seoBlock}>
            <div className={s.seoBlockHeader}>
              <strong>Readiness &amp; Schema Checklist</strong>
              <span>{r.score}/100</span>
            </div>
            {onRunMasterAeoPolish ? (
              <button
                type="button"
                className={`${s.btn} ${s.primary} ${s.fullWidthBtn}`}
                onClick={onRunMasterAeoPolish}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden /> 1-Click Master AEO, SERP &amp; Readiness Polish
              </button>
            ) : null}
            <div className={s.checklist}>
              {r.checks.map((c) => {
                const itemPct = c.ok ? 100 : r.words > 0 ? 38 : 0;
                return (
                  <div key={c.id} className={s.checkItemCard}>
                    <div className={s.checkItemHeader}>
                      <div className={s.checkItemTitleWrap}>
                        <span className={c.ok ? s.okDot : s.warnDot} />
                        <strong>{c.label}</strong>
                      </div>
                      <span className={c.ok ? s.checkPtsGood : s.checkPtsWarn}>
                        {c.ok ? `${c.weight}/${c.weight} pts` : `0/${c.weight} pts`}
                      </span>
                    </div>
                    <small className={s.checkItemDetail}>{c.detail}</small>
                    <div className={s.checkMiniBarTrack} aria-hidden>
                      <div
                        className={c.ok ? s.scoreGaugeFillGood : s.scoreGaugeFillWarn}
                        style={{ width: `${itemPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <CompetitorEvidencePanel
            project={project}
            onJumpToHeading={onJumpToHeading}
            onApplySanitizedMarkdown={onApplySanitizedMarkdown}
            onAskArticleAi={(prompt) => onRunAiHelper(prompt, "article")}
          />
        </div>
      ) : null}
    </aside>
  );
}
