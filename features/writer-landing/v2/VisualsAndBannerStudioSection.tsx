"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { buildInfographicScene } from "@/lib/blog-infographic-studio/canvas-renderer";
import { createLayoutSample } from "@/lib/blog-infographic-studio/samples";
import type { PrismLayout } from "@/lib/blog-infographic-studio/layout-registry";
import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import {
  DEFAULT_BANNER_CUSTOMIZATION,
  FeaturedBannerPreviewCanvas,
  type FeaturedBannerStyleId,
} from "@/features/writer-workspace/FeaturedBannerCustomizer";

type ShowcaseMode =
  | "ai-photo"
  | "pipeline-flow"
  | "funnel-stages"
  | "comparison"
  | "checklist"
  | "banner";

const MODE_OPTIONS: Array<{ id: ShowcaseMode; label: string; tag: string }> = [
  { id: "ai-photo", label: "AI Editorial Photo", tag: "In-Article Photo · 1152×640 Widescreen" },
  { id: "pipeline-flow", label: "Process Flow", tag: "Inline SVG · Step Workflow" },
  { id: "funnel-stages", label: "Funnel Stages", tag: "Inline SVG · Tutorial Funnel" },
  { id: "comparison", label: "Comparison Grid", tag: "Inline SVG · Side-by-Side" },
  { id: "checklist", label: "Best Practices", tag: "Inline SVG · Pitfalls & QA" },
  { id: "banner", label: "1200×630 Banner", tag: "Featured Cover · Discover PNG" },
];

const PHOTO_PRESETS = [
  {
    id: "editorial-35mm",
    label: "Editorial 35mm",
    prompt:
      "Minimalist developer workstation with ultrawide monitor, warm tungsten desk lamp, shallow depth of field, natural 35mm editorial photography.",
    altText:
      "Minimalist developer workstation featuring an ultrawide display under warm tungsten desk lighting, illustrating a focused SEO editorial workflow.",
  },
  {
    id: "saas-workspace",
    label: "Clean SaaS Desk",
    prompt:
      "Sunlit studio desk with sleek laptop displaying analytics curves, notebook, and warm architectural shadow lines, crisp commercial photography.",
    altText:
      "Sunlit editorial desk with a laptop showing organic traffic analytics curves and a print content brief.",
  },
  {
    id: "architectural",
    label: "Architectural Minimal",
    prompt:
      "High-contrast modern workspace with dark slate surfaces, subtle glass reflections, and calibrated soft key lighting for widescreen 16:9 framing.",
    altText:
      "High-contrast modern editorial workspace framed in 16:9 widescreen for Google Discover and article headers.",
  },
] as const;

const REALISTIC_PHOTO_SRC =
  "https://assets.doitwithai.tools/images/writer-landing/ai-photo-studio-result.jpeg";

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

function FallbackStudioPhotoSvg() {
  return (
    <svg
      viewBox="0 0 1152 640"
      className="h-full w-full object-cover"
      role="img"
      aria-label="AI generated developer workstation photo"
    >
      <defs>
        <linearGradient id="studioSimBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090E1A" />
          <stop offset="55%" stopColor="#121C30" />
          <stop offset="100%" stopColor="#080C14" />
        </linearGradient>
        <radialGradient id="studioSimLamp" cx="74%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1152" height="640" fill="url(#studioSimBg)" />
      <rect width="1152" height="640" fill="url(#studioSimLamp)" />
      <polygon points="0,505 1152,478 1152,640 0,640" fill="#1C2331" />
      <rect x="256" y="138" width="590" height="296" rx="14" fill="#060911" stroke="#334155" strokeWidth="4" />
      <rect x="272" y="154" width="558" height="264" rx="6" fill="#0B1324" />
    </svg>
  );
}

