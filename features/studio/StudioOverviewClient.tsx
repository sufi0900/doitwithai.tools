"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  FilePenLine,
  FileSearch,
  Globe,
  Layers,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import {
  DEFAULT_STUDIO_PAGE_SIZE,
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioKpiStrip,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPaginationBar,
  StudioPipelineProgressCard,
  StudioStatusBadge,
  StudioTableShell,
  paginateItems,
  type StudioPipelineStep,
} from "./ui";
import { BrandDnaEditorCard } from "./BrandDnaEditorCard";
import { OverviewTeamFeedStrip } from "./ui/OverviewTeamFeedStrip";
import { SiteLogoAvatar } from "./SiteLogoAvatar";
import {
  studioApiPost,
  type StudioApiClientError,
} from "@/lib/studio/studio-api-client";
import { syncKeywordsToCloud, syncSiteToCloud } from "@/lib/studio/cloud-sync-client";
import {
  computeSiteResyncDiff,
  runDeepBrandDnaForSite,
  type SiteResyncDiffSummary,
} from "@/lib/studio/brand-sync-client";
import {
  loadStudioState,
  subscribeStudioState,
  upsertConnectedSite,
} from "@/lib/studio/store";
import { isBrandProfileSite } from "@/lib/studio/site-scope";
import { isObsoleteOnboardingKeyword, sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import type {
  ConnectedStudioSite,
  SavedKeywordItem,
  SiteAuditSnapshot,
  StudioWorkspaceState,
} from "@/lib/studio/types";

function formatBusinessModelBadge(site: ConnectedStudioSite): string | null {
  const primaryModel = site.brandProfileV2?.identity?.businessModels?.[0]?.type;
  const candidate = primaryModel || site.businessModel || "";
  const normalized = candidate.trim().toLowerCase();
  if (!normalized || normalized === "other" || normalized === "unknown") return null;
  return candidate
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bSaas\b/g, "SaaS")
    .replace(/\bB2b\b/g, "B2B")
    .replace(/\bB2c\b/g, "B2C");
}

