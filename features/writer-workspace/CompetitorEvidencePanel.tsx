"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, SearchCheck, ShieldCheck, X } from "lucide-react";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import { articleMarkdown, resolveCompetitorDomains, workspace } from "./model";
import type { Project } from "./types";
import s from "./workspace.module.css";

interface CompetitorInsightResult {
  domain: string;
  url: string;
  status:
    | "accepted"
    | "ignored_irrelevant"
    | "ignored_stale"
    | "ignored_redundant"
    | "unreachable";
  relevanceScore: number;
  uniqueSubtopics: string[];
  reason: string;
}

interface CompetitorPlacementResult {
  uniqueSubtopic: string;
  mode: "selection" | "whole_article";
  recommendedH2Heading: string;
  fitScore: number;
  rationale: string;
  sourceDomain?: string;
  sourceUrl?: string;
}

interface ExternalLinkAuditIssue {
  kind: string;
  url: string;
  anchorText: string;
  message: string;
  sanitized: boolean;
}

interface QaFinding {
  category: string;
  severity: "warning" | "review_required";
  excerpt: string;
  message: string;
}

interface DraftAuditResult {
  policy: string;
  linkAudit: {
    totalExternalLinks: number;
    verifiedExternalLinks: number;
    sanitizedCount: number;
    issues: ExternalLinkAuditIssue[];
    sanitizedContent: string;
  };
  qaReport: {
    qaScore: number;
    reviewRequired: boolean;
    findings: QaFinding[];
  };
}

