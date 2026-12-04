"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Gauge, Link2, Loader2, Sparkles } from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPipelineProgressCard,
  StudioQuickToolsDropdown,
  type StudioPipelineStep,
} from "./ui";
import { OffPageAuthorityDashboard } from "./OffPageAuthorityDashboard";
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
import type {
  AnchorDiversitySummary,
  DomainAuthorityBenchmarkRow,
  ProspectingOperatorItem,
  VerifiedBacklinkV2,
} from "@/lib/studio/off-page-audit.server";
import type { OffPagePrOutreachPack } from "@/app/api/studio/off-page-v2/route";
import type { StudioWorkspaceState } from "@/lib/studio/types";

interface AuthorityBaselineResponse {
  ok: true;
  cached: boolean;
  authority: DomainAuthorityBenchmarkRow[];
  prospectingQueries: ProspectingOperatorItem[];
}

interface VerifyBacklinksResponse {
  ok: true;
  importedFromCsvCount: number;
  verified: VerifiedBacklinkV2[];
  anchorSummary: AnchorDiversitySummary;
}

interface PrOutreachResponse {
  ok: true;
  targetPageUrl: string;
  pack: OffPagePrOutreachPack;
}

const OFFPAGE_DRAWER_TOOLS = [
  { slug: "competitor-backlink-gap-analyzer", label: "Competitor Backlink Gap" },
  { slug: "backlink-verification-tool", label: "Backlink Verifier" },
  { slug: "unlinked-brand-mention-checker", label: "Brand Mentions" },
  { slug: "digital-pr-linkable-asset-planner", label: "Digital PR Planner" },
  { slug: "outreach-email-builder", label: "Outreach Email Builder" },
  { slug: "anchor-text-analyzer", label: "Anchor Text Analyzer" },
];

const OFFPAGE_PIPELINE_STEPS: Record<
  "authority" | "backlinks" | "outreach",
  StudioPipelineStep[]
> = {
  authority: [
    {
      id: "opr",
      label: "Querying Open PageRank domain authority",
      detail: "Benchmarking your domain against selected competitors",
    },
    {
      id: "queries",
      label: "Building smart link-prospecting queries",
      detail: "Generating unlinked mention & editorial roundup operators",
    },
  ],
  backlinks: [
    {
      id: "parse",
      label: "Parsing referring URLs & GSC Links CSV",
      detail: "Deduplicating up to 25 referring pages with SSRF protection",
    },
    {
      id: "verify",
      label: "Verifying live links, rel & anchor diversity",
      detail: "Checking HTTP status, dofollow/nofollow attributes & target hrefs",
    },
  ],
  outreach: [
    {
      id: "context",
      label: "Analyzing target page & brand positioning",
      detail: "Aligning digital PR angles with your connected domain",
    },
    {
      id: "pack",
      label: "Generating linkable assets & pitch templates",
      detail: "Creating white-hat guest post pitches & outreach scripts",
    },
  ],
};

