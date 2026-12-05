"use client";

import { authorizedWebsiteFetch } from "@/features/website-builder/lib/supabase/browser";
import { useStudioSiteNavigation } from "./site-navigation";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FilePenLine,
  FileSearch,
  Globe,
  KeyRound,
  Link2,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import {
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPipelineProgressCard,
  type StudioPipelineStep,
} from "./ui";
import {
  studioApiPost,
  type StudioApiClientError,
} from "@/lib/studio/studio-api-client";
import {
  syncKeywordsToCloud,
  syncSiteToCloud,
} from "@/lib/studio/cloud-sync-client";
import {
  createDefaultStudioState,
  loadStudioState,
  removeConnectedSite,
  subscribeStudioState,
  upsertConnectedSite,
} from "@/lib/studio/store";
import type {
  ConnectedStudioSite,
  SavedKeywordItem,
  SiteAuditSnapshot,
  StudioWorkspaceState,
} from "@/lib/studio/types";

interface CloudBuilderSite {
  projectId: string;
  name: string;
  templateName: string;
  mode: string;
  publicSlug: string | null;
  isPublished: boolean;
  publishedPostCount: number;
  seoHealthScore: number;
  updatedAt: string;
}

const SITE_ONBOARDING_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "crawl",
    label: "Fetching website & metadata",
    detail: "Reading homepage HTML, headings, canonicals, and JSON-LD schema",
  },
  {
    id: "sitemap",
    label: "Crawling XML sitemap & existing pages",
    detail: "Indexing live URLs to power internal linking and prevent cannibalization",
  },
  {
    id: "dna",
    label: "Extracting Brand DNA & niche",
    detail: "Identifying services, target audience, brand colors, and topical pillars",
  },
  {
    id: "keywords",
    label: "Researching 10 high-intent keywords",
    detail: "Synthesizing net-new commercial & informational blog topics",
  },
  {
    id: "workspace",
    label: "Preparing Keyword & Studio workspace",
    detail: "Saving your site Knowledge Base and opening Keyword Research",
  },
];

