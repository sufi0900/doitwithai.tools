"use client";

import React, { useState } from "react";
import type { SiteDocument } from "../domain/site-document";
import { createEmbeddedToolSampleRequest, type EmbeddedToolSampleRequest } from "../tools/TransferredToolRuntimeContext";
import { getEmbeddedToolWorkspace } from "../tools/embedded-tool-workspaces";
import { getAuthenticToolTransferProfile } from "../tools/authentic-tool-transfer-config";
import { InteractiveWebsiteToolRunner, resolveCatalogToolSlug } from "../tools/InteractiveWebsiteToolRunner";
import { hasTransferredToolComponent } from "../tools/transferred-tool-registry";
import { V2SingleToolLandingHero } from "./V2SingleToolLandingHero";

export interface V2ToolLandingSectionProps {
  tool: SiteDocument["content"]["projects"][number];
  siteName: string;
  siteSlug?: string;
  publicBasePath?: string;
  siteAccent?: string;
  siteBackground?: string;
  h1Title?: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  wrapRunner?: (runner: React.ReactNode) => React.ReactNode;
}

export function V2ToolLandingSection({
  tool,
  siteName,
  siteSlug,
  publicBasePath,
  siteAccent,
  siteBackground,
  h1Title,
  subtitle,
  backLabel,
  onBack,
  wrapRunner,
}: V2ToolLandingSectionProps) {
  const [sampleRequest, setSampleRequest] = useState<EmbeddedToolSampleRequest>();
  const resolvedSlug = resolveCatalogToolSlug(tool);
  const isAuthenticCatalogTool = Boolean(
    resolvedSlug && hasTransferredToolComponent(resolvedSlug),
  );

  if (isAuthenticCatalogTool) {
    const runnerNode = (
      <InteractiveWebsiteToolRunner
        key={tool.id}
        tool={tool}
        sampleRequest={sampleRequest}
        siteName={siteName}
        siteSlug={siteSlug}
        publicBasePath={publicBasePath}
        siteAccent={siteAccent}
        siteBackground={siteBackground}
        displayMode="full-landing"
        h1Title={h1Title}
        subtitle={subtitle}
        backLabel={backLabel}
        onBack={onBack}
      />
    );

    return <>{wrapRunner ? wrapRunner(runnerNode) : runnerNode}</>;
  }

  const workspace = getEmbeddedToolWorkspace(resolvedSlug);
  const transferProfile = getAuthenticToolTransferProfile(resolvedSlug);
  const sampleLabel = workspace?.label ?? (resolvedSlug ? undefined : "Example inputs");

  const runnerNode = (
    <InteractiveWebsiteToolRunner
      key={tool.id}
      tool={tool}
      sampleRequest={sampleRequest}
      siteName={siteName}
      siteSlug={siteSlug}
      publicBasePath={publicBasePath}
      siteAccent={siteAccent}
      siteBackground={siteBackground}
      displayMode="workspace-only"
    />
  );

  return (
    <V2SingleToolLandingHero
      h1Title={h1Title || tool.title}
      subtitle={subtitle !== undefined ? subtitle : tool.summary}
      kpiStats={transferProfile.kpiStats}
      backLabel={backLabel}
      onBack={onBack}
      sampleLabel={sampleLabel}
      onSelectSample={() => setSampleRequest(createEmbeddedToolSampleRequest())}
      faqs={tool.hideFaqSection ? undefined : tool.customFaqs}
    >
      {wrapRunner ? wrapRunner(runnerNode) : runnerNode}
    </V2SingleToolLandingHero>
  );
}