export default function StudioOffPageClient() {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [activeTab, setActiveTab] = useState<"strategy" | "verifier">(
    "strategy",
  );
  const [targetPageUrl, setTargetPageUrl] = useState("");
  const [competitorInput, setCompetitorInput] = useState("");
  const [referringInput, setReferringInput] = useState("");

  const [runningMode, setRunningMode] = useState<
    "authority" | "backlinks" | "outreach" | null
  >(null);
  const [errorState, setErrorState] = useState<StudioApiClientError | null>(
    null,
  );

  const [authorityRows, setAuthorityRows] = useState<
    DomainAuthorityBenchmarkRow[]
  >([]);
  const [prospectingQueries, setProspectingQueries] = useState<
    ProspectingOperatorItem[]
  >([]);
  const [verifiedBacklinks, setVerifiedBacklinks] = useState<
    VerifiedBacklinkV2[]
  >([]);
  const [anchorSummary, setAnchorSummary] =
    useState<AnchorDiversitySummary | null>(null);
  const [prPack, setPrPack] = useState<OffPagePrOutreachPack | null>(null);

  useEffect(() => {
    const initial = loadStudioState();
    setStudio(initial);
    const active =
      initial.sites.find((s) => s.id === initial.activeSiteId) ||
      initial.sites[0];
    if (active?.url) {
      setTargetPageUrl(active.url);
    }
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const brandName = activeSite?.name || "Your Brand";
  const siteNiche =
    activeSite?.coreOfferSummary || activeSite?.niche || "Digital Business";
  const competitorDomains = competitorInput
    .split(/[\n,;]+/)
    .map((d) => d.trim())
    .filter(Boolean)
    .slice(0, 3);

  const ensureConnectedSite = (): string | null => {
    if (!activeSite?.url) {
      setErrorState({
        code: "FORBIDDEN",
        message:
          "Connect a website in the Studio Workspace Hub before running Off-Page SEO.",
        status: 403,
        retryable: false,
      });
      return null;
    }
    return activeSite.url;
  };

  const handleRunAuthorityBaseline = async () => {
    setErrorState(null);
    const connectedSiteUrl = ensureConnectedSite();
    if (!connectedSiteUrl) return;

    setRunningMode("authority");
    const res = await studioApiPost<AuthorityBaselineResponse>(
      "/api/studio/off-page-v2",
      {
        mode: "authority-baseline",
        connectedSiteUrl,
        siteName: brandName,
        niche: siteNiche,
        competitorDomains,
      },
    );
    setRunningMode(null);

    if ("error" in res) {
      setErrorState(res.error);
      return;
    }

    setAuthorityRows(res.data.authority || []);
    setProspectingQueries(res.data.prospectingQueries || []);
  };

  const handleGeneratePrOutreach = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorState(null);
    const connectedSiteUrl = ensureConnectedSite();
    if (!connectedSiteUrl) return;

    let resolvedTargetUrl = connectedSiteUrl;
    if (targetPageUrl.trim()) {
      const check = assertUrlMatchesConnectedSite(
        targetPageUrl,
        connectedSiteUrl,
      );
      if ("reason" in check) {
        setErrorState({
          code: "FORBIDDEN",
          message: check.reason,
          status: 403,
          retryable: false,
        });
        return;
      }
      resolvedTargetUrl = check.normalizedUrl;
    }

    setRunningMode("outreach");
    const res = await studioApiPost<PrOutreachResponse>(
      "/api/studio/off-page-v2",
      {
        mode: "pr-outreach",
        connectedSiteUrl,
        siteName: brandName,
        niche: siteNiche,
        targetPageUrl: resolvedTargetUrl,
        competitorDomains,
      },
    );
    setRunningMode(null);

    if ("error" in res) {
      setErrorState(res.error);
      return;
    }

    setPrPack(res.data.pack);
  };

  const handleVerifyBacklinks = async (
    e?: React.FormEvent,
    gscCsvText?: string,
  ) => {
    e?.preventDefault();
    setErrorState(null);
    const connectedSiteUrl = ensureConnectedSite();
    if (!connectedSiteUrl) return;

    const referringUrls = referringInput
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean)
      .slice(0, 25);

    if (referringUrls.length === 0 && !gscCsvText?.trim()) {
      setErrorState({
        code: "INVALID_INPUT",
        message:
          "Paste at least one referring URL or upload a Google Search Console Links CSV.",
        status: 400,
        retryable: false,
      });
      return;
    }

    setRunningMode("backlinks");
    const res = await studioApiPost<VerifyBacklinksResponse>(
      "/api/studio/off-page-v2",
      {
        mode: "verify-backlinks",
        connectedSiteUrl,
        siteName: brandName,
        referringUrls,
        ...(gscCsvText ? { gscCsvText } : {}),
        maxUrls: 25,
      },
    );
    setRunningMode(null);

    if ("error" in res) {
      setErrorState(res.error);
      return;
    }

    setVerifiedBacklinks(res.data.verified || []);
    setAnchorSummary(res.data.anchorSummary || null);
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Off-Page SEO, Backlinks & Digital PR Workbench"
        subtitle="Benchmark Open PageRank authority, verify GSC CSV & referring backlinks, audit anchor diversity, and generate white-hat Digital PR outreach packs."
        actions={
          <StudioQuickToolsDropdown
            items={OFFPAGE_DRAWER_TOOLS.map((tool) => ({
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

      <StudioFilterBar
        tabs={[
          { id: "strategy", label: "Authority & Digital PR Pack" },
          { id: "verifier", label: "GSC CSV & Live Backlink Verifier" },
        ]}
        activeTabId={activeTab}
        onTabChange={(id) => {
          setActiveTab(id as "strategy" | "verifier");
          setErrorState(null);
        }}
      />

      {activeTab === "strategy" ? (
        <div className={`${STUDIO_TOKENS.card} p-5`}>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Authority Benchmark &amp; Digital PR Campaign Controls
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Select a same-domain target page and optional competitor domains to
            benchmark authority or generate linkable asset &amp; outreach packs
            for {brandName}.
          </p>

          <form
            onSubmit={handleGeneratePrOutreach}
            className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center"
          >
            {activeSite && activeSite.sitemapUrls.length > 0 && (
              <select
                aria-label="Select target page from connected sitemap"
                value={targetPageUrl || activeSite.url}
                onChange={(e) => {
                  setTargetPageUrl(e.target.value);
                  setErrorState(null);
                }}
                className={`${STUDIO_TOKENS.select} lg:w-64`}
              >
                <option value={activeSite.url}>
                  Site Root ({activeSite.url})
                </option>
                {activeSite.sitemapUrls.map((u) => (
                  <option key={u.url} value={u.url}>
                    {u.url}
                  </option>
                ))}
              </select>
            )}

            <input
              type="text"
              value={competitorInput}
              onChange={(e) => setCompetitorInput(e.target.value)}
              placeholder="Optional competitor domains (e.g., ahrefs.com, semrush.com)"
              className={`${STUDIO_TOKENS.input} flex-1`}
            />

            <button
              type="button"
              disabled={runningMode !== null}
              onClick={() => void handleRunAuthorityBaseline()}
              className={`${STUDIO_TOKENS.secondaryBtn} shrink-0`}
            >
              {runningMode === "authority" ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <Gauge size={13} />
                  <span>Authority Baseline</span>
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={runningMode !== null}
              className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
            >
              {runningMode === "outreach" ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>Generate PR &amp; Outreach</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className={`${STUDIO_TOKENS.card} p-5`}>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Verify Referring URLs or Import Google Search Console Links CSV
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Paste up to 25 referring URLs (one per line) below, or upload a GSC
            Links CSV inside the dashboard table to inspect live links,{" "}
            <code>rel</code> attributes, and anchor diversity.
          </p>

          <form onSubmit={(e) => void handleVerifyBacklinks(e)} className="mt-4 space-y-3">
            <textarea
              rows={4}
              value={referringInput}
              onChange={(e) => setReferringInput(e.target.value)}
              placeholder={
                "https://partnerblog.com/seo-guide\nhttps://example.org/resources"
              }
              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B5BDB] focus:outline-none dark:border-white/[0.1] dark:bg-[#0D1017] dark:text-white dark:focus:border-[#4F6BFF]"
            />
            <button
              type="submit"
              disabled={runningMode !== null}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {runningMode === "backlinks" ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Link2 size={13} />
                  <span>Verify Live Backlinks</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {errorState && (
        <StudioErrorAlert
          title="Off-Page SEO request failed"
          message={errorState.message}
          code={errorState.code}
          retryable={errorState.retryable}
          retryAfterSec={errorState.retryAfterSec}
          onRetry={
            errorState.retryable
              ? () => {
                  if (activeTab === "verifier") {
                    void handleVerifyBacklinks();
                  } else {
                    void handleGeneratePrOutreach();
                  }
                }
              : undefined
          }
          onDismiss={() => setErrorState(null)}
        />
      )}

      {runningMode && (
        <StudioPipelineProgressCard
          title={
            runningMode === "authority"
              ? "Benchmarking Domain Authority & Prospecting Queries"
              : runningMode === "backlinks"
                ? "Verifying Live Backlinks & Anchor Diversity"
                : "Generating Digital PR & Outreach Campaign Pack"
          }
          subtitle="Powered by /api/studio/off-page-v2"
          steps={OFFPAGE_PIPELINE_STEPS[runningMode]}
          skeletonRows={4}
        />
      )}

      {!runningMode && (
        <OffPageAuthorityDashboard
          authorityRows={authorityRows}
          prospectingQueries={prospectingQueries}
          verifiedBacklinks={verifiedBacklinks}
          anchorSummary={anchorSummary}
          prPack={prPack}
          aiOutreachLocked={false}
          onCsvFileLoaded={(csvText) => void handleVerifyBacklinks(undefined, csvText)}
          onDraftAssetInWriter={(title, angle) => {
            const params = new URLSearchParams({
              keyword: title,
              outline: angle,
            });
            router.push(`/studio/writer?${params.toString()}`);
          }}
        />
      )}
    </StudioPageCanvas>
  );
}
