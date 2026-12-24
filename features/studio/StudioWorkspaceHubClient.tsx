"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { useStudioSiteNavigation } from "./site-navigation";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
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
  Mail,
  PlugZap,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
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
import { runDeepBrandDnaForSite } from "@/lib/studio/brand-sync-client";
import { isBrandProfileSite } from "@/lib/studio/site-scope";
import { SiteLogoAvatar } from "./SiteLogoAvatar";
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
    label: "Extracting Brand DNA, logo & palette",
    detail: "Detecting brand logo, verified colors, services, target audience, and pillars",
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
  const liveQuota = useStudioQuota();
  const switchWebsite = useStudioSiteNavigation();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [showQuickConnect, setShowQuickConnect] = useState(false);

  // Quick-Connect Website form state
  const [siteUrl, setSiteUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [audience, setAudience] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectStage, setConnectStage] = useState("");
  const [connectError, setConnectError] = useState<StudioApiClientError | null>(
    null,
  );

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const handleOpenSiteDashboard = (
    siteId: string,
    destination = "/studio/keywords",
  ) => {
    switchWebsite(siteId, destination);
  };

  const handleQuickConnectSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setConnectError(null);
    const liveMaxSiteSlots = liveQuota.policy.limits.maxSites;
    const atSiteSlotLimit =
      !liveQuota.loading &&
      liveQuota.enforcementEnabled &&
      !liveQuota.isUnlimited &&
      liveMaxSiteSlots > 0 &&
      studio.sites.length >= liveMaxSiteSlots;
    if (atSiteSlotLimit) {
      setConnectError({
        code: "SITE_LIMIT_REACHED",
        message: `Your ${liveQuota.policy.label} plan includes ${liveMaxSiteSlots} website/profile slot(s) (${studio.sites.length}/${liveMaxSiteSlots} used). Upgrade your plan in Usage & Billing to connect more websites.`,
        status: 403,
        retryable: false,
      });
      return;
    }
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
    setConnectStage("1/2 Crawling sitemap & SEO health...");
    try {
      const res = await studioApiPost<{
        error?: string;
        siteName?: string;
        normalizedUrl?: string;
        brandColorHex?: string;
        logoUrl?: string;
        logoDataUrl?: string;
        brandIconUrl?: string;
        brandIconDataUrl?: string;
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
          "",
        primaryGoal:
          "Grow organic traffic with high-intent blog content and clean technical/on-page SEO",
        brandColorHex: payload.brandColorHex || "#5271FF",
        ...(payload.logoUrl ? { logoUrl: payload.logoUrl } : {}),
        ...(payload.logoDataUrl ? { logoDataUrl: payload.logoDataUrl } : {}),
        ...(payload.brandIconUrl ? { brandIconUrl: payload.brandIconUrl } : {}),
        ...(payload.brandIconDataUrl ? { brandIconDataUrl: payload.brandIconDataUrl } : {}),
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

      const syncRes = await syncSiteToCloud(newSite);
      if (!syncRes.cloudSiteId) {
        setConnectError({
          code: syncRes.errorCode || "SAVE_FAILED",
          message:
            syncRes.errorMessage ||
            "Could not save this website to your account. Please try again.",
          status: syncRes.status || 502,
          retryable: syncRes.errorCode !== "SITE_LIMIT_REACHED",
        });
        return;
      }
      const connectedSite = { ...newSite, id: syncRes.cloudSiteId };
      await syncKeywordsToCloud(syncRes.cloudSiteId, payload.seedKeywords || []);
      upsertConnectedSite(connectedSite, payload.seedKeywords || []);
      setConnectStage("2/2 Deep Brand DNA: colors, offers, audiences & voice...");
      await runDeepBrandDnaForSite(connectedSite, { forceRefresh: false });
      router.push("/studio/keywords");
    } finally {
      setConnecting(false);
      setConnectStage("");
    }
  };

  const liveMaxSiteSlots = liveQuota.policy.limits.maxSites;
  const isSiteSlotFull =
    !liveQuota.loading &&
    liveQuota.enforcementEnabled &&
    !liveQuota.isUnlimited &&
    liveMaxSiteSlots > 0 &&
    studio.sites.length >= liveMaxSiteSlots;

  const showConnectPanel = !isSiteSlotFull && (studio.sites.length === 0 || showQuickConnect);

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Your Workspaces & Studios"
        subtitle="Select a connected website or Custom Workspace to open its dedicated Content Writer & SEO dashboard."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {isSiteSlotFull ? (
              <Link
                href="/studio/usage"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
              >
                <Sparkles size={14} className="text-amber-400" />
                <span>
                  Site Limit Reached ({studio.sites.length}/{liveMaxSiteSlots}) · Upgrade Plan
                </span>
              </Link>
            ) : (
              <>
                <Link
                  href="/studio/onboarding?mode=brand-profile"
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <Sparkles size={14} className="text-amber-500" />
                  <span>Create Custom Workspace</span>
                </Link>
                {studio.sites.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowQuickConnect((prev) => !prev)}
                    className={STUDIO_TOKENS.primaryBtn}
                  >
                    <Plus size={14} />
                    <span>{showQuickConnect ? "Hide Connect Form" : "Connect Website"}</span>
                  </button>
                )}
              </>
            )}
          </div>
        }
      />

      {/* UNIFIED ACCOUNT HUB TABS */}
      <nav
        aria-label="Account dashboard sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/80 pb-3 dark:border-white/[0.08]"
      >
        <Link
          href="/studio"
          aria-current="page"
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm dark:bg-[#4F6BFF]"
        >
          <Globe size={14} />
          <span>Workspaces</span>
          <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
            {studio.sites.length}
          </span>
        </Link>
        <Link
          href="/studio/usage"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB]/50 hover:text-[#3B5BDB] dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-[#4F6BFF]/50 dark:hover:text-[#9CB0FF]"
        >
          <ShieldCheck size={14} />
          <span>Plan, Usage &amp; Billing</span>
          {!liveQuota.loading && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {liveQuota.policy.label}
            </span>
          )}
        </Link>
      </nav>

      {/* ACCOUNT PLAN & SHARED MONTHLY USAGE BAR */}
      {liveQuota.loading && !liveQuota.snapshot ? (
        <div className={`h-24 animate-pulse p-4 ${STUDIO_TOKENS.card}`} />
      ) : (
        <section
          aria-label="Account plan and shared monthly usage"
          className={`p-4 sm:p-5 ${STUDIO_TOKENS.card}`}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4F6BFF]/30 bg-[#4F6BFF]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:border-[#6C83FF]/40 dark:bg-[#4F6BFF]/15 dark:text-[#9CB0FF]">
                  <ShieldCheck size={12} />
                  <span>{liveQuota.policy.label} Plan</span>
                </span>
                {liveQuota.snapshot?.periodEnd && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Resets in{" "}
                    {Math.max(
                      0,
                      Math.ceil(
                        (new Date(liveQuota.snapshot.periodEnd).getTime() - Date.now()) /
                          (1000 * 60 * 60 * 24),
                      ),
                    )}
                    d
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly action quotas are shared across all connected websites and custom Brand Profiles in your account.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                {
                  label: "Articles",
                  used: liveQuota.usedFor("article"),
                  limit: liveQuota.limitFor("article"),
                },
                {
                  label: "Visuals",
                  used: liveQuota.usedFor("visual"),
                  limit: liveQuota.limitFor("visual"),
                },
                {
                  label: "Social",
                  used: liveQuota.usedFor("social_post"),
                  limit: liveQuota.limitFor("social_post"),
                },
                {
                  label: "Sites",
                  used: studio.sites.length,
                  limit: liveQuota.isUnlimited ? -1 : liveQuota.policy.limits.maxSites,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <span className="text-slate-500 dark:text-slate-400">{stat.label}: </span>
                  <strong className="tabular-nums font-semibold text-slate-900 dark:text-white">
                    {stat.used}/{stat.limit < 0 ? "∞" : stat.limit}
                  </strong>
                </div>
              ))}
              <Link href="/studio/usage" className={STUDIO_TOKENS.secondaryBtn}>
                {liveQuota.planTier === "agency" || liveQuota.isUnlimited
                  ? "Manage Subscription & Billing"
                  : "Usage & Billing"}
              </Link>
              {!liveQuota.isUnlimited && liveQuota.planTier !== "agency" && (
                <Link href="/pricing" className={STUDIO_TOKENS.primaryBtn}>
                  Upgrade Plan
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: CONNECTED WORKSPACES */}
      <section aria-labelledby="connected-websites-heading">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2
              id="connected-websites-heading"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Connected Websites &amp; Custom Workspaces
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click a workspace to enter its Content Writer, Keyword, Planner, Social, Email, SEO, and Integrations tools.
            </p>
          </div>
          <span className="tabular-nums rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
            {studio.sites.length} {studio.sites.length === 1 ? "workspace" : "workspaces"}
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
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/studio/onboarding?mode=brand-profile"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
                  >
                    <Sparkles size={12} />
                    <span>No website yet? Create Custom Workspace</span>
                  </Link>
                  <Link
                    href="/studio/onboarding"
                    className="text-xs font-medium text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                  >
                    Advanced setup options
                  </Link>
                </div>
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
                      <span>{connectStage || "Analyzing Website…"}</span>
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

        {/* Connected Workspace Cards Grid */}
        {studio.sites.length > 0 && (
          <>
            {!liveQuota.loading &&
              liveQuota.enforcementEnabled &&
              !liveQuota.isUnlimited &&
              liveMaxSiteSlots > 0 &&
              studio.sites.length > liveMaxSiteSlots && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100">
                  <p className="leading-relaxed">
                    <strong>Over Plan Site Limit ({studio.sites.length}/{liveMaxSiteSlots}):</strong>{" "}
                    All previously connected workspaces remain visible so you can read, export, or remove old sites anytime. Connecting additional websites is paused until you upgrade or fit within {liveMaxSiteSlots} slot{liveMaxSiteSlots === 1 ? "" : "s"}.
                  </p>
                  <Link
                    href="/pricing"
                    className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
                  >
                    Upgrade Plan
                  </Link>
                </div>
              )}
          <div className="grid gap-4 md:grid-cols-2">
            {studio.sites.map((site, siteIndex) => {
              const isOverLimitArchive =
                !liveQuota.loading &&
                liveQuota.enforcementEnabled &&
                !liveQuota.isUnlimited &&
                liveMaxSiteSlots > 0 &&
                siteIndex >= liveMaxSiteSlots;
              const isProfile = isBrandProfileSite(site);
              const siteKeywords = studio.keywords.filter(
                (k) => k.siteId === site.id,
              );
              const cleanHost = isProfile
                ? site.niche || "Custom Workspace · No website attached"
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
                        <SiteLogoAvatar
                          name={site.name}
                          logoUrl={site.logoUrl}
                          logoDataUrl={site.logoDataUrl}
                          brandIconUrl={site.brandIconUrl}
                          brandIconDataUrl={site.brandIconDataUrl}
                          brandColorHex={site.brandColorHex}
                          size="md"
                        />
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
                        {isOverLimitArchive && (
                          <span className="rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
                            Archive
                          </span>
                        )}
                        {isProfile ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
                            <Sparkles size={10} aria-hidden="true" />
                            Custom Workspace
                          </span>
                        ) : (
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                            Connected Domain
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            const query = site.id
                              ? `id=${encodeURIComponent(site.id)}`
                              : `url=${encodeURIComponent(site.url)}`;
                            const response = await authorizedWebsiteFetch(
                              `/api/studio/cloud/sites?${query}`,
                              { method: "DELETE" },
                            ).catch(() => null);
                            if (response?.ok) removeConnectedSite(site.id);
                            else
                              setConnectError({
                                code: "DISCONNECT_FAILED",
                                message:
                                  "Could not remove this workspace. Please try again.",
                                status: response?.status ?? 0,
                                retryable: true,
                              });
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
                      {isProfile ? (
                        <>
                          <div>
                            <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                              {site.socialProfiles?.length || 0}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Social Channels
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                              Custom Mode
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              No Domain Yet
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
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
                        </>
                      )}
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
                        {isProfile
                          ? "Open Content Writer & Custom Studio"
                          : "Open Content Writer & SEO Dashboard"}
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
                      {isProfile ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSiteDashboard(site.id, "/studio/social")
                            }
                            className={STUDIO_TOKENS.ghostBtn}
                          >
                            <Share2 size={11} /> Social
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSiteDashboard(site.id, "/studio/email")
                            }
                            className={STUDIO_TOKENS.ghostBtn}
                          >
                            <Mail size={11} /> Email
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSiteDashboard(
                                site.id,
                                "/studio/overview?attachWebsite=1",
                              )
                            }
                            className={`${STUDIO_TOKENS.ghostBtn} text-amber-700 dark:text-amber-300`}
                          >
                            <Globe size={11} /> Connect Website
                          </button>
                        </>
                      ) : (
                        <>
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
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSiteDashboard(site.id, "/studio/integrations")
                            }
                            className={STUDIO_TOKENS.ghostBtn}
                          >
                            <PlugZap size={11} /> Integrations
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </>
        )}
      </section>
    </StudioPageCanvas>
  );
}
