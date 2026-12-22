"use client";

import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";

import React, { useEffect, useState } from "react";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
  StudioWebsiteRequiredGate,
} from "./ui";
import { StudioTechnicalV3Workspace } from "./StudioTechnicalV3Workspace";
import { hasConnectedWebsite } from "@/lib/studio/site-scope";
import {
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";

const TECHNICAL_DRAWER_TOOLS = [
  { slug: "schema-markup-generator", label: "@graph Schema Builder" },
  { slug: "robots-txt-generator", label: "robots.txt Generator" },
  { slug: "llms-txt-generator", label: "llms.txt AI Crawler Builder" },
  { slug: "sitemap-xml-generator", label: "XML Sitemap Builder" },
  { slug: "core-web-vitals-checker", label: "Core Web Vitals Checker" },
  { slug: "faq-schema-validator", label: "FAQ Schema Validator" },
];

export default function StudioTechnicalClient() {
  const liveQuota = useStudioQuota();
  const seoAiFixesLocked = !liveQuota.loading && liveQuota.isModuleLocked("seo_ai_fixes");
  const proTechnicalLocked =
    !liveQuota.loading &&
    liveQuota.enforcementEnabled &&
    !canUseLiveWebSerpResearch(liveQuota.planTier);
  const resolvedSeoTier = seoAiFixesLocked ? "free" : liveQuota.planTier === "agency" ? "agency" : "pro_creator";

  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [initialAuditUrl, setInitialAuditUrl] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlParam = (params.get("url") || "").trim();
      if (urlParam) setInitialAuditUrl(urlParam);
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
        title="Technical SEO & AI Crawlability"
        subtitle="Core Web Vitals (CrUX & 4 Lighthouse scores), AI Bot Matrix, Redirects & Canonicals, JSON-LD Schema, and Live Link Health."
        actions={
          siteHasWebsite ? (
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
          ) : undefined
        }
      />

      <StudioWebsiteRequiredGate
        featureName="Technical SEO"
        description="Technical SEO inspects Core Web Vitals, robots.txt, AI bot crawlability, canonicals, and live link health for a live domain."
        activeSite={activeSite}
        sites={studio.sites}
        currentSectionPath="/studio/technical"
      >
        <StudioTechnicalV3Workspace
          userTier={resolvedSeoTier}
          currentPlanTier={liveQuota.planTier}
          proTechnicalLocked={proTechnicalLocked}
          billingEnforced={seoAiFixesLocked}
          connectedSiteUrl={activeSite?.url || ""}
          siteId={activeSite?.id}
          sitemapUrls={activeSite?.sitemapUrls || []}
          initialAuditUrl={initialAuditUrl}
        />
      </StudioWebsiteRequiredGate>
    </StudioPageCanvas>
  );
}
