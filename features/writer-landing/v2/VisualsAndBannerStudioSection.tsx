"use client";

import React, { useMemo, useState } from "react";
import { Check, CheckCircle2, Image as ImageIcon, Layers, Palette, Sparkles } from "lucide-react";
import { buildInfographicScene } from "@/lib/blog-infographic-studio/canvas-renderer";
import { createLayoutSample } from "@/lib/blog-infographic-studio/samples";
import type { PrismLayout } from "@/lib/blog-infographic-studio/layout-registry";
import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import {
  DEFAULT_BANNER_CUSTOMIZATION,
  FeaturedBannerPreviewCanvas,
} from "@/features/writer-workspace/FeaturedBannerCustomizer";

type ShowcaseMode = "pipeline-flow" | "funnel-stages" | "comparison" | "checklist" | "banner";

const MODE_OPTIONS: Array<{ id: ShowcaseMode; label: string; tag: string }> = [
  { id: "pipeline-flow", label: "Process Flow", tag: "Inline SVG · Step Workflow" },
  { id: "funnel-stages", label: "Funnel Stages", tag: "Inline SVG · Tutorial Funnel" },
  { id: "comparison", label: "Comparison Grid", tag: "Inline SVG · Side-by-Side" },
  { id: "checklist", label: "Best Practices", tag: "Inline SVG · Pitfalls & QA" },
  { id: "banner", label: "1200×630 Banner", tag: "Featured Cover · Discover PNG" },
];

const PALETTE_PRESETS: Array<{
  id: BlogInfographicConfig["paletteId"];
  name: string;
  hex: string;
}> = [
  { id: "blue-trust", name: "Brand Blue", hex: "#5271FF" },
  { id: "indigo-cyber", name: "Deep Indigo", hex: "#3B5BE8" },
  { id: "emerald-growth", name: "Emerald", hex: "#10B981" },
  { id: "slate-minimal", name: "Slate Pro", hex: "#334155" },
];

export function VisualsAndBannerStudioSection() {
  const [mode, setMode] = useState<ShowcaseMode>("pipeline-flow");
  const [paletteId, setPaletteId] = useState<BlogInfographicConfig["paletteId"]>("blue-trust");
  const [headline, setHeadline] = useState("Setting Up Your AI Meta Description Workflow");
  const [subtitle, setSubtitle] = useState(
    "Structured page context, live SERP pixel limits, and verifiable citations in one pass",
  );
  const [bannerStyle, setBannerStyle] = useState<"editorial" | "gradient-hero">("gradient-hero");

  const activePalette =
    PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0];
  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const infographicSvg = useMemo(() => {
    if (mode === "banner") return null;
    try {
      const sample = createLayoutSample(mode as PrismLayout);
      sample.paletteId = paletteId;
      sample.headline = headline.trim() || sample.headline;
      sample.subheadline = subtitle.trim() || sample.subheadline;
      sample.footerSourceLabel = "Do It With AI Tools · Studio V5 Live Output";
      const scene = buildInfographicScene(sample);
      return scene.svg;
    } catch {
      return null;
    }
  }, [mode, paletteId, headline, subtitle]);

  const bannerConfig = useMemo(() => {
    const cfg = DEFAULT_BANNER_CUSTOMIZATION(
      headline.trim() || "Master AI-Powered Meta Descriptions: A Step-by-Step Tutorial",
      activePalette.hex,
      {
        eyebrow: "TUTORIAL",
        subtitle:
          subtitle.trim() ||
          "Learn how to set up, generate, and fine-tune click-worthy search snippets with live pixel validation.",
        footerText: "Do It With AI Tools · Complete Guide",
      },
    );
    return {
      ...cfg,
      styleId: bannerStyle,
      alignment: bannerStyle === "gradient-hero" ? ("center" as const) : ("left" as const),
    };
  }, [headline, subtitle, activePalette.hex, bannerStyle]);

  return (
    <section
      aria-labelledby="visuals-studio-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <ImageIcon className="h-3.5 w-3.5" />
            Real Infographic Studio V5 &amp; Banner Engine
          </span>
          <h2
            id="visuals-studio-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Real editable section infographics &amp; 1200×630 covers—powered by our live Studio renderer
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Zero generic mockups or garbled AI text. Every graphic below is rendered live by the
            exact SVG engine inside Content Writer Studio. Edit the title, switch layouts, and test
            your brand palette.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MODE_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mode === item.id
                  ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.38fr)] lg:items-start">
        {/* Left: Live Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Palette className="h-3.5 w-3.5 text-[#5271FF]" />
              Live Brand &amp; Copy Controls
            </span>
            <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[10px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
              SVG + PNG
            </span>
          </div>

          {/* Palette Selector */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Brand Palette
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {PALETTE_PRESETS.map((preset) => {
                const active = preset.id === paletteId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPaletteId(preset.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.hex }}
                      />
                      {preset.name}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-[#5271FF]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Headline Input */}
          <div>
            <label
              htmlFor="visual-studio-headline"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Live Graphic Headline
            </label>
            <input
              id="visual-studio-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Live Subtitle Input */}
          <div>
            <label
              htmlFor="visual-studio-subtitle"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Subheadline / Context
            </label>
            <textarea
              id="visual-studio-subtitle"
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>

          {mode === "banner" && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Banner Layout Style
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    ["gradient-hero", "Centered Hero"],
                    ["editorial", "Split Editorial"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBannerStyle(id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      bannerStyle === id
                        ? "border-[#5271FF] bg-[#5271FF] text-white"
                        : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
            <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF]" />
              25+ Studio V5 Layouts Included
            </p>
            <p className="leading-relaxed">
              Auto-generates WCAG alt text, crisp vector SVG, and 1200×630 Google Discover PNGs ready for any CMS.
            </p>
          </div>
        </div>

        {/* Right: Real Production Studio SVG Canvas */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-[#080D1A] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              <Layers className="h-3.5 w-3.5 text-[#5271FF]" />
              {activeModeMeta.tag}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Alt Score 100/100
            </span>
          </div>

          {mode === "banner" ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 shadow-lg dark:border-slate-800">
              <FeaturedBannerPreviewCanvas
                config={bannerConfig}
                brandName="Do It With AI Tools"
                altText={`Featured banner: ${headline}`}
              />
            </div>
          ) : infographicSvg ? (
            <div
              className="flex max-h-[540px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-[#0E1628] [&_svg]:h-auto [&_svg]:max-h-[510px] [&_svg]:w-full"
              dangerouslySetInnerHTML={{ __html: infographicSvg }}
            />
          ) : (
            <div className="flex h-72 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading Studio V5 infographic canvas...
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