export default function StudioWorkspaceHubClient() {
  const router = useRouter();
  const switchWebsite = useStudioSiteNavigation();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [cloudSites, setCloudSites] = useState<CloudBuilderSite[]>([]);
  const [showQuickConnect, setShowQuickConnect] = useState(false);

  // Quick-Connect Website form state
  const [siteUrl, setSiteUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [audience, setAudience] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<StudioApiClientError | null>(
    null,
  );

  useEffect(() => {
    setStudio(loadStudioState());
    const unsub = subscribeStudioState(() => setStudio(loadStudioState()));

    authorizedWebsiteFetch("/api/website-builder/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.websites)) {
          setCloudSites(data.websites as CloudBuilderSite[]);
        }
      })
      .catch(() => {});

    return unsub;
  }, []);

  const handleOpenSiteDashboard = (
    siteId: string,
    destination = "/studio/keywords",
  ) => {
    switchWebsite(siteId, destination);
  };

  const handleImportBuilderSite = (cloud: CloudBuilderSite) => {
    const slug = (cloud.publicSlug || cloud.name || "site")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    const domain = `${slug || "creator"}.doitwithai.site`;
    const nowIso = new Date().toISOString();
    const mapped: ConnectedStudioSite = {
      id: `builder-${cloud.projectId}`,
      name: cloud.name || "Builder Website",
      url: `https://${domain}`,
      niche: cloud.templateName || "Editorial & Digital Brand",
      audience: "Organic search visitors & readers",
      primaryGoal: "Publish high-ranking articles and optimize site SEO",
      brandColorHex: "#5271FF",
      sourceType: "website-builder",
      isolatedSubdomain: domain,
      builderProjectId: cloud.projectId,
      sitemapUrls: [],
      auditSnapshot: null,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
    void syncSiteToCloud(mapped).then(({ cloudSiteId }) => {
      if (!cloudSiteId) {
        setConnectError({ code: "SAVE_FAILED", message: "Could not connect this Builder website to your account.", status: 502, retryable: true });
        return;
      }
      upsertConnectedSite({ ...mapped, id: cloudSiteId }, []);
      router.push("/studio/keywords");
    });
  };

  const handleQuickConnectSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setConnectError(null);
    if (!siteUrl.trim()) {
      setConnectError({
        code: "INVALID_INPUT",
        message: "Enter your website URL (for example, https://yourdomain.com).",
        status: 400,
        retryable: false,
      });
      return;
    }

    setConnecting(true);
    try {
      const res = await studioApiPost<{
        error?: string;
        siteName?: string;
        normalizedUrl?: string;
        brandColorHex?: string;
        topicSeed?: string;
        coreOfferSummary?: string;
        businessModel?: string;
        detectedAudience?: string;
        detectedContentPillars?: string[];
        robotsTxtPreview?: string;
        hasLlmsTxt?: boolean;
        sitemapUrls?: Array<{ url: string; title: string }>;
        snapshot?: SiteAuditSnapshot;
        seedKeywords?: SavedKeywordItem[];
      }>("/api/studio/snapshot", {
        url: siteUrl.trim(),
        niche: niche.trim(),
        audience: audience.trim(),
        primaryGoal:
          "Grow organic traffic with high-intent blog content and clean technical/on-page SEO",
      }, { timeoutMs: 55_000 });

      if ("error" in res) {
        setConnectError(res.error);
        return;
      }

      const payload = res.data;
      if (!payload.snapshot || !payload.normalizedUrl) {
        setConnectError({
          code: "INVALID_RESPONSE",
          message:
            payload.error ||
            "Unable to analyze that URL. Check the domain and try again.",
          status: res.status,
          retryable: true,
        });
        return;
      }

      const nowIso = new Date().toISOString();
      const siteId = `site-${Date.now()}`;
      const newSite: ConnectedStudioSite = {
        id: siteId,
        name: payload.siteName || new URL(payload.normalizedUrl).hostname,
        url: payload.normalizedUrl,
        niche: payload.topicSeed || "Unclassified online business",
        audience:
          audience.trim() ||
          payload.detectedAudience ||
          "Search-driven buyers, readers, and practitioners",
        primaryGoal:
          "Grow organic traffic with high-intent blog content and clean technical/on-page SEO",
        brandColorHex: payload.brandColorHex || "#5271FF",
        sourceType: "external-url",
        coreOfferSummary: payload.coreOfferSummary,
        businessModel: payload.businessModel,
        detectedContentPillars: payload.detectedContentPillars,
        robotsTxtPreview: payload.robotsTxtPreview,
        hasLlmsTxt: payload.hasLlmsTxt,
        sitemapUrls: payload.sitemapUrls || [],
        auditSnapshot: payload.snapshot,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      const { cloudSiteId } = await syncSiteToCloud(newSite);
      if (!cloudSiteId) {
        setConnectError({ code: "SAVE_FAILED", message: "Could not save this website to your account. Please try again.", status: 502, retryable: true });
        return;
      }
      const connectedSite = { ...newSite, id: cloudSiteId };
      await syncKeywordsToCloud(cloudSiteId, payload.seedKeywords || []);
      upsertConnectedSite(connectedSite, payload.seedKeywords || []);
      router.push("/studio/keywords");
    } finally {
      setConnecting(false);
    }
  };

  const unsyncedCloudSites = cloudSites.filter(
    (cs) => !studio.sites.some((s) => s.builderProjectId === cs.projectId),
  );

  const showConnectPanel = studio.sites.length === 0 || showQuickConnect;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Your Websites & Studios"
        subtitle="Select a connected website to open its dedicated SEO & Content Writer dashboard, or open the AI Website Builder inside your workspace."
        actions={
          studio.sites.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowQuickConnect((prev) => !prev)}
              className={STUDIO_TOKENS.primaryBtn}
            >
              <Plus size={14} />
              <span>{showQuickConnect ? "Hide Connect Form" : "Connect Website"}</span>
            </button>
          ) : undefined
        }
      />

      {/* SECTION 1: CONNECTED WEBSITES */}
      <section aria-labelledby="connected-websites-heading">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2
              id="connected-websites-heading"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Connected Websites
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click a website to enter its Content Writer, Keyword, On-Page,
              Technical &amp; Off-Page SEO workspace.
            </p>
          </div>
          <span className="tabular-nums rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
            {studio.sites.length} {studio.sites.length === 1 ? "site" : "sites"}
          </span>
        </div>

        {/* Inline Connect Website Form (auto-open when 0 sites, or toggled via + Connect Website) */}
        {showConnectPanel && (
          <div className="mb-6 space-y-4">
            <form
              onSubmit={handleQuickConnectSubmit}
              className={`p-5 sm:p-6 ${STUDIO_TOKENS.card}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Connect an Existing Website
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    We crawl your live homepage, metadata, JSON-LD schema, XML
                    sitemap, and niche to prepare tailored article ideas and SEO
                    checks in real time.
                  </p>
                </div>
                <Link
                  href="/studio/onboarding"
                  className="text-xs font-medium text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                >
                  Advanced setup options
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Website URL
                  </label>
                  <ToolUrlInput
                    value={siteUrl}
                    onChange={(e) => setSiteUrl(e.target.value)}
                    urlKind="domain"
                    placeholder="https://yourdomain.com"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Niche / Offer <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="Auto-detected from site"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Audience <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="Founders, buyers, teams..."
                    className={STUDIO_TOKENS.input}
                  />
                </div>
              </div>

              {connectError && (
                <StudioErrorAlert
                  title="Could not connect website"
                  message={connectError.message}
                  code={connectError.code}
                  retryable={connectError.retryable}
                  retryAfterSec={connectError.retryAfterSec}
                  onRetry={() => void handleQuickConnectSubmit()}
                  onDismiss={() => setConnectError(null)}
                  className="mt-3"
                />
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    Live XML sitemap &amp; internal links
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    Brand DNA &amp; 10 tailored keyword ideas
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={connecting}
                  className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-60`}
                >
                  {connecting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Analyzing Below…</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze &amp; Open Website Dashboard</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {connecting && (
              <StudioPipelineProgressCard
                testId="site-connect-pipeline-progress"
                title={`Analyzing ${siteUrl.trim().replace(/^https?:\/\//i, "").split("/")[0] || "your website"}`}
                subtitle="Building your Brand DNA Knowledge Base, crawling sitemap URLs, and discovering fresh keywords"
                steps={SITE_ONBOARDING_PIPELINE_STEPS}
                stepDurationMs={2300}
                skeletonRows={3}
              />
            )}
          </div>
        )}

        {/* Connected Website Cards Grid */}
        {studio.sites.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {studio.sites.map((site) => {
              const siteKeywords = studio.keywords.filter(
                (k) => k.siteId === site.id,
              );
              const cleanHost =
                site.sourceType === "website-builder" && site.isolatedSubdomain
                  ? site.isolatedSubdomain
                  : site.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
              const healthScore = site.auditSnapshot?.overallScore;

              return (
                <div
                  key={site.id}
                  className={`group flex flex-col justify-between p-5 transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/keywords")
                        }
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white"
                          style={{
                            backgroundColor: site.brandColorHex || "#4F6BFF",
                          }}
                        >
                          {site.name.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-base font-semibold text-slate-900 group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                            {site.name}
                          </span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {cleanHost}
                          </span>
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                          {site.sourceType === "website-builder"
                            ? "Builder Site"
                            : "Connected Domain"}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const response = await authorizedWebsiteFetch(
                              `/api/studio/cloud/sites?url=${encodeURIComponent(site.url)}`, { method: "DELETE" }
                            ).catch(() => null);
                            if (response?.ok) removeConnectedSite(site.id);
                            else setConnectError({ code: "DISCONNECT_FAILED", message: "Could not disconnect this website. Please try again.", status: response?.status ?? 0, retryable: true });
                          }}
                          title="Remove from hub"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {site.coreOfferSummary || site.niche}
                    </p>

                    {/* Clean Metrics Row */}
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#14171D]">
                      <div>
                        <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                          {siteKeywords.length}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Article Ideas
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                          {site.sitemapUrls.length}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Sitemap URLs
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                          {typeof healthScore === "number"
                            ? `${healthScore}/100`
                            : "Ready"}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          SEO Pulse
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Primary & Quick Module Entry Buttons */}
                  <div className="mt-4 space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenSiteDashboard(site.id, "/studio/keywords")
                      }
                      className={`${STUDIO_TOKENS.secondaryBtn} w-full justify-between py-2`}
                    >
                      <span className="flex items-center gap-2">
                        <FilePenLine size={14} />
                        Open Content Writer &amp; SEO Dashboard
                      </span>
                      <ArrowRight size={14} />
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/overview")
                        }
                        className={STUDIO_TOKENS.ghostBtn}
                      >
                        Overview
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/keywords")
                        }
                        className={STUDIO_TOKENS.ghostBtn}
                      >
                        <KeyRound size={11} /> Keywords
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/on-page")
                        }
                        className={STUDIO_TOKENS.ghostBtn}
                      >
                        <FileSearch size={11} /> On-Page
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/technical")
                        }
                        className={STUDIO_TOKENS.ghostBtn}
                      >
                        <ShieldCheck size={11} /> Technical
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenSiteDashboard(site.id, "/studio/off-page")
                        }
                        className={STUDIO_TOKENS.ghostBtn}
                      >
                        <Link2 size={11} /> Off-Page
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Unsynced Cloud Website Builder Projects */}
        {unsyncedCloudSites.length > 0 && (
          <div className={`mt-4 p-4 ${STUDIO_TOKENS.card}`}>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Sites Created in Your AI Website Builder ({unsyncedCloudSites.length})
            </p>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {unsyncedCloudSites.map((cs) => (
                <div
                  key={cs.projectId}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-[#14171D]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {cs.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {cs.templateName} · {cs.publishedPostCount} posts
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleImportBuilderSite(cs)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    Connect to SEO Hub
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: IN-DASHBOARD AI WEBSITE BUILDER CARD */}
      <section
        className={`border-t pt-6 ${STUDIO_TOKENS.hairline}`}
        aria-labelledby="website-builder-studio-heading"
      >
        <div className="mb-4">
          <h2
            id="website-builder-studio-heading"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            AI Website Builder
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create and manage tool websites, SEO blogs, portfolios, and visual drag-and-drop sites directly inside your dashboard.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div
            data-testid="hub-website-builder-card"
            className={`group flex flex-col justify-between p-5 transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-white">
                    <Globe size={18} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                      AI Website &amp; Blog Builder Studio
                    </h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      16+ Templates &amp; Visual Drag-and-Drop Builder
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                  In-Dashboard
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Build a new multi-tool directory, single-tool site, SEO blog, 3D portfolio, or custom drag-and-drop website without leaving your workspace.
              </p>
            </div>

            <div className="mt-5 pt-1">
              <Link
                href="/studio/website-builder"
                data-testid="hub-open-website-builder-btn"
                className={`${STUDIO_TOKENS.primaryBtn} w-full justify-between py-2.5`}
              >
                <span className="flex items-center gap-2">
                  <Globe size={14} />
                  <span>Open AI Website Builder</span>
                </span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </StudioPageCanvas>
  );
}
