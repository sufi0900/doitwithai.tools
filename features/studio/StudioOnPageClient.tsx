"use client";

import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
  StudioWebsiteRequiredGate,
} from "./ui";
import { StudioOnPageV3Workspace } from "./StudioOnPageV3Workspace";
import { StudioGscPerformanceCard } from "./ui/StudioGscPerformanceCard";
import { hasConnectedWebsite } from "@/lib/studio/site-scope";
import {
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";

const ONPAGE_DRAWER_TOOLS = [
  { slug: "on-page-ai-seo-analyzer", label: "36-Factor On-Page Analyzer" },
  { slug: "eeat-content-auditor", label: "E-E-A-T Quality Auditor" },
  { slug: "internal-link-opportunity-finder", label: "Internal Link Finder" },
  { slug: "ai-citation-readiness-checker", label: "GEO Citation Readiness" },
  { slug: "readability-checker", label: "Readability Scorer" },
];

export default function StudioOnPageClient() {
  const liveQuota = useStudioQuota();
  const seoAiFixesLocked = !liveQuota.loading && liveQuota.isModuleLocked("seo_ai_fixes");
  const serpBenchmarkLocked =
    !liveQuota.loading &&
    liveQuota.enforcementEnabled &&
    !canUseLiveWebSerpResearch(liveQuota.planTier);
  const resolvedSeoTier = seoAiFixesLocked ? "free" : liveQuota.planTier === "agency" ? "agency" : "pro_creator";

  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [initialAuditUrl, setInitialAuditUrl] = useState<string>("");
  const [initialTargetKeyword, setInitialTargetKeyword] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlParam = (params.get("url") || "").trim();
      const kwParam = (params.get("keyword") || "").trim();
      if (urlParam) setInitialAuditUrl(urlParam);
      if (kwParam) setInitialTargetKeyword(kwParam);
    }
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const siteHasWebsite = Boolean(activeSite && hasConnectedWebsite(activeSite));

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="On-Page SEO & Existing Page Optimizer"
        subtitle="Full On-Page AI SEO Analyzer + Connected Sitemap Dropdown, Auto-Restore Audit History & Studio Improve Rewrites."
        actions={
          siteHasWebsite ? (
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
          ) : undefined
        }
      />

      <StudioWebsiteRequiredGate
        featureName="On-Page SEO"
        description="On-Page SEO audits live URLs, meta tags, headings, and internal links on your website."
        activeSite={activeSite}
        sites={studio.sites}
        currentSectionPath="/studio/on-page"
      >
        <StudioGscPerformanceCard siteId={activeSite?.id} />
        <StudioOnPageV3Workspace
          userTier={resolvedSeoTier}
          currentPlanTier={liveQuota.planTier}
          serpBenchmarkLocked={serpBenchmarkLocked}
          billingEnforced={seoAiFixesLocked}
          connectedSiteUrl={activeSite?.url || ""}
          siteId={activeSite?.id}
          siteName={activeSite?.name}
          niche={activeSite?.coreOfferSummary || activeSite?.niche}
          audience={activeSite?.audience}
          sitemapUrls={activeSite?.sitemapUrls || []}
          initialAuditUrl={initialAuditUrl}
          initialTargetKeyword={initialTargetKeyword}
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
      </StudioWebsiteRequiredGate>
    </StudioPageCanvas>
  );
}