export default function StudioOverviewClient() {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [resyncing, setResyncing] = useState(false);
  const [resyncStageText, setResyncStageText] = useState("");
  const [resyncSummary, setResyncSummary] = useState<SiteResyncDiffSummary | null>(null);
  const [syncError, setSyncError] = useState<StudioApiClientError | null>(null);
  const [sitemapFilter, setSitemapFilter] = useState("");
  const [sitemapPage, setSitemapPage] = useState(1);

  // In-place Brand Profile -> Website upgrade state
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachUrl, setAttachUrl] = useState("");
  const [attaching, setAttaching] = useState(false);
  const [attachError, setAttachError] = useState<StudioApiClientError | null>(null);

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("attachWebsite") === "1") {
      setAttachOpen(true);
    }
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const isProfile = Boolean(activeSite && isBrandProfileSite(activeSite));

  useEffect(() => {
    setSitemapPage(1);
  }, [sitemapFilter, activeSite?.id]);

  const filteredSitemap = useMemo(() => {
    if (!activeSite) return [];
    const q = sitemapFilter.trim().toLowerCase();
    if (!q) return activeSite.sitemapUrls;
    return activeSite.sitemapUrls.filter(
      (u) =>
        u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
    );
  }, [activeSite, sitemapFilter]);

  const paginatedSitemap = useMemo(
    () => paginateItems(filteredSitemap, sitemapPage, DEFAULT_STUDIO_PAGE_SIZE),
    [filteredSitemap, sitemapPage],
  );

  if (!activeSite) {
    return (
      <StudioPageCanvas>
        <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
          <Globe size={26} className="mx-auto text-[#3B5BDB] dark:text-[#5271FF]" />
          <h1 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
            No Workspace Connected Yet
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Connect your website or create a Custom Workspace in the Workspace Hub to start researching keywords and writing content.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <Link href="/studio" className={STUDIO_TOKENS.primaryBtn}>
              <Plus size={14} />
              <span>Open Workspace Hub</span>
            </Link>
            <Link
              href="/studio/onboarding?mode=brand-profile"
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <Layers size={14} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
              <span>Create Custom Workspace</span>
            </Link>
          </div>
        </div>
      </StudioPageCanvas>
    );
  }

  const handleAttachWebsiteToProfile = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setAttachError(null);
    if (!attachUrl.trim()) {
      setAttachError({
        code: "INVALID_INPUT",
        message: "Enter your website URL (for example, https://yourdomain.com).",
        status: 400,
        retryable: false,
      });
      return;
    }

    setAttaching(true);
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
        url: attachUrl.trim(),
        niche: activeSite.niche,
        audience: activeSite.audience,
        primaryGoal: activeSite.primaryGoal,
        existingKeywords: studio.keywords
          .filter((item) => item.siteId === activeSite.id && !isObsoleteOnboardingKeyword(item))
          .map((item) => item.keyword),
        planTier: studio.planTier,
      }, { timeoutMs: 55_000 });

      if ("error" in res) {
        setAttachError(res.error);
        return;
      }

      const payload = res.data;
      if (!payload.snapshot || !payload.normalizedUrl) {
        setAttachError({
          code: "INVALID_RESPONSE",
          message:
            payload.error ||
            "Unable to crawl that URL. Verify the domain and try again.",
          status: res.status,
          retryable: true,
        });
        return;
      }

      // Preserve the exact activeSite.id so all articles, keywords, planner items, and drafts stay linked!
      const upgraded: ConnectedStudioSite = {
        ...activeSite,
        url: payload.normalizedUrl,
        sourceType: "external-url",
        name: activeSite.name || payload.siteName || new URL(payload.normalizedUrl).hostname,
        niche: activeSite.niche || payload.topicSeed || "Unclassified online business",
        audience: activeSite.audience || payload.detectedAudience || "",
        brandColorHex: activeSite.brandColorHex || payload.brandColorHex || "#5271FF",
        logoUrl: activeSite.logoUrl || (payload as { logoUrl?: string }).logoUrl,
        logoDataUrl: activeSite.logoDataUrl || (payload as { logoDataUrl?: string }).logoDataUrl,
        brandIconUrl: activeSite.brandIconUrl || (payload as { brandIconUrl?: string }).brandIconUrl,
        brandIconDataUrl: activeSite.brandIconDataUrl || (payload as { brandIconDataUrl?: string }).brandIconDataUrl,
        coreOfferSummary: activeSite.coreOfferSummary || payload.coreOfferSummary,
        businessModel: payload.businessModel || "Connected Website",
        detectedContentPillars:
          payload.detectedContentPillars || activeSite.detectedContentPillars,
        robotsTxtPreview: payload.robotsTxtPreview,
        hasLlmsTxt: payload.hasLlmsTxt,
        sitemapUrls: payload.sitemapUrls || [],
        auditSnapshot: payload.snapshot,
        updatedAtIso: new Date().toISOString(),
      };

      const { cloudSiteId } = await syncSiteToCloud(upgraded);
      if (!cloudSiteId) {
        setAttachError({
          code: "SAVE_FAILED",
          message: "Could not save the attached website to your workspace. Please try again.",
          status: 502,
          retryable: true,
        });
        return;
      }

      const refreshedKeywords = payload.seedKeywords || [];
      if (refreshedKeywords.length > 0) {
        await syncKeywordsToCloud(cloudSiteId, refreshedKeywords);
      }
      const attachedSite = { ...upgraded, id: cloudSiteId };
      upsertConnectedSite(attachedSite, refreshedKeywords, {
        activate: true,
        refreshBrandDna: true,
      });
      await runDeepBrandDnaForSite(attachedSite, { forceRefresh: false });
      setAttachOpen(false);
      setAttachUrl("");
    } finally {
      setAttaching(false);
    }
  };

  const handleResyncSite = async () => {
    if (isProfile || resyncing) return;
    const beforeSite = activeSite;
    const beforeKwSet = new Set(
      studio.keywords
        .filter((item) => item.siteId === activeSite.id)
        .map((item) => item.keyword.trim().toLowerCase()),
    );
    setSyncError(null);
    setResyncSummary(null);
    setResyncing(true);
    setResyncStageText("1/2 Re-crawling sitemap & SEO health...");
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
        url: activeSite.url,
        existingKeywords: studio.keywords
          .filter((item) => item.siteId === activeSite.id && !isObsoleteOnboardingKeyword(item))
          .map((item) => item.keyword),
        primaryGoal: activeSite.primaryGoal,
        planTier: studio.planTier,
      }, { timeoutMs: 55_000 });

      if ("error" in res) {
        setSyncError(res.error);
        return;
      }

      const payload = res.data;
      if (!payload.snapshot) {
        setSyncError({
          code: "INVALID_RESPONSE",
          message: payload.error || "Unable to refresh website snapshot.",
          status: res.status,
          retryable: true,
        });
        return;
      }

      if (
        payload.topicSeed === "unclassified online business" &&
        !payload.snapshot.wordCount && !payload.snapshot.metaDescription &&
        (payload.sitemapUrls?.length ?? 0) <= 1
      ) {
        setSyncError({
          code: "UPSTREAM_UNAVAILABLE",
          message: "The website did not return enough content to refresh Brand DNA. Try again after the homepage or sitemap is reachable.",
          status: res.status,
          retryable: true,
        });
        return;
      }

      const updated: ConnectedStudioSite = {
        ...activeSite,
        name: payload.siteName || activeSite.name,
        niche: payload.topicSeed || sanitizeSiteNiche(activeSite.niche) || "Unclassified online business",
        audience: payload.detectedAudience || activeSite.audience,
        brandColorHex: payload.brandColorHex || activeSite.brandColorHex,
        logoUrl: payload.logoUrl || activeSite.logoUrl,
        logoDataUrl: payload.logoDataUrl || activeSite.logoDataUrl,
        brandIconUrl: payload.brandIconUrl || activeSite.brandIconUrl,
        brandIconDataUrl: payload.brandIconDataUrl || activeSite.brandIconDataUrl,
        coreOfferSummary: payload.coreOfferSummary || activeSite.coreOfferSummary,
        businessModel: payload.businessModel || activeSite.businessModel,
        detectedContentPillars:
          payload.detectedContentPillars || activeSite.detectedContentPillars,
        robotsTxtPreview: payload.robotsTxtPreview || activeSite.robotsTxtPreview,
        hasLlmsTxt: payload.hasLlmsTxt ?? activeSite.hasLlmsTxt,
        sitemapUrls: payload.sitemapUrls || activeSite.sitemapUrls,
        auditSnapshot: payload.snapshot,
        updatedAtIso: new Date().toISOString(),
      };
      const refreshedKeywords = payload.seedKeywords || [];
      const newKeywordsAdded = refreshedKeywords.filter(
        (k) => !beforeKwSet.has(k.keyword.trim().toLowerCase()),
      ).length;

      upsertConnectedSite(updated, refreshedKeywords, { activate: false, refreshBrandDna: true });

      // Stage 2: Always run fresh Deep Brand Intelligence (forceRefresh: true) so colors, offers,
      // audiences, pillars, and voice reflect any live redesign or site updates in the exact same click.
      setResyncStageText("2/2 Analyzing Brand DNA, colors, offers & audiences...");
      const deepResult = await runDeepBrandDnaForSite(updated, { forceRefresh: true });
      const finalSite = deepResult.site;
      if (!deepResult.ok && deepResult.error) {
        setSyncError({
          code: "UPSTREAM_UNAVAILABLE",
          message: `Sitemap & SEO health refreshed, but Deep Brand DNA scan reported: ${deepResult.error}`,
          status: 502,
          retryable: true,
        });
      }

      void syncSiteToCloud(finalSite)
        .then(({ cloudSiteId }) =>
          cloudSiteId && refreshedKeywords.length > 0
            ? syncKeywordsToCloud(cloudSiteId, refreshedKeywords)
            : undefined,
        )
        .catch(() => {});

      setResyncSummary(computeSiteResyncDiff(beforeSite, finalSite, newKeywordsAdded));
    } finally {
      setResyncing(false);
      setResyncStageText("");
    }
  };

  const snap = activeSite.auditSnapshot;
  const siteKeywordsCount = studio.keywords.filter(
    (k) => k.siteId === activeSite.id,
  ).length;
  const resolvedBrandHex =
    activeSite.brandProfileV2?.visualIdentity?.palette?.primary?.hex ||
    activeSite.brandColorHex ||
    "#5271FF";
  const resolvedModelBadge = formatBusinessModelBadge(activeSite);

  const diagnosticCounts = useMemo(() => {
    if (!snap?.checks?.length) return { pass: 0, warn: 0, fail: 0, total: 0 };
    let pass = 0;
    let warn = 0;
    let fail = 0;
    for (const c of snap.checks) {
      if (c.status === "pass") pass += 1;
      else if (c.status === "warn") warn += 1;
      else fail += 1;
    }
    return { pass, warn, fail, total: snap.checks.length };
  }, [snap]);

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title={activeSite.name}
        subtitle={activeSite.coreOfferSummary || activeSite.niche}
        icon={
          <SiteLogoAvatar
            name={activeSite.name}
            logoUrl={activeSite.logoUrl}
            logoDataUrl={activeSite.logoDataUrl}
            brandIconUrl={activeSite.brandIconUrl}
            brandIconDataUrl={activeSite.brandIconDataUrl}
            brandColorHex={resolvedBrandHex}
            size="md"
            className="h-full w-full"
          />
        }
        meta={
          isProfile ? (
            <>
              <StudioStatusBadge label="Custom Workspace" tone="warning" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                No website attached · On-Page, Technical &amp; Off-Page SEO unlock when you connect a domain
              </span>
            </>
          ) : (
            <>
              {resolvedModelBadge && (
                <StudioStatusBadge label={resolvedModelBadge} tone="info" />
              )}
              <a
                href={activeSite.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#7E96FF]"
              >
                {activeSite.url}
                <ExternalLink size={12} />
              </a>
            </>
          )
        }
        actions={
          <>
            {isProfile ? (
              <button
                type="button"
                onClick={() => setAttachOpen((prev) => !prev)}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Globe size={14} />
                <span>{attachOpen ? "Hide Website Form" : "Connect Website"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResyncSite}
                disabled={resyncing}
                className={`${STUDIO_TOKENS.secondaryBtn} disabled:opacity-60`}
              >
                {resyncing ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <RefreshCw size={14} />
                )}
                <span>{resyncing ? resyncStageText || "Analyzing Site..." : "Re-Sync & Analyze Site"}</span>
              </button>
            )}
            <Link href="/studio/writer" className={STUDIO_TOKENS.primaryBtn}>
              <FilePenLine size={14} />
              <span>Open Content Writer</span>
            </Link>
          </>
        }
      />

      {/* Live Re-Sync & Brand DNA Analysis Progress Card */}
      {resyncing && (
        <StudioPipelineProgressCard
          testId="site-resync-pipeline-progress"
          title={`Re-syncing ${activeSite.name}`}
          subtitle={resyncStageText || "Refreshing sitemap, brand logo, color palette, offers, and Canonical Site Brain"}
          steps={[
            {
              id: "crawl",
              label: "Fetching homepage & brand logo",
              detail: "Checking JSON-LD, header logo, favicon, and live metadata",
            },
            {
              id: "sitemap",
              label: "Crawling XML sitemap & pages",
              detail: "Updating indexed URLs and checking SEO health signals",
            },
            {
              id: "palette",
              label: "Verifying brand color palette",
              detail: "Sampling first-party CSS variables, buttons, and header accents",
            },
            {
              id: "dna",
              label: "Synthesizing Brand DNA & Site Brain",
              detail: "Refreshing offers, ICP audiences, topical pillars, and voice samples",
            },
          ] as StudioPipelineStep[]}
          stepDurationMs={2400}
          skeletonRows={2}
        />
      )}

      {/* In-Place Upgrade Panel: Brand Profile -> Connected Website */}
      {isProfile && attachOpen && (
        <form
          onSubmit={handleAttachWebsiteToProfile}
          className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-5 dark:border-amber-400/25 dark:bg-amber-950/20"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Connect a Website to {activeSite.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Upgrades this workspace in place — all your saved articles, keywords, planner items, and drafts stay linked while unlocking XML sitemap sync and On-Page, Technical &amp; Off-Page SEO.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <ToolUrlInput
                value={attachUrl}
                onChange={(e) => setAttachUrl(e.target.value)}
                urlKind="domain"
                placeholder="https://yourdomain.com"
                className={STUDIO_TOKENS.input}
              />
            </div>
            <button
              type="submit"
              disabled={attaching}
              className={`${STUDIO_TOKENS.primaryBtn} shrink-0 disabled:opacity-60`}
            >
              {attaching ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Crawling &amp; Upgrading...</span>
                </>
              ) : (
                <>
                  <span>Attach &amp; Unlock SEO</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>

          {attachError && (
            <StudioErrorAlert
              title="Could not attach website"
              message={attachError.message}
              code={attachError.code}
              retryable={attachError.retryable}
              retryAfterSec={attachError.retryAfterSec}
              onRetry={() => void handleAttachWebsiteToProfile()}
              onDismiss={() => setAttachError(null)}
              className="mt-3"
            />
          )}
        </form>
      )}

      {syncError && (
        <StudioErrorAlert
          title="Website resync failed"
          message={syncError.message}
          code={syncError.code}
          retryable={syncError.retryable}
          retryAfterSec={syncError.retryAfterSec}
          onRetry={() => void handleResyncSite()}
          onDismiss={() => setSyncError(null)}
        />
      )}

      {resyncSummary && !resyncing && (
        <div
          data-testid="site-resync-diff-banner"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-950 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">{resyncSummary.headline}</p>
                {resyncSummary.hasChanges ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {resyncSummary.changes.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-emerald-500/30 bg-white/80 px-2 py-0.5 text-[11px] font-medium text-emerald-900 dark:border-emerald-400/25 dark:bg-white/[0.06] dark:text-emerald-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-0.5 text-[11px] text-emerald-800/90 dark:text-emerald-200/80">
                    Verified live sitemap, SEO health, brand colors, offers, audiences, and topic pillars — no changes detected since your last sync.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setResyncSummary(null)}
              className="text-[11px] font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Flat 4-Column KPI Strip */}
      <StudioKpiStrip
        items={
          isProfile
            ? [
                {
                  label: "Workspace Mode",
                  value: "Custom Workspace",
                  detail: "Attach a domain anytime to unlock SEO audits",
                  tone: "warning",
                },
                {
                  label: "Social Channels",
                  value: activeSite.socialProfiles?.length || 0,
                  detail: activeSite.socialProfiles?.length
                    ? activeSite.socialProfiles.map((p) => p.platform).slice(0, 3).join(", ")
                    : "Optional brand context channels",
                },
                {
                  label: "Keyword Ideas",
                  value: siteKeywordsCount,
                  detail: "Saved cluster topics for writing",
                },
                {
                  label: "Site SEO Audits",
                  value: "Locked",
                  detail: "On-Page, Technical & Off-Page require a URL",
                },
              ]
            : [
                {
                  label: "SEO Health Pulse",
                  value: snap ? `${snap.overallScore}/100` : "Pending",
                  detail: "Homepage SEO & technical baseline",
                  tone: snap
                    ? snap.overallScore >= 80
                      ? "success"
                      : snap.overallScore >= 60
                        ? "neutral"
                        : "warning"
                    : "neutral",
                },
                {
                  label: "XML Sitemap",
                  value: `${activeSite.sitemapUrls.length} URLs`,
                  detail: "Synced for internal links & audits",
                },
                {
                  label: "Keyword Ideas",
                  value: siteKeywordsCount,
                  detail: "Saved cluster topics for writing",
                },
                {
                  label: "Schema Types",
                  value: snap?.schemaTypes?.length || 0,
                  detail: snap?.schemaTypes?.length
                    ? snap.schemaTypes.join(", ")
                    : "No @graph schema detected yet",
                },
              ]
        }
      />

      {/* Private Per-Website AI Team Feed Preview Strip */}
      {!isProfile && (
        <OverviewTeamFeedStrip siteId={activeSite.id} siteName={activeSite.name} />
      )}

      {/* Growth & Authority Tracker Quick Bridge */}
      <section
        aria-label="Growth and Authority Tracker quick access"
        className={`flex flex-wrap items-center justify-between gap-3 p-4 ${STUDIO_TOKENS.card}`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/30 dark:text-[#7E96FF]">
            <TrendingUp size={16} />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Growth &amp; Authority Tracker (Google Search Console + 14 Social Platforms)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Monitor live GSC clicks &amp; striking-distance queries alongside verified social growth and your SHA-256 public proof ledger.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/studio/growth?tab=gsc" className={STUDIO_TOKENS.secondaryBtn}>
            <span>Search Console</span>
          </Link>
          <Link href="/studio/growth?tab=platforms" className={STUDIO_TOKENS.secondaryBtn}>
            <span>Social Platforms</span>
          </Link>
          <Link href="/studio/growth" className={STUDIO_TOKENS.primaryBtn}>
            <span>Open Growth Tracker</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </section>

      {/* Social Channels Strip for Brand Profiles */}
      {isProfile && activeSite.socialProfiles && activeSite.socialProfiles.length > 0 && (
        <div className={`p-4 ${STUDIO_TOKENS.card}`}>
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Connected Social &amp; Distribution Channels
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Used as Brand DNA context for Content Writer, Social Studio, and Email Newsletter generation.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {activeSite.socialProfiles.map((sp, idx) => (
              <div
                key={`${sp.platform}-${sp.handleOrUrl}-${idx}`}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.04]"
              >
                <span className="font-semibold text-slate-900 dark:text-white">{sp.platform}:</span>{" "}
                <span className="text-slate-600 dark:text-slate-300">{sp.handleOrUrl}</span>
                {sp.bio && (
                  <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    — {sp.bio}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <BrandDnaEditorCard
        site={activeSite}
        resyncing={resyncing}
        resyncStageText={resyncStageText}
        onRequestResync={() => void handleResyncSite()}
        onSaved={(updatedSite) => {
          void syncSiteToCloud(updatedSite).catch(() => {});
        }}
      />

      {/* Homepage Baseline Diagnostics — Website workspaces only */}
      {!isProfile && snap && (
        <section aria-labelledby="baseline-diagnostics-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="baseline-diagnostics-heading"
                  className="text-sm font-semibold tracking-[-0.01em] text-slate-900 dark:text-white"
                >
                  Homepage Baseline Diagnostics
                </h2>
                {diagnosticCounts.total > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/90 bg-white px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        diagnosticCounts.fail > 0
                          ? "bg-rose-500"
                          : diagnosticCounts.warn > 0
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                    />
                    {diagnosticCounts.pass}/{diagnosticCounts.total} passing
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Checks from your latest crawl. Open any item directly in its SEO workbench.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/studio/on-page" className={STUDIO_TOKENS.secondaryBtn}>
                <FileSearch size={13} /> On-Page Audit
              </Link>
              <Link href="/studio/technical" className={STUDIO_TOKENS.secondaryBtn}>
                <ShieldCheck size={13} /> Technical SEO
              </Link>
            </div>
          </div>

          <div
            className={`overflow-hidden divide-y divide-slate-200/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:divide-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${STUDIO_TOKENS.card}`}
          >
            {snap.checks.map((check) => {
              const statusDot =
                check.status === "pass"
                  ? "bg-emerald-500"
                  : check.status === "warn"
                    ? "bg-amber-500"
                    : "bg-rose-500";
              const statusLabel =
                check.status === "pass"
                  ? "Pass"
                  : check.status === "warn"
                    ? "Review"
                    : "Issue";
              const statusBadgeClass =
                check.status === "pass"
                  ? "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300"
                  : check.status === "warn"
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
              const targetHref = check.fixToolHref.startsWith("/studio/")
                ? check.fixToolHref
                : check.category === "schema" || check.category === "technical"
                  ? "/studio/technical"
                  : "/studio/on-page";

              return (
                <div
                  key={check.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusBadgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} aria-hidden="true" />
                        {statusLabel}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {check.label}
                      </span>
                      <span className="tabular-nums rounded-md border border-slate-200/90 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                        {check.value}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {check.recommendation}
                    </p>
                  </div>
                  <Link
                    href={targetHref}
                    className={`${STUDIO_TOKENS.ghostBtn} shrink-0 self-start text-[#3B5BDB] hover:text-[#364FC7] dark:text-[#8CA3FF] dark:hover:text-white sm:self-center`}
                  >
                    <span>{check.fixToolLabel}</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Discovered XML Sitemap Inventory — Website workspaces only */}
      {isProfile ? (
        <div className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${STUDIO_TOKENS.card}`}>
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <Lock size={16} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Website SEO &amp; XML Sitemap Sync
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                When you launch a website for <strong>{activeSite.name}</strong>, attach your domain here to unlock internal link sync, On-Page SEO, Technical SEO, and Off-Page SEO without losing any articles or keywords.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAttachOpen(true)}
            className={`${STUDIO_TOKENS.secondaryBtn} shrink-0`}
          >
            <Globe size={13} />
            <span>Connect Website</span>
          </button>
        </div>
      ) : (
        <section aria-labelledby="sitemap-inventory-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="sitemap-inventory-heading"
                  className="text-sm font-semibold tracking-[-0.01em] text-slate-900 dark:text-white"
                >
                  Synced Sitemap Pages
                </h2>
                <span className="tabular-nums rounded-md border border-slate-200/90 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  {activeSite.sitemapUrls.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Used by Content Writer for verified internal linking and On-Page SEO for 1-click audits.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={sitemapFilter}
                onChange={(e) => setSitemapFilter(e.target.value)}
                placeholder="Filter sitemap URLs..."
                className={`${STUDIO_TOKENS.input} pl-8`}
              />
            </div>
          </div>

          {filteredSitemap.length === 0 ? (
            <div className={`p-6 text-xs text-slate-500 dark:text-slate-400 ${STUDIO_TOKENS.card}`}>
              No matching sitemap URLs found.
            </div>
          ) : (
            <div className="space-y-3">
              <StudioTableShell>
                <div className="max-h-80 overflow-y-auto">
                  <table className="w-full min-w-[600px] divide-y divide-slate-100 text-left text-xs dark:divide-white/[0.06]">
                    <thead className="sticky top-0 z-10 bg-slate-50/95 text-[11px] font-medium uppercase tracking-wider text-slate-500 backdrop-blur-xs dark:bg-[#181C24]/95 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Page Title &amp; URL</th>
                        <th className="px-4 py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {paginatedSitemap.items.map((entry) => (
                        <tr
                          key={entry.url}
                          className="transition hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                        >
                          <td className="max-w-xl px-4 py-2.5">
                            <p className="truncate font-medium capitalize text-slate-800 dark:text-slate-200">
                              {entry.title}
                            </p>
                            <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {entry.url}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/studio/on-page?url=${encodeURIComponent(entry.url)}`,
                                )
                              }
                              className={STUDIO_TOKENS.secondaryBtn}
                            >
                              Audit Page
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </StudioTableShell>
              <StudioPaginationBar
                page={paginatedSitemap.page}
                totalItems={paginatedSitemap.totalItems}
                pageSize={DEFAULT_STUDIO_PAGE_SIZE}
                itemLabel="sitemap URLs"
                onPageChange={setSitemapPage}
              />
            </div>
          )}
        </section>
      )}
    </StudioPageCanvas>
  );
}