export function VisualsAndBannerStudioSection() {
  const [mode, setMode] = useState<ShowcaseMode>("ai-photo");
  const [paletteId, setPaletteId] = useState<BlogInfographicConfig["paletteId"]>("blue-trust");
  const [headline, setHeadline] = useState("Setting Up Your AI Meta Description Workflow");
  const [subtitle, setSubtitle] = useState(
    "Structured page context, live SERP pixel limits, and verifiable citations in one pass",
  );
  const [bannerStyle, setBannerStyle] = useState<FeaturedBannerStyleId>("signature-mesh");

  // Clean, human-controlled AI Photo Studio state (starts with real photo applied)
  const [photoPresetId, setPhotoPresetId] = useState<(typeof PHOTO_PRESETS)[number]["id"]>(
    PHOTO_PRESETS[0].id,
  );
  const [photoPrompt, setPhotoPrompt] = useState<string>(PHOTO_PRESETS[0].prompt);
  const [showPlaceholder, setShowPlaceholder] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const activePreset =
    PHOTO_PRESETS.find((p) => p.id === photoPresetId) ?? PHOTO_PRESETS[0];
  const activePalette =
    PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0];
  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const handleSelectPreset = (preset: (typeof PHOTO_PRESETS)[number]) => {
    setPhotoPresetId(preset.id);
    setPhotoPrompt(preset.prompt);
    setShowPlaceholder(false);
  };

  const handleRegenerate = () => {
    if (regenerating) return;
    setRegenerating(true);
    setShowPlaceholder(false);
    window.setTimeout(() => {
      setRegenerating(false);
    }, 850);
  };

  const infographicSvg = useMemo(() => {
    if (mode === "banner" || mode === "ai-photo") return null;
    try {
      const sample = createLayoutSample(mode as PrismLayout);
      sample.paletteId = paletteId;
      sample.headline = headline.trim() || sample.headline;
      sample.subheadline = subtitle.trim() || sample.subheadline;
      sample.footerSourceLabel = "Do It With AI Tools · Infographic Studio";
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
      alignment: bannerStyle === "signature-mesh" ? ("center" as const) : ("left" as const),
    };
  }, [headline, subtitle, activePalette.hex, bannerStyle]);

  return (
    <section
      aria-labelledby="visuals-studio-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
          AI Visual, Photo &amp; Infographic Studio
        </p>
        <h2
          id="visuals-studio-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
        >
          AI editorial photography, editable vector infographics &amp; 1200×630 covers
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Generate bespoke 1152×640 editorial photography directly inside any article section, or
          switch tabs below to customize live vector SVG infographics and Google Discover covers
          with auto-scored WCAG alt text.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-1.5">
          {MODE_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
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

      {/* MODE 1: CLEAN 2-COLUMN INTERACTIVE IN-ARTICLE AI PHOTO STUDIO */}
      {mode === "ai-photo" ? (
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.36fr)] lg:items-stretch">
          {/* Left: Interactive Photo Controls */}
          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Sparkles className="h-3.5 w-3.5 text-[#5271FF]" />
                  In-Article Photo Controls
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                  1152×640 · 16:9
                </span>
              </div>

              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Visual Direction
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PHOTO_PRESETS.map((preset) => {
                    const active = preset.id === photoPresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#5271FF] bg-[#5271FF]/12 text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ai-photo-prompt-input"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Scene Prompt
                </label>
                <textarea
                  id="ai-photo-prompt-input"
                  rows={3}
                  value={photoPrompt}
                  onChange={(e) => setPhotoPrompt(e.target.value)}
                  className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={regenerating}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#5271FF]/25 transition hover:bg-[#4361EE] disabled:opacity-75"
                >
                  {regenerating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Generating 16:9...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Regenerate Photo
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPlaceholder((v) => !v)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF]/45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {showPlaceholder ? "Show Applied" : "Compare Before"}
                </button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Auto-Written WCAG Alt Text
                </span>
                <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  ✓ 100/100
                </span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                &ldquo;{activePreset.altText}&rdquo;
              </p>
            </div>
          </div>

          {/* Right: Clean In-Article Live Preview */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0B1120]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                <Layers className="h-3.5 w-3.5 text-[#5271FF]" />
                {activeModeMeta.tag}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {showPlaceholder ? "Empty Draft Slot" : "Applied · Google Discover Ready"}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                  2. Setting Up a Distraction-Free Editorial Workstation
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Pair structured SERP research and live NLP coverage with original widescreen
                  photography generated directly inside your draft—zero stock photo repetition.
                </p>

                <figure className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0A101D]">
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    {regenerating ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 text-white">
                        <Loader2 className="h-7 w-7 animate-spin text-[#93B4FF]" />
                        <p className="mt-2.5 text-xs font-semibold text-slate-200">
                          Rendering 1152×640 widescreen editorial photo...
                        </p>
                      </div>
                    ) : showPlaceholder ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400 dark:bg-[#10182B] dark:text-slate-500">
                        <ImageIcon className="h-10 w-10 opacity-50" />
                        <p className="mt-2 text-xs font-semibold">
                          Section 2 Draft Image Slot
                        </p>
                        <button
                          type="button"
                          onClick={handleRegenerate}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4361EE]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Generate Editorial Photo
                        </button>
                      </div>
                    ) : !imgFailed ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={REALISTIC_PHOTO_SRC}
                        alt={activePreset.altText}
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FallbackStudioPhotoSvg />
                    )}
                  </div>
                  <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-400">
                    <span>Style: {activePreset.label} · 1152×640 WebP/PNG</span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      WordPress Media Ready
                    </span>
                  </figcaption>
                </figure>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Once applied, Studio embeds clean responsive markup, uploads directly to your
                WordPress Media Library on publish, and preserves full 16:9 Discover framing.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* MODES 2–6: LIVE SVG INFOGRAPHICS & 1200x630 FEATURED BANNER */
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.38fr)] lg:items-start">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Palette className="h-3.5 w-3.5 text-[#5271FF]" />
                Live Brand &amp; Copy Controls
              </span>
              <span className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                SVG + PNG
              </span>
            </div>

            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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

            <div>
              <label
                htmlFor="visual-studio-headline"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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

            <div>
              <label
                htmlFor="visual-studio-subtitle"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Banner Layout Style
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      ["signature-mesh", "Centered Hero"],
                      ["split-showcase", "Split Editorial"],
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

            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                25+ Infographic Studio Layouts Included
              </p>
              <p className="text-[11.5px] leading-relaxed">
                Auto-generates WCAG alt text, crisp vector SVG, and 1200×630 Google Discover PNGs
                ready for any CMS.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-[#080D1A] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                <Layers className="h-3.5 w-3.5 text-[#5271FF]" />
                {activeModeMeta.tag}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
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
                Loading infographic studio canvas...
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
