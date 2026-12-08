"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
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
  { id: "ai-photo", label: "Realistic AI Photos", tag: "Workers AI · 1152×640 Widescreen Photo" },
  { id: "pipeline-flow", label: "Process Flow", tag: "Inline SVG · Step Workflow" },
  { id: "funnel-stages", label: "Funnel Stages", tag: "Inline SVG · Tutorial Funnel" },
  { id: "comparison", label: "Comparison Grid", tag: "Inline SVG · Side-by-Side" },
  { id: "checklist", label: "Best Practices", tag: "Inline SVG · Pitfalls & QA" },
  { id: "banner", label: "1200×630 Banner", tag: "Featured Cover · Discover PNG" },
];

const PHOTO_ENGINES = [
  "Leonardo Lucid Origin (1152×640 Widescreen)",
  "Flux 1 Schnell (Fast Editorial Photo)",
  "Studio Photorealism (High-Contrast)",
] as const;

const PHOTO_PRESETS = [
  {
    id: "dev-desk",
    label: "Developer Workstation",
    prompt:
      "Minimalist dark-mode developer workstation with ultrawide monitor showing clean TypeScript architecture, warm tungsten desk lamp, shallow depth of field, 35mm editorial photo.",
    alt: "Minimalist dark-mode developer workstation with ultrawide code monitor and warm desk lamp",
    accent: "#38BDF8",
    glow: "#F59E0B",
  },
  {
    id: "saas-team",
    label: "Editorial Strategy Desk",
    prompt:
      "Sunlit modern content strategy desk with laptop displaying search analytics, matte notebook, architectural glass lighting, crisp B2B editorial photography.",
    alt: "Modern sunlit content strategy desk with search analytics laptop and editorial notebook",
    accent: "#5271FF",
    glow: "#10B981",
  },
  {
    id: "product-studio",
    label: "Studio Flat-Lay",
    prompt:
      "Overhead dark slate studio flat-lay of tablet displaying SEO topical map, ceramic espresso cup, and mechanical keyboard, soft directional key light.",
    alt: "Overhead dark slate studio flat-lay with tablet showing SEO topical map and mechanical keyboard",
    accent: "#A855F7",
    glow: "#38BDF8",
  },
] as const;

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

