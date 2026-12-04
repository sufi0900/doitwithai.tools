"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FilePenLine,
  FileSearch,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  DEFAULT_STUDIO_PAGE_SIZE,
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioKpiStrip,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPaginationBar,
  StudioStatusBadge,
  StudioTableShell,
  paginateItems,
} from "./ui";
import { BrandDnaEditorCard } from "./BrandDnaEditorCard";
import {
  studioApiPost,
  type StudioApiClientError,
} from "@/lib/studio/studio-api-client";
import { syncKeywordsToCloud, syncSiteToCloud } from "@/lib/studio/cloud-sync-client";
import {
  loadStudioState,
  subscribeStudioState,
  upsertConnectedSite,
} from "@/lib/studio/store";
import { isObsoleteOnboardingKeyword, sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import type {
  ConnectedStudioSite,
  SavedKeywordItem,
  SiteAuditSnapshot,
  StudioWorkspaceState,
} from "@/lib/studio/types";

export default function StudioOverviewClient() {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [resyncing, setResyncing] = useState(false);
  const [syncError, setSyncError] = useState<StudioApiClientError | null>(null);
  const [sitemapFilter, setSitemapFilter] = useState("");
  const [sitemapPage, setSitemapPage] = useState(1);

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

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
          <Globe size={26} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
          <h1 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
            No Website Connected Yet
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Connect your website in the Workspace Hub to inspect Brand DNA, XML
            sitemap URLs, and live SEO health.
          </p>
          <Link href="/studio" className={`mt-5 ${STUDIO_TOKENS.primaryBtn}`}>
            <Plus size={14} />
            <span>Connect Website in Hub</span>
          </Link>
        </div>
      </StudioPageCanvas>
    );
  }

  const handleResyncSite = async () => {
    setSyncError(null);
    setResyncing(true);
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
      upsertConnectedSite(updated, refreshedKeywords, { activate: false, refreshBrandDna: true });
      void syncSiteToCloud(updated)
        .then(({ cloudSiteId }) => cloudSiteId ? syncKeywordsToCloud(cloudSiteId, refreshedKeywords) : undefined)
        .catch(() => {});
    } finally {
      setResyncing(false);
    }
  };

  const snap = activeSite.auditSnapshot;
  const siteKeywordsCount = studio.keywords.filter(
    (k) => k.siteId === activeSite.id,
  ).length;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title={activeSite.name}
        subtitle={activeSite.coreOfferSummary || activeSite.niche}
        icon={
          <span
            className="flex h-full w-full items-center justify-center rounded-md text-xs font-semibold text-white"
            style={{ backgroundColor: activeSite.brandColorHex || "#4F6BFF" }}
          >
            {activeSite.name.slice(0, 2).toUpperCase()}
          </span>
        }
        meta={
          <>
            {activeSite.businessModel && (
              <StudioStatusBadge label={activeSite.businessModel} tone="info" />
            )}
            <a
              href={activeSite.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#4F6BFF]"
            >
              {activeSite.url}
              <ExternalLink size={12} />
            </a>
          </>
        }
        actions={
          <>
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
              <span>{resyncing ? "Re-crawling..." : "Re-Sync Site & Ideas"}</span>
            </button>
            <Link href="/studio/writer" className={STUDIO_TOKENS.primaryBtn}>
              <FilePenLine size={14} />
              <span>Open Content Writer</span>
            </Link>
          </>
        }
      />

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

      {/* Flat 4-Column KPI Strip */}
      <StudioKpiStrip
        items={[
          {
            label: "SEO Health Pulse",
            value: snap ? `${snap.overallScore}/100` : "Pending",
            detail: "Homepage metadata & technical baseline",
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
        ]}
      />

      <BrandDnaEditorCard
        site={activeSite}
        onSaved={(updatedSite) => {
          void syncSiteToCloud(updatedSite).catch(() => {});
        }}
      />

      {/* Quiet Brand Palette & Topical Pillars Strip */}
      {((activeSite.detectedContentPillars &&
        activeSite.detectedContentPillars.length > 0) ||
        (snap?.brandColors && snap.brandColors.length > 0)) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 text-xs dark:border-white/[0.08]">
          {activeSite.detectedContentPillars &&
            activeSite.detectedContentPillars.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-medium text-slate-500 dark:text-slate-400">
                  Topical Pillars:
                </span>
                {activeSite.detectedContentPillars.map((pillar) => (
                  <span
                    key={pillar}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300"
                  >
                    {pillar}
                  </span>
                ))}
              </div>
            )}

          {snap?.brandColors && snap.brandColors.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Brand Palette:
              </span>
              {snap.brandColors.map((hex) => (
                <span
                  key={hex}
                  title={hex}
                  className="h-4 w-4 rounded border border-slate-300/60 dark:border-white/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Homepage Baseline Diagnostics — Clean divide-y List */}
      {snap && (
        <section aria-labelledby="baseline-diagnostics-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="baseline-diagnostics-heading"
                className="text-sm font-semibold text-slate-900 dark:text-white"
              >
                Homepage Baseline Diagnostics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Checks from your latest crawl. Open any item in its SEO workbench.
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
            className={`divide-y divide-slate-100 dark:divide-white/[0.06] ${STUDIO_TOKENS.card}`}
          >
            {snap.checks.map((check) => {
              const Icon =
                check.status === "pass"
                  ? CheckCircle2
                  : check.status === "warn"
                    ? AlertTriangle
                    : XCircle;
              const iconColor =
                check.status === "pass"
                  ? "text-emerald-500"
                  : check.status === "warn"
                    ? "text-amber-500"
                    : "text-rose-500";
              const targetHref = check.fixToolHref.startsWith("/studio/")
                ? check.fixToolHref
                : check.category === "schema" || check.category === "technical"
                  ? "/studio/technical"
                  : "/studio/on-page";

              return (
                <div
                  key={check.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon size={15} className={`shrink-0 ${iconColor}`} />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {check.label}
                      </span>
                      <span className="tabular-nums rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                        {check.value}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {check.recommendation}
                    </p>
                  </div>
                  <Link
                    href={targetHref}
                    className={`${STUDIO_TOKENS.ghostBtn} shrink-0 self-start sm:self-center`}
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

      {/* Discovered XML Sitemap Inventory — Compact StudioTableShell */}
      <section aria-labelledby="sitemap-inventory-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="sitemap-inventory-heading"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Synced Sitemap Pages{" "}
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                ({activeSite.sitemapUrls.length})
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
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
    </StudioPageCanvas>
  );
}
