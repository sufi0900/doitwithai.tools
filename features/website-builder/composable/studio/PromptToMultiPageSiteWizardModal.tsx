"use client";

import React, { useState, useMemo } from "react";
import {
  Wand2,
  Layers,
  Check,
  ArrowRight,
  Sparkles,
  Sun,
  Moon,
  X
} from "lucide-react";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type IndustryBlueprintCategory,
  type BlueprintPageSpec
} from "../blueprints/pro-industry-blueprints-v4";
import {
  THEME_PRESETS_V4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";
import { stripForbiddenBuzzwordsV4 } from "./AiSectionRefinerDrawer";

export interface PromptSiteBriefV4 {
  brandName: string;
  taglineOrPrompt: string;
  targetAudience: string;
  primaryCtaLabel: string;
  category: IndustryBlueprintCategory;
  presetId: string;
  defaultMode: ThemeModeV4;
  includeOptionalRoutes: boolean;
}

export interface AssembledSiteResultV4 {
  siteName: string;
  presetId: string;
  mode: ThemeModeV4;
  pages: BlueprintPageSpec[];
}

/**
 * "Assembled, Not Hallucinated" deterministic multi-page sitemap & component assembler.
 * Maps a user's business brief onto verified 63-block Composable V4 components with
 * alternating Light/Dark surface contrast tokens and forbidden-buzzword sanitization.
 */
export function synthesizeMultiPageSiteFromBriefV4(
  brief: PromptSiteBriefV4
): AssembledSiteResultV4 {
  const brand = (brief.brandName || "Acme Studio").trim();
  const cleanedPrompt = stripForbiddenBuzzwordsV4(
    brief.taglineOrPrompt ||
      "Deterministic workflows and high-contrast digital experiences for modern teams."
  ).cleaned;
  const audience = (
    brief.targetAudience || "Engineering, product, and operations leaders"
  ).trim();
  const cta = (brief.primaryCtaLabel || "Start Free Workspace").trim();

  const baseBlueprint =
    PRO_INDUSTRY_BLUEPRINTS_V4.find((bp) => bp.category === brief.category) ||
    PRO_INDUSTRY_BLUEPRINTS_V4[0];

  const sourcePages = brief.includeOptionalRoutes
    ? baseBlueprint.pages
    : baseBlueprint.pages.slice(0, 2);

  const assembledPages: BlueprintPageSpec[] = sourcePages.map((page, pageIdx) => {
    const isHome = page.slug === "/" || pageIdx === 0;
    const pageTitle = isHome ? `${brand} — ${page.title}` : `${page.title} | ${brand}`;
    const seoDesc =
      cleanedPrompt.length > 155
        ? `${cleanedPrompt.slice(0, 152).trim()}...`
        : cleanedPrompt;

    const customizedBlocks = page.blocks.map((block) => {
      const nextProps: Record<string, unknown> = { ...block.props };

      if (typeof nextProps.brandName === "string") {
        nextProps.brandName = brand;
      }
      if (
        isHome &&
        (block.type.includes("Hero") || block.type === "AsymmetricBentoShowcase")
      ) {
        if (block.type.includes("Hero")) {
          nextProps.heading = `${brand}: ${cleanedPrompt}`;
          nextProps.subheading = `Purpose-built for ${audience.toLowerCase()} with WCAG AA verified contrast and portable architecture.`;
          nextProps.primaryCtaLabel = cta;
        }
      }
      if (block.type === "RichMultiColumnFooterBlock") {
        nextProps.brandName = brand;
        nextProps.tagline = cleanedPrompt;
      }

      return {
        ...block,
        id: `${block.id}-assembled-${pageIdx}`,
        props: nextProps
      };
    });

    return {
      ...page,
      seoTitle: pageTitle.slice(0, 60),
      seoDescription: seoDesc,
      blocks: customizedBlocks
    };
  });

  return {
    siteName: brand,
    presetId: brief.presetId || baseBlueprint.recommendedPresetId,
    mode: brief.defaultMode || baseBlueprint.defaultMode,
    pages: assembledPages
  };
}

export interface PromptToMultiPageSiteWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssembleSite: (assembled: AssembledSiteResultV4) => void;
}