function RealisticPhotoScene({
  preset,
}: {
  preset: (typeof PHOTO_PRESETS)[number];
}) {
  return (
    <svg
      viewBox="0 0 1152 640"
      className="h-auto w-full rounded-xl"
      role="img"
      aria-label={preset.alt}
    >
      <defs>
        <linearGradient id={`bg-${preset.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090E1A" />
          <stop offset="55%" stopColor="#121C30" />
          <stop offset="100%" stopColor="#080C14" />
        </linearGradient>
        <radialGradient id={`lamp-${preset.id}`} cx="72%" cy="46%" r="36%">
          <stop offset="0%" stopColor={preset.glow} stopOpacity="0.48" />
          <stop offset="55%" stopColor={preset.glow} stopOpacity="0.12" />
          <stop offset="100%" stopColor={preset.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`screen-${preset.id}`} cx="48%" cy="45%" r="42%">
          <stop offset="0%" stopColor={preset.accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={preset.accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1152" height="640" fill={`url(#bg-${preset.id})`} />
      {/* Window depth bokeh */}
      <rect x="44" y="34" width="220" height="420" rx="12" fill="#1E293B" opacity="0.32" />
      <rect x="284" y="34" width="180" height="420" rx="12" fill="#1E293B" opacity="0.22" />
      <rect width="1152" height="640" fill={`url(#lamp-${preset.id})`} />
      <rect width="1152" height="640" fill={`url(#screen-${preset.id})`} />

      {/* Warm studio ring light bokeh */}
      <circle cx="826" cy="296" r="46" fill="none" stroke={preset.glow} strokeWidth="10" opacity="0.72" />
      <circle cx="826" cy="296" r="24" fill={preset.glow} opacity="0.28" />

      {/* Desk surface */}
      <polygon points="0,505 1152,478 1152,640 0,640" fill="#1C2331" />
      <line x1="0" y1="505" x2="1152" y2="478" stroke="#334155" strokeWidth="2" />

      {/* Desk mat */}
      <polygon points="210,536 860,518 910,606 165,618" fill="#0B101B" opacity="0.92" />

      {/* Monitor stand */}
      <rect x="525" y="422" width="46" height="96" rx="4" fill="#1E293B" />
      <polygon points="445,518 652,512 670,528 426,534" fill="#334155" />

      {/* Ultrawide Monitor Frame */}
      <rect x="256" y="138" width="590" height="296" rx="14" fill="#060911" stroke="#334155" strokeWidth="4" />
      <rect x="272" y="154" width="558" height="264" rx="6" fill="#0B1324" />

      {/* Code / Analytics UI inside ultrawide screen */}
      <rect x="272" y="154" width="118" height="264" fill="#0F172A" />
      <circle cx="292" cy="172" r="4" fill="#EF4444" />
      <circle cx="306" cy="172" r="4" fill="#F59E0B" />
      <circle cx="320" cy="172" r="4" fill="#10B981" />

      {/* Sidebar lines */}
      {[200, 218, 236, 254, 272, 290, 308].map((y, i) => (
        <rect
          key={y}
          x="288"
          y={y}
          width={i % 2 === 0 ? 74 : 56}
          height="6"
          rx="3"
          fill={i === 1 ? preset.accent : "#334155"}
          opacity={i === 1 ? 0.9 : 0.6}
        />
      ))}

      {/* Main editor code / visual blocks */}
      {[182, 200, 218, 236, 260, 278, 296, 314, 338, 356, 374].map((y, idx) => (
        <g key={y}>
          <rect
            x="412"
            y={y}
            width={60 + ((idx * 37) % 140)}
            height="7"
            rx="3.5"
            fill={idx % 3 === 0 ? preset.accent : idx % 3 === 1 ? "#E2E8F0" : "#64748B"}
            opacity={idx % 3 === 0 ? 0.85 : 0.65}
          />
          <rect
            x={486 + ((idx * 37) % 140)}
            y={y}
            width={45 + ((idx * 23) % 90)}
            height="7"
            rx="3.5"
            fill={idx % 2 === 0 ? preset.glow : "#475569"}
            opacity="0.6"
          />
        </g>
      ))}

      {/* Right floating preview card inside screen */}
      <rect x="652" y="176" width="158" height="114" rx="8" fill="#131E35" stroke={preset.accent} strokeOpacity="0.4" />
      <rect x="668" y="194" width="84" height="8" rx="4" fill="#F8FAFC" opacity="0.9" />
      <rect x="668" y="212" width="124" height="6" rx="3" fill="#94A3B8" opacity="0.6" />
      <rect x="668" y="226" width="106" height="6" rx="3" fill="#94A3B8" opacity="0.5" />
      <rect x="668" y="250" width="66" height="22" rx="6" fill={preset.accent} opacity="0.9" />

      {/* Mechanical keyboard */}
      <polygon points="392,554 686,544 700,582 378,592" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
      {/* Mouse */}
      <ellipse cx="764" cy="560" rx="28" ry="15" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />

      {/* Subtle photo metadata badge */}
      <rect x="24" y="582" width="268" height="34" rx="10" fill="#090E1A" fillOpacity="0.78" stroke="#334155" />
      <text x="40" y="604" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">
        1152×640 Widescreen · AI Studio Photo
      </text>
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

  // Realistic AI Photo Studio simulator state
  const [photoEngine, setPhotoEngine] = useState<(typeof PHOTO_ENGINES)[number]>(PHOTO_ENGINES[0]);
  const [photoPresetId, setPhotoPresetId] = useState<(typeof PHOTO_PRESETS)[number]["id"]>(
    PHOTO_PRESETS[0].id,
  );
  const [photoPrompt, setPhotoPrompt] = useState<string>(PHOTO_PRESETS[0].prompt);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoApplied, setPhotoApplied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activePhotoPreset =
    PHOTO_PRESETS.find((p) => p.id === photoPresetId) ?? PHOTO_PRESETS[0];

  const triggerPhotoRegenerate = (nextPresetId?: (typeof PHOTO_PRESETS)[number]["id"]) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhotoApplied(false);
    setPhotoBusy(true);
    if (nextPresetId) {
      const found = PHOTO_PRESETS.find((p) => p.id === nextPresetId);
      if (found) {
        setPhotoPresetId(found.id);
        setPhotoPrompt(found.prompt);
      }
    }
    timerRef.current = window.setTimeout(() => {
      setPhotoBusy(false);
    }, 650);
  };

  const activePalette =
    PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0];
  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const infographicSvg = useMemo(() => {
    if (mode === "banner" || mode === "ai-photo") return null;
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
      alignment: bannerStyle === "signature-mesh" ? ("center" as const) : ("left" as const),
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
            AI Visual, Photo &amp; Infographic Studio
          </span>
          <h2
            id="visuals-studio-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Realistic AI photography, editable vector infographics &amp; 1200×630 covers
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Generate custom widescreen editorial photos via Cloudflare Workers AI
            (Leonardo Lucid Origin) or switch to crisp editable SVG infographics
            and 1200×630 featured covers—all inside one Visual Studio.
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
        {/* LEFT CONTROLS */}
        {mode === "ai-photo" ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Camera className="h-3.5 w-3.5 text-[#5271FF]" />
                Realistic AI Photo Controls
              </span>
              <span className="rounded-md bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                1152×640 HD
              </span>
            </div>

            <div>
              <label
                htmlFor="visual-photo-engine"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Photo Engine
              </label>
              <select
                id="visual-photo-engine"
                value={photoEngine}
                onChange={(e) =>
                  setPhotoEngine(e.target.value as (typeof PHOTO_ENGINES)[number])
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {PHOTO_ENGINES.map((engine) => (
                  <option key={engine} value={engine}>
                    {engine}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Scene Presets
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => triggerPhotoRegenerate(preset.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      photoPresetId === preset.id
                        ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:text-[#93B4FF]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="visual-photo-prompt"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Custom AI Image Prompt
              </label>
              <textarea
                id="visual-photo-prompt"
                rows={3}
                value={photoPrompt}
                onChange={(e) => setPhotoPrompt(e.target.value)}
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => triggerPhotoRegenerate()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {photoBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>{photoBusy ? "Generating…" : "Regenerate Photo"}</span>
              </button>
              <button
                type="button"
                onClick={() => setPhotoApplied(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#4361EE]"
              >
                {photoApplied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Applied to Article</span>
                  </>
                ) : (
                  <span>Apply to Article</span>
                )}
              </button>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Dedicated Cloudflare Workers AI Photography
              </p>
              <p className="leading-relaxed">
                Generate bespoke section photos without stock-photo watermarks, complete with auto-scored WCAG alt text and 1-click insertion into any H2 section.
              </p>
            </div>
          </div>
        ) : (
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
        )}

        {/* RIGHT PREVIEW CANVAS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-[#080D1A] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              <Layers className="h-3.5 w-3.5 text-[#5271FF]" />
              {mode === "ai-photo" ? photoEngine : activeModeMeta.tag}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Alt Score 100/100
            </span>
          </div>

          {mode === "ai-photo" ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#090E1A] shadow-lg dark:border-slate-800">
              <RealisticPhotoScene preset={activePhotoPreset} />
              {photoBusy && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#090E1A]/85 backdrop-blur-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-[#5271FF]" />
                  <p className="text-xs font-bold text-white">
                    Rendering 1152×640 widescreen photo…
                  </p>
                  <p className="text-[11px] text-slate-400">{photoEngine}</p>
                </div>
              )}
            </div>
          ) : mode === "banner" ? (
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