export function CompetitorEvidencePanel({
  project,
  selectedSectionHeading,
  onJumpToHeading,
  onApplySanitizedMarkdown,
  onAskArticleAi,
}: {
  project: Project;
  selectedSectionHeading?: string;
  onJumpToHeading?: (headingText: string) => void;
  onApplySanitizedMarkdown?: (markdown: string) => void;
  onAskArticleAi?: (prompt: string) => void;
}) {
  const w = workspace(project);
  const declaredDomains = resolveCompetitorDomains(w);
  const headings = useMemo(
    () => project.sections.map((sec) => sec.h2Text).filter(Boolean),
    [project.sections],
  );
  const currentMarkdown = useMemo(() => articleMarkdown(project), [project]);

  const [competitorUrl, setCompetitorUrl] = useState("");
  const [placementMode, setPlacementMode] = useState<"whole_article" | "selection">(
    "whole_article",
  );
  const [manualSelectedH2, setManualSelectedH2] = useState("");
  const [compBusy, setCompBusy] = useState(false);
  const [compError, setCompError] = useState("");
  const [insights, setInsights] = useState<CompetitorInsightResult[]>([]);
  const [placements, setPlacements] = useState<CompetitorPlacementResult[]>([]);

  const [auditBusy, setAuditBusy] = useState(false);
  const [auditError, setAuditError] = useState("");
  const [auditResult, setAuditResult] = useState<DraftAuditResult | null>(null);
  const [dismissedKeys, setDismissedKeys] = useState<Record<string, boolean>>({});
  const [undoMarkdown, setUndoMarkdown] = useState<string | null>(null);
  const [auditNotice, setAuditNotice] = useState("");

  const effectiveSelectedH2 =
    placementMode === "selection"
      ? selectedSectionHeading?.trim() || manualSelectedH2 || headings[0] || ""
      : "";

  const runCompetitorCheck = async (targetUrl?: string) => {
    const raw = (targetUrl ?? competitorUrl).trim();
    if (!raw || compBusy) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setCompBusy(true);
    setCompError("");

    const topicQuery =
      project.keywordCluster.primaryKeyword ||
      project.metaPack.h1Title ||
      project.projectTitle ||
      "SEO content guide";

    const res = await studioApiPost<{
      ok: boolean;
      insights?: CompetitorInsightResult[];
      placements?: CompetitorPlacementResult[];
      error?: string;
    }>("/api/studio/external-links", {
      action: "evaluate_competitors",
      competitorUrls: [normalized],
      topicQuery: topicQuery.slice(0, 380),
      articleHeadings: headings.slice(0, 25),
      ...(effectiveSelectedH2 ? { selectedSectionHeading: effectiveSelectedH2 } : {}),
    });

    setCompBusy(false);
    if ("error" in res) {
      setCompError(res.error.message);
      return;
    }
    setInsights(res.data.insights || []);
    setPlacements(res.data.placements || []);
  };

  const runDraftAudit = async () => {
    if (auditBusy) return;
    if (currentMarkdown.trim().length < 20) {
      setAuditError("Add draft content before running the External Links & QA audit.");
      return;
    }
    setAuditBusy(true);
    setAuditError("");
    setAuditNotice("");

    const approvedUrls = [
      ...(w.research?.externalLinks || []).map((l) => ({
        url: l.url,
        title: l.title,
        snippet: l.snippet,
      })),
      ...w.references
        .filter((ref) => !(w.research?.externalLinks || []).some((e) => e.url === ref.url))
        .map((ref) => ({
          url: ref.url,
          title: ref.title,
          snippet: ref.text.slice(0, 450),
        })),
    ].slice(0, 20);

    const res = await studioApiPost<DraftAuditResult & { ok: boolean }>(
      "/api/studio/external-links",
      {
        action: "audit_draft",
        content: currentMarkdown.slice(0, 78_000),
        ownSiteOrigin: w.studioWebsite?.url || project.brandSiteUrl || undefined,
        declaredCompetitorDomains: declaredDomains.slice(0, 15),
        archetype: w.research?.briefContract?.archetype || undefined,
        topicQuery:
          project.keywordCluster.primaryKeyword ||
          project.metaPack.h1Title ||
          project.projectTitle ||
          "editorial verification",
        approvedUrls,
      },
    );

    setAuditBusy(false);
    if ("error" in res) {
      setAuditError(res.error.message);
      return;
    }
    setDismissedKeys({});
    setAuditResult(res.data);
  };

  const visibleIssues =
    auditResult?.linkAudit.issues.filter(
      (issue, idx) => !dismissedKeys[`issue-${idx}-${issue.url}`],
    ) || [];
  const visibleFindings =
    auditResult?.qaReport.findings.filter(
      (finding, idx) => !dismissedKeys[`finding-${idx}-${finding.category}`],
    ) || [];

  const statusLabel = (status: CompetitorInsightResult["status"]) => {
    switch (status) {
      case "accepted":
        return { text: "Accepted", tone: "ok" as const };
      case "ignored_irrelevant":
        return { text: "Filtered · Irrelevant", tone: "warn" as const };
      case "ignored_stale":
        return { text: "Filtered · Stale", tone: "warn" as const };
      case "ignored_redundant":
        return { text: "Filtered · Redundant", tone: "muted" as const };
      default:
        return { text: "Unreachable", tone: "warn" as const };
    }
  };

  return (
    <>
      <details className={s.seoInspectorGroup} open>
        <summary>
          Competitor gap analysis{" "}
          {placements.length > 0 && <small>{placements.length} gaps</small>}
        </summary>
        <p>
          Paste a competitor URL to evaluate freshness, topical relevance, and net-new angles without bloating or linking to competitors.
        </p>

        {declaredDomains.length > 0 && (
          <div className={s.evidenceChipRow} aria-label="Declared onboarding competitors">
            {declaredDomains.map((domain) => (
              <button
                key={domain}
                type="button"
                className={s.evidenceChipBtn}
                onClick={() => {
                  const full = `https://${domain}`;
                  setCompetitorUrl(full);
                  void runCompetitorCheck(full);
                }}
                disabled={compBusy}
              >
                {domain}
              </button>
            ))}
          </div>
        )}

        <div className={s.evidenceInputRow}>
          <input
            type="url"
            value={competitorUrl}
            onChange={(e) => setCompetitorUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void runCompetitorCheck();
              }
            }}
            placeholder="https://competitor.com/article"
            aria-label="Competitor article URL"
          />
          <button
            type="button"
            disabled={compBusy || !competitorUrl.trim()}
            onClick={() => void runCompetitorCheck()}
          >
            {compBusy ? "Checking…" : "Analyze"}
          </button>
        </div>

        <div className={s.evidenceModeRow} role="group" aria-label="Placement mode">
          <button
            type="button"
            data-active={placementMode === "whole_article" || undefined}
            onClick={() => setPlacementMode("whole_article")}
          >
            Whole-Article
          </button>
          <button
            type="button"
            data-active={placementMode === "selection" || undefined}
            onClick={() => setPlacementMode("selection")}
          >
            Selection Mode
          </button>
        </div>

        {placementMode === "selection" && headings.length > 0 && (
          <select
            aria-label="Target H2 section"
            className={s.evidenceSelect}
            value={effectiveSelectedH2}
            onChange={(e) => setManualSelectedH2(e.target.value)}
          >
            {headings.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        )}

        {compError && (
          <p className={s.evidenceError} role="alert">
            {compError}
          </p>
        )}

        {insights.length > 0 && (
          <ul className={s.inspectorSectionList}>
            {insights.map((insight, idx) => {
              const badge = statusLabel(insight.status);
              return (
                <li key={`${insight.url}-${idx}`}>
                  <div className={s.evidenceStatusRow}>
                    <strong>{insight.domain}</strong>
                    <span className={s.evidenceBadge} data-tone={badge.tone}>
                      {badge.text}
                    </span>
                  </div>
                  <small>{insight.reason}</small>
                </li>
              );
            })}
          </ul>
        )}

        {placements.length > 0 && (
          <ul className={s.inspectorSectionList}>
            {placements.map((item, idx) => (
              <li key={`${item.uniqueSubtopic}-${idx}`}>
                <strong>{item.uniqueSubtopic}</strong>
                <small>
                  {item.mode === "selection" ? "Selected section" : "Best H2 match"}:{" "}
                  {item.recommendedH2Heading} ({Math.round(item.fitScore * 100)}% fit)
                </small>
                <small>{item.rationale}</small>
                <div className={s.inspectorCardActions}>
                  {onJumpToHeading && !item.recommendedH2Heading.startsWith("New H2:") && (
                    <button
                      type="button"
                      onClick={() => onJumpToHeading(item.recommendedH2Heading)}
                    >
                      Jump to H2
                    </button>
                  )}
                  {onAskArticleAi && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskArticleAi(
                          `Analyze the competitor gap "${item.uniqueSubtopic}" (${item.recommendedH2Heading}) from ${item.sourceUrl || item.sourceDomain || "competitor"}. Propose a concise, natural-flow improvement without bloating prose or linking to competitor sites.`,
                        )
                      }
                    >
                      Weave with Article AI
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className={s.seoInspectorGroup} open>
        <summary>
          External links &amp; QA audit{" "}
          {auditResult && <small>QA {auditResult.qaReport.qaScore}/100</small>}
        </summary>
        <p>
          Checks external links against verified authority evidence, strips unverified competitor links, and flags YMYL/freshness items.
        </p>

        <div className={s.inspectorCardActions}>
          <button type="button" disabled={auditBusy} onClick={() => void runDraftAudit()}>
            <SearchCheck size={13} aria-hidden="true" />
            <span>{auditBusy ? "Auditing…" : "Audit External Links & Freshness"}</span>
          </button>
          {undoMarkdown && onApplySanitizedMarkdown && (
            <button
              type="button"
              onClick={() => {
                onApplySanitizedMarkdown(undoMarkdown);
                setUndoMarkdown(null);
                setAuditNotice("Restored previous draft before link sanitization.");
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Undo Sanitization</span>
            </button>
          )}
        </div>

        {auditError && (
          <p className={s.evidenceError} role="alert">
            {auditError}
          </p>
        )}
        {auditNotice && (
          <p className={s.inspectorLinkNotice} role="status">
            {auditNotice}
          </p>
        )}

        {auditResult && (
          <div className={s.evidenceAuditBody}>
            <div className={s.evidenceAuditSummary}>
              <span>
                <ShieldCheck size={13} aria-hidden="true" />{" "}
                {auditResult.linkAudit.verifiedExternalLinks}/{auditResult.linkAudit.totalExternalLinks} verified links
              </span>
              <span
                className={s.evidenceBadge}
                data-tone={auditResult.qaReport.reviewRequired ? "warn" : "ok"}
              >
                {auditResult.qaReport.reviewRequired ? "Review required" : `QA ${auditResult.qaReport.qaScore}/100`}
              </span>
            </div>

            {auditResult.linkAudit.sanitizedCount > 0 &&
              auditResult.linkAudit.sanitizedContent !== currentMarkdown &&
              onApplySanitizedMarkdown && (
                <div className={s.inspectorCardActions} style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className={s.evidencePrimaryBtn}
                    onClick={() => {
                      setUndoMarkdown(currentMarkdown);
                      onApplySanitizedMarkdown(auditResult.linkAudit.sanitizedContent);
                      setAuditNotice(
                        `Sanitized ${auditResult.linkAudit.sanitizedCount} external link(s) while preserving surrounding prose.`,
                      );
                    }}
                  >
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>Apply Sanitized Links ({auditResult.linkAudit.sanitizedCount})</span>
                  </button>
                </div>
              )}

            {(visibleIssues.length > 0 || visibleFindings.length > 0) && (
              <ul className={s.inspectorSectionList}>
                {visibleIssues.map((issue, idx) => {
                  const key = `issue-${idx}-${issue.url}`;
                  return (
                    <li key={key}>
                      <div className={s.evidenceStatusRow}>
                        <strong>{issue.anchorText || issue.url}</strong>
                        <button
                          type="button"
                          aria-label="Dismiss issue"
                          className={s.evidenceDismissBtn}
                          onClick={() => setDismissedKeys((prev) => ({ ...prev, [key]: true }))}
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <small>{issue.message}</small>
                    </li>
                  );
                })}
                {visibleFindings.map((finding, idx) => {
                  const key = `finding-${idx}-${finding.category}`;
                  return (
                    <li key={key}>
                      <div className={s.evidenceStatusRow}>
                        <strong className={s.evidenceFindingTitle}>
                          {finding.severity === "review_required" && (
                            <AlertTriangle size={12} aria-hidden="true" />
                          )}
                          <span>
                            {finding.category.replace(/_/g, " ")} ({finding.severity === "review_required" ? "YMYL / Review" : "Warning"})
                          </span>
                        </strong>
                        <button
                          type="button"
                          aria-label="Dismiss finding"
                          className={s.evidenceDismissBtn}
                          onClick={() => setDismissedKeys((prev) => ({ ...prev, [key]: true }))}
                        >
                          <X size={12} />
                        </button>
                      </div>
                      {finding.excerpt && <small>&ldquo;{finding.excerpt}&rdquo;</small>}
                      <small>{finding.message}</small>
                    </li>
                  );
                })}
              </ul>
            )}

            {visibleIssues.length === 0 && visibleFindings.length === 0 && (
              <p>No active external link or freshness issues found.</p>
            )}
          </div>
        )}
      </details>
    </>
  );
}
