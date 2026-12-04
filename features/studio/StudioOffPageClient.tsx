"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
} from "./ui";
import { StudioOffPageV3Workspace } from "./StudioOffPageV3Workspace";
import {
  createDefaultStudioState,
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
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Off-Page SEO, Backlinks & Digital PR Workbench"
        subtitle="Open PageRank & Competitor Gap, Backlink/Anchor/Disavow Audit, Mentions & Broken Links, Guest Post Quality, Digital PR & HARO, and Outreach CRM."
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

      <StudioOffPageV3Workspace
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
          router.push(`/studio/content-writer?${params.toString()}`);
        }}
      />
    </StudioPageCanvas>
  );
}
