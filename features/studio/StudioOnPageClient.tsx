"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileSearch, Loader2 } from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPipelineProgressCard,
  StudioQuickToolsDropdown,
  type StudioPipelineStep,
} from "./ui";
import { OnPageRubricDashboard } from "./OnPageRubricDashboard";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  studioApiPost,
  type StudioApiClientError,
} from "@/lib/studio/studio-api-client";
import type { DeepOnPageDeterministicReport } from "@/lib/studio/on-page-rubric.server";
import type { OnPageAiPatchV2 } from "@/app/api/studio/on-page-v2/route";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";

interface OnPageV2Response {
  ok: true;
  cached: boolean;
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2;
  usedAi: boolean;
}

const ONPAGE_DRAWER_TOOLS = [
  { slug: "on-page-ai-seo-analyzer", label: "36-Factor On-Page Analyzer" },
  { slug: "eeat-content-auditor", label: "E-E-A-T Quality Auditor" },
  { slug: "internal-link-opportunity-finder", label: "Internal Link Finder" },
  { slug: "ai-citation-readiness-checker", label: "GEO Citation Readiness" },
  { slug: "readability-checker", label: "Readability Scorer" },
];

const ONPAGE_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "fetch",
    label: "Fetching live page HTML",
    detail: "Verifying same-domain lock and downloading rendered markup",
  },
  {
    id: "rubric",
    label: "Scoring 8 On-Page & GEO categories",
    detail: "Evaluating headings, metadata, entities, internal links & schema",
  },
  {
    id: "patch",
    label: "Synthesizing page-type-safe AI patch",
    detail: "Drafting title, meta description, 50-word GEO capsule & FAQs",
  },
];

export default function StudioOnPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [targetUrl, setTargetUrl] = useState("");
  const [targetKeyword, setTargetKeyword] = useState("");
  const [running, setRunning] = useState(false);
  const [errorState, setErrorState] = useState<StudioApiClientError | null>(
    null,
  );
  const [auditReport, setAuditReport] =
    useState<DeepOnPageDeterministicReport | null>(null);
  const [aiPatch, setAiPatch] = useState<OnPageAiPatchV2 | null>(null);
  const [cachedResult, setCachedResult] = useState(false);

  useEffect(() => {
    const initial = loadStudioState();
    setStudio(initial);
    const active =
      initial.sites.find((s) => s.id === initial.activeSiteId) ||
      initial.sites[0];
    const queryUrl = searchParams?.get("url") || "";
    const defaultUrl = queryUrl || active?.url || "";
    setTargetUrl(defaultUrl);

    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, [searchParams]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const runAudit = async (forceRefresh = false) => {
    setErrorState(null);
    const connectedSiteUrl = activeSite?.url || "";
    const check = assertUrlMatchesConnectedSite(targetUrl, connectedSiteUrl);
    if ("reason" in check) {
      setErrorState({
        code: "FORBIDDEN",
        message: check.reason,
        status: 403,
        retryable: false,
      });
      return;
    }

    setRunning(true);
    const res = await studioApiPost<OnPageV2Response>("/api/studio/on-page-v2", {
      url: check.normalizedUrl,
      connectedSiteUrl,
      targetKeyword: targetKeyword.trim(),
      siteName: activeSite?.name || "",
      niche: activeSite?.coreOfferSummary || activeSite?.niche || "",
      audience: activeSite?.audience || "",
      forceRefresh,
      sitemapUrls: (activeSite?.sitemapUrls || []).slice(0, 500).map((u) => ({
        url: u.url,
        title: u.title || "",
      })),
    });
    setRunning(false);

    if ("error" in res) {
      setErrorState(res.error);
      return;
    }

    setAuditReport(res.data.report);
    setAiPatch(res.data.aiPatch);
    setCachedResult(Boolean(res.data.cached));
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAudit(false);
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="On-Page SEO & Existing Page Optimizer"
        subtitle="Evidence-backed 8-Category On-Page & AI Search (GEO) Scorecard + Page-Type-Safe Meta, H1, 50-Word Capsule & FAQ Patches."
        actions={
          <StudioQuickToolsDropdown
            items={ONPAGE_DRAWER_TOOLS.map((tool) => ({
              label: tool.label,
              onClick: () =>
                dispatchStudioDrawer({
                  type: "open-tool",
                  slug: tool.slug,
                  title: tool.label,
                }),
            }))}
          />
        }
      />

      <div className={`${STUDIO_TOKENS.card} p-4`}>
        <form
          onSubmit={handleRunAudit}
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
        >
          {activeSite && activeSite.sitemapUrls.length > 0 && (
            <select
              aria-label="Choose URL from connected sitemap"
              value={
                activeSite.sitemapUrls.some((u) => u.url === targetUrl)
                  ? targetUrl
                  : "__custom__"
              }
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  setTargetUrl(e.target.value);
                  setErrorState(null);
                }
              }}
              className={`${STUDIO_TOKENS.select} lg:w-56`}
            >
              {activeSite.sitemapUrls.map((u) => (
                <option key={u.url} value={u.url}>
                  {u.url}
                </option>
              ))}
              <option value="__custom__">Custom same-domain URL...</option>
            </select>
          )}

          <ToolUrlInput
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder={
              activeSite?.url
                ? `${activeSite.url.replace(/\/$/, "")}/page-to-audit`
                : "https://yourdomain.com/page-to-audit"
            }
            className={`${STUDIO_TOKENS.input} flex-1`}
          />

          <input
            type="text"
            value={targetKeyword}
            onChange={(e) => setTargetKeyword(e.target.value)}
            placeholder="Target keyword (optional)"
            className={`${STUDIO_TOKENS.input} lg:w-56`}
          />

          <button
            type="submit"
            disabled={running}
            className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
          >
            {running ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <FileSearch size={13} />
                <span>Run Audit</span>
              </>
            )}
          </button>
        </form>

        {errorState && (
          <StudioErrorAlert
            className="mt-3"
            title="On-Page audit blocked or failed"
            message={errorState.message}
            code={errorState.code}
            retryable={errorState.retryable}
            retryAfterSec={errorState.retryAfterSec}
            onRetry={
              errorState.retryable ? () => void runAudit(false) : undefined
            }
            onDismiss={() => setErrorState(null)}
          />
        )}
      </div>

      {running && (
        <StudioPipelineProgressCard
          title="Running 8-Category On-Page & GEO Audit"
          subtitle="Locked strictly to your connected domain"
          steps={ONPAGE_PIPELINE_STEPS}
          skeletonRows={4}
        />
      )}

      {!running && auditReport && (
        <OnPageRubricDashboard
          report={auditReport}
          aiPatch={aiPatch}
          cached={cachedResult}
          aiPatchLocked={false}
          onSelectNgramKeyword={(phrase) => setTargetKeyword(phrase)}
          onOpenInWriter={(keyword, subtopics) => {
            const params = new URLSearchParams({
              keyword,
              ...(subtopics.length > 0
                ? { outline: subtopics.slice(0, 4).join(" | ") }
                : {}),
            });
            router.push(`/studio/writer?${params.toString()}`);
          }}
        />
      )}
    </StudioPageCanvas>
  );
}
