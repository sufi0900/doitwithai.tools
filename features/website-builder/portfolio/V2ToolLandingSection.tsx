"use client";

import React, { useMemo, useState } from "react";
import type { SiteDocument } from "../domain/site-document";
import { InteractiveWebsiteToolRunner } from "../tools/InteractiveWebsiteToolRunner";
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

/**
 * Shared V2 Ahrefs/Squoosh Zero-Click Single-Tool Landing Hero wrapper.
 * Wires clickable samplePresets directly into InteractiveWebsiteToolRunner's defaultInput
 * and renders strictly in `displayMode="workspace-only"` so V1 eyebrow/right-card clutter never appears.
 */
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
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [presetRunKey, setPresetRunKey] = useState(0);

  const samplePresets = useMemo(() => {
    const custom = (tool.heroHighlights ?? []).map((s) => s.trim()).filter(Boolean);
    if (custom.length > 0) return custom.slice(0, 3);
    const seed = tool.defaultInput?.trim();
    const fallbacks = [
      seed || "SaaS Pricing & ROI Audit",
      "Technical SEO Blog Post",
      "Developer Portfolio Launch",
    ];
    return Array.from(new Set(fallbacks)).slice(0, 3);
  }, [tool.heroHighlights, tool.defaultInput]);

  const effectiveTool = useMemo(
    () =>
      selectedPreset !== null
        ? { ...tool, defaultInput: selectedPreset }
        : tool,
    [tool, selectedPreset],
  );

  const runnerNode = (
    <InteractiveWebsiteToolRunner
      key={`${tool.id}-${presetRunKey}`}
      tool={effectiveTool}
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
      backLabel={backLabel}
      onBack={onBack}
      samplePresets={samplePresets}
      onSelectSample={(preset) => {
        setSelectedPreset(preset);
        setPresetRunKey((k) => k + 1);
      }}
      privacyNote={
        tool.inputLabel?.trim() ||
        "Runs instantly in your browser · No signup required"
      }
      faqs={tool.customFaqs}
    >
      {wrapRunner ? wrapRunner(runnerNode) : runnerNode}
    </V2SingleToolLandingHero>
  );
}
