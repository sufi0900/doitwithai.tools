"use client";

import React, { useEffect, useState } from "react";
import {
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
} from "./ui";
import { StudioTechnicalV3Workspace } from "./StudioTechnicalV3Workspace";
import {
  createDefaultStudioState,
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
        title="Technical SEO & AI Crawlability"
        subtitle="Core Web Vitals (CrUX & 4 Lighthouse scores), AI Bot Matrix, Redirects & Canonicals, JSON-LD Schema, and Live Link Health."
        actions={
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
        }
      />

      <StudioTechnicalV3Workspace
        connectedSiteUrl={activeSite?.url || ""}
        sitemapUrls={activeSite?.sitemapUrls || []}
      />
    </StudioPageCanvas>
  );
}
