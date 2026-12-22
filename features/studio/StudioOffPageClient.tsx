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
import { StudioOffPageV3Workspace } from "./StudioOffPageV3Workspace";
import { hasConnectedWebsite } from "@/lib/studio/site-scope";
import {
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";

const OFFPAGE_DRAWER_TOOLS = [
  { slug: "competitor-backlink-gap-analyzer", label: "Competitor Backlink Gap" },
  { slug: "backlink-verification-tool", label: "Backlink Verifier" },
  { slug: "unlinked-brand-mention-checker", label: "Brand Mentions" },
  { slug: "digital-pr-linkable-asset-planner", label: "Digital PR Planner" },
  { slug: "outreach-email-builder", label: "Outreach Email Builder" },
  { slug: "anchor-text-analyzer", label: "Anchor Text Analyzer" },
];

export default function StudioOffPageClient() {
  const liveQuota = useStudioQuota();
  const seoAiFixesLocked = !liveQuota.loading && liveQuota.isModuleLocked("seo_ai_fixes");
  const resolvedSeoTier = seoAiFixesLocked ? "free" : liveQuota.planTier === "agency" ? "agency" : "pro_creator";
  const proOffPageLocked =
    !liveQuota.loading &&
    liveQuota.enforcementEnabled &&
    !canUseLiveWebSerpResearch(liveQuota.planTier);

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
        title="Off-Page SEO, Backlinks & Digital PR Workbench"
        subtitle="Open PageRank & Competitor Gap, Backlink/Anchor/Disavow Audit, Mentions & Broken Links, Guest Post Quality, Digital PR & HARO, and Outreach CRM."
        actions={
          siteHasWebsite ? (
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
          ) : undefined
        }
      />

      <StudioWebsiteRequiredGate
        featureName="Off-Page SEO"
        description="Off-Page SEO tracks domain authority, competitor backlink gaps, anchor profiles, and link-building outreach for a connected domain."
        activeSite={activeSite}
        sites={studio.sites}
        currentSectionPath="/studio/off-page"
      >
        <StudioOffPageV3Workspace
          userTier={resolvedSeoTier}
          billingEnforced={seoAiFixesLocked}
          currentPlanTier={liveQuota.planTier}
          proOffPageLocked={proOffPageLocked}
          connectedSiteUrl={activeSite?.url || ""}
          siteId={activeSite?.id}
          siteName={activeSite?.name}
          niche={activeSite?.coreOfferSummary || activeSite?.niche}
          sitemapUrls={activeSite?.sitemapUrls || []}
          onDraftAssetInWriter={(title, angle) => {
            const params = new URLSearchParams({
              keyword: title,
              outline: angle,
            });
            router.push(`/studio/writer?${params.toString()}`);
          }}
        />
      </StudioWebsiteRequiredGate>
    </StudioPageCanvas>
  );
}
