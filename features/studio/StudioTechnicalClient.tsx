"use client";

import React, { useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPipelineProgressCard,
  StudioQuickToolsDropdown,
  type StudioPipelineStep,
} from "./ui";
import { TechnicalAuditDashboard } from "./TechnicalAuditDashboard";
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
import type { TechnicalAuditReportV2 } from "@/lib/studio/technical-audit.server";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";

interface TechnicalV2Response {
  ok: true;
  cached: boolean;
  technical: TechnicalAuditReportV2;
}

const TECHNICAL_DRAWER_TOOLS = [
  { slug: "schema-markup-generator", label: "@graph Schema Builder" },
  { slug: "robots-txt-generator", label: "robots.txt Generator" },
  { slug: "llms-txt-generator", label: "llms.txt AI Crawler Builder" },
  { slug: "sitemap-xml-generator", label: "XML Sitemap Builder" },
  { slug: "core-web-vitals-checker", label: "Core Web Vitals Checker" },
  { slug: "faq-schema-validator", label: "FAQ Schema Validator" },
];

const TECHNICAL_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "crawl",
    label: "Checking HTTP, canonicals & security headers",
    detail: "Validating same-domain lock, HTTPS, HSTS, and indexability",
  },
  {
    id: "bots",
    label: "Auditing AI crawler rules, sitemaps & llms.txt",
    detail: "Inspecting GPTBot, ClaudeBot, PerplexityBot & XML sitemaps",
  },
  {
    id: "cwv",
    label: "Measuring Core Web Vitals & live link health",
    detail: "Querying CrUX/PSI metrics and sampling up to 25 internal links",
  },
];

export default function StudioTechnicalClient() {
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [urlInput, setUrlInput] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [errorState, setErrorState] = useState<StudioApiClientError | null>(
    null,
  );
  const [report, setReport] = useState<TechnicalAuditReportV2 | null>(null);
  const [cachedResult, setCachedResult] = useState(false);

  useEffect(() => {
    const initial = loadStudioState();
    setStudio(initial);
    const active =
      initial.sites.find((s) => s.id === initial.activeSiteId) ||
      initial.sites[0];
    if (active?.url) setUrlInput(active.url);
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const runTechnicalAudit = async (forceRefresh = false) => {
    setErrorState(null);
    const connectedSiteUrl = activeSite?.url || "";
    const check = assertUrlMatchesConnectedSite(urlInput, connectedSiteUrl);
    if ("reason" in check) {
      setErrorState({
        code: "FORBIDDEN",
        message: check.reason,
        status: 403,
        retryable: false,
      });
      return;
    }

    setInspecting(true);
    const res = await studioApiPost<TechnicalV2Response>(
      "/api/studio/technical-v2",
      {
        url: check.normalizedUrl,
        connectedSiteUrl,
        syncedSitemapCount: activeSite?.sitemapUrls.length || 0,
        includeCwv: true,
        forceRefresh,
      },
    );
    setInspecting(false);

    if ("error" in res) {
      setErrorState(res.error);
      return;
    }

    setReport(res.data.technical);
    setCachedResult(Boolean(res.data.cached));
  };

  const handleRunTechnicalAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runTechnicalAudit(false);
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Technical SEO & AI Crawlability"
        subtitle="Inspect Core Web Vitals, AI crawler permissions (robots.txt & llms.txt), multi-path XML sitemaps, security headers, live link health, and @graph JSON-LD schema."
        actions={
          <StudioQuickToolsDropdown
            items={TECHNICAL_DRAWER_TOOLS.map((tool) => ({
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
          onSubmit={handleRunTechnicalAudit}
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
        >
          {activeSite && activeSite.sitemapUrls.length > 0 && (
            <select
              aria-label="Choose URL from connected sitemap"
              value={
                activeSite.sitemapUrls.some((u) => u.url === urlInput)
                  ? urlInput
                  : "__custom__"
              }
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  setUrlInput(e.target.value);
                  setErrorState(null);
                }
              }}
              className={`${STUDIO_TOKENS.select} lg:w-64`}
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
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            urlKind="domain"
            placeholder={activeSite?.url || "https://yourdomain.com"}
            className={`${STUDIO_TOKENS.input} flex-1`}
          />

          <button
            type="submit"
            disabled={inspecting}
            className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
          >
            {inspecting ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Inspecting...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={13} />
                <span>Inspect Health</span>
              </>
            )}
          </button>
        </form>

        {errorState && (
          <StudioErrorAlert
            className="mt-3"
            title="Technical inspection blocked or failed"
            message={errorState.message}
            code={errorState.code}
            retryable={errorState.retryable}
            retryAfterSec={errorState.retryAfterSec}
            onRetry={
              errorState.retryable
                ? () => void runTechnicalAudit(false)
                : undefined
            }
            onDismiss={() => setErrorState(null)}
          />
        )}
      </div>

      {inspecting && (
        <StudioPipelineProgressCard
          title="Inspecting Technical SEO & AI Crawlability"
          subtitle="Locked strictly to your connected domain"
          steps={TECHNICAL_PIPELINE_STEPS}
          skeletonRows={4}
        />
      )}

      {!inspecting && report && (
        <TechnicalAuditDashboard
          report={report}
          cached={cachedResult}
          aiFixesLocked={false}
        />
      )}
    </StudioPageCanvas>
  );
}