export function PromptToMultiPageSiteWizardModal({
  isOpen,
  onClose,
  onAssembleSite
}: PromptToMultiPageSiteWizardModalProps) {
  const [brandName, setBrandName] = useState("VektorCloud");
  const [taglineOrPrompt, setTaglineOrPrompt] = useState(
    "Orchestrate multi-step AI and data workflows with deterministic schema guardrails."
  );
  const [targetAudience, setTargetAudience] = useState(
    "Technical founders, staff engineers, and product operations teams"
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState("Launch Free Sandbox");
  const [category, setCategory] = useState<IndustryBlueprintCategory>("b2b-saas");
  const [presetId, setPresetId] = useState("obsidian-emerald");
  const [defaultMode, setDefaultMode] = useState<ThemeModeV4>("dark");
  const [includeOptionalRoutes, setIncludeOptionalRoutes] = useState(true);

  const previewResult = useMemo(
    () =>
      synthesizeMultiPageSiteFromBriefV4({
        brandName,
        taglineOrPrompt,
        targetAudience,
        primaryCtaLabel,
        category,
        presetId,
        defaultMode,
        includeOptionalRoutes
      }),
    [
      brandName,
      taglineOrPrompt,
      targetAudience,
      primaryCtaLabel,
      category,
      presetId,
      defaultMode,
      includeOptionalRoutes
    ]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-site-wizard-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Wand2 className="h-5 w-5" />
            </span>
            <div>
              <h2 id="prompt-site-wizard-title" className="text-base font-semibold text-white">
                Prompt-to-Sitemap Multi-Page Site Assembler
              </h2>
              <p className="text-xs text-slate-400">
                Assembled, not hallucinated — maps your brief onto verified 63-block Composable V4 architectures
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white"
            aria-label="Close site wizard"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Split Body: Left Brief Form / Right Live Sitemap & Block Stack Preview */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left 6 Cols: Brief Configuration */}
          <div className="space-y-4 border-b border-slate-800 p-6 lg:col-span-6 lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-300">
                  1. Brand or Product Name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">
                  2. Primary CTA Button Label
                </label>
                <input
                  type="text"
                  value={primaryCtaLabel}
                  onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">
                3. Core Value Proposition / Prompt Brief
              </label>
              <textarea
                rows={3}
                value={taglineOrPrompt}
                onChange={(e) => setTaglineOrPrompt(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">
                4. Target Buyer Audience
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-300">
                  5. Industry Architecture
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as IndustryBlueprintCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="b2b-saas">B2B SaaS Platform (4 Pages)</option>
                  <option value="creative-agency">Creative & AI Agency (3 Pages)</option>
                  <option value="ai-tool-hub">AI Multi-Tool Hub (3 Pages)</option>
                  <option value="consultant-portfolio">Advisory & Consulting (3 Pages)</option>
                  <option value="product-launch">Flagship Product Launch (3 Pages)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">
                  6. WCAG AA Theme Preset
                </label>
                <select
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  {Object.values(THEME_PRESETS_V4).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDefaultMode("light")}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    defaultMode === "light"
                      ? "border-amber-400 bg-amber-400/15 text-amber-200"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  Light Default
                </button>
                <button
                  type="button"
                  onClick={() => setDefaultMode("dark")}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    defaultMode === "dark"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-emerald-400" />
                  Dark Default
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={includeOptionalRoutes}
                  onChange={(e) => setIncludeOptionalRoutes(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                <span>Include all supporting subpages</span>
              </label>
            </div>
          </div>

          {/* Right 6 Cols: Live Generated Sitemap Tree Preview */}
          <div className="flex flex-col justify-between p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Live Assembled Sitemap ({previewResult.pages.length} Pages)
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {previewResult.pages.reduce((a, p) => a + p.blocks.length, 0)} Total Sections
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {previewResult.pages.map((page) => (
                  <div
                    key={page.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        {page.seoTitle}
                      </span>
                      <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                        {page.slug}
                      </code>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                      {page.seoDescription}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {page.blocks.map((b) => (
                        <span
                          key={b.id}
                          className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {b.type}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onAssembleSite(previewResult);
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <Layers className="h-4 w-4" />
                Assemble {previewResult.pages.length}-Page Site Into Canvas
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
