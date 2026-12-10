"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
  StudioWebsiteRequiredGate,
} from "./ui";
import { StudioOnPageV3Workspace } from "./StudioOnPageV3Workspace";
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
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);

  useEffect(() => {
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
        <StudioOnPageV3Workspace
          connectedSiteUrl={activeSite?.url || ""}
          siteId={activeSite?.id}
          siteName={activeSite?.name}
          niche={activeSite?.coreOfferSummary || activeSite?.niche}
          audience={activeSite?.audience}
          sitemapUrls={activeSite?.sitemapUrls || []}
          onOpenInWriter={(keyword, subtopics) => {
            const params = new URLSearchParams({
              keyword,
              ...(subtopics.length > 0
                ? { outline: subtopics.slice(0, 4).join(" | ") }
                : {}),
            });
            router.push(`/studio/content-writer?${params.toString()}`);
          }}
        />
      </StudioWebsiteRequiredGate>
    </StudioPageCanvas>
  );
}
