"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Loader2,
  MousePointerClick,
  Palette,
  RotateCcw,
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

type SimPhase = "click" | "typing" | "generating" | "replaced";

const MODE_OPTIONS: Array<{ id: ShowcaseMode; label: string; tag: string }> = [
  { id: "ai-photo", label: "Realistic AI Photos", tag: "Workers AI · Live In-Article Photo Simulation" },
  { id: "pipeline-flow", label: "Process Flow", tag: "Inline SVG · Step Workflow" },
  { id: "funnel-stages", label: "Funnel Stages", tag: "Inline SVG · Tutorial Funnel" },
  { id: "comparison", label: "Comparison Grid", tag: "Inline SVG · Side-by-Side" },
  { id: "checklist", label: "Best Practices", tag: "Inline SVG · Pitfalls & QA" },
  { id: "banner", label: "1200×630 Banner", tag: "Featured Cover · Discover PNG" },
];

const SIM_PROMPT =
  "Minimalist dark-mode developer workstation with ultrawide code monitor, warm desk lamp, shallow depth of field, 35mm photography";

/**
 * Drop your real Leonardo Lucid Origin widescreen photo at:
 *   /images/writer-landing/ai-photo-studio-result.jpg
 * (same Cloudflare R2 / public folder as built-for-agencies.jpg).
 * Until uploaded, the crisp fallback studio scene renders seamlessly with zero broken images.
 */
const REALISTIC_PHOTO_SRC = "/images/writer-landing/ai-photo-studio-result.jpg";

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
      aria-label="Realistic AI generated developer workstation photo"
    >
      <defs>
        <linearGradient id="studioSimBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090E1A" />
          <stop offset="55%" stopColor="#121C30" />
          <stop offset="100%" stopColor="#080C14" />
        </linearGradient>
        <radialGradient id="studioSimLamp" cx="74%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="studioSimScreen" cx="48%" cy="45%" r="42%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1152" height="640" fill="url(#studioSimBg)" />
      <rect x="44" y="34" width="220" height="420" rx="12" fill="#1E293B" opacity="0.32" />
      <rect x="284" y="34" width="180" height="420" rx="12" fill="#1E293B" opacity="0.22" />
      <rect width="1152" height="640" fill="url(#studioSimLamp)" />
      <rect width="1152" height="640" fill="url(#studioSimScreen)" />
      <circle cx="826" cy="296" r="46" fill="none" stroke="#F59E0B" strokeWidth="10" opacity="0.72" />
      <circle cx="826" cy="296" r="24" fill="#F59E0B" opacity="0.28" />
      <polygon points="0,505 1152,478 1152,640 0,640" fill="#1C2331" />
      <polygon points="210,536 860,518 910,606 165,618" fill="#0B101B" opacity="0.92" />
      <rect x="525" y="422" width="46" height="96" rx="4" fill="#1E293B" />
      <polygon points="445,518 652,512 670,528 426,534" fill="#334155" />
      <rect x="256" y="138" width="590" height="296" rx="14" fill="#060911" stroke="#334155" strokeWidth="4" />
      <rect x="272" y="154" width="558" height="264" rx="6" fill="#0B1324" />
      <rect x="272" y="154" width="118" height="264" fill="#0F172A" />
      <circle cx="292" cy="172" r="4" fill="#EF4444" />
      <circle cx="306" cy="172" r="4" fill="#F59E0B" />
      <circle cx="320" cy="172" r="4" fill="#10B981" />
      {[188, 208, 228, 248, 272, 292, 312, 336, 356].map((y, idx) => (
        <rect
          key={y}
          x="412"
          y={y}
          width={90 + ((idx * 47) % 210)}
          height="7"
          rx="3.5"
          fill={idx % 3 === 0 ? "#38BDF8" : idx % 3 === 1 ? "#E2E8F0" : "#64748B"}
          opacity={idx % 3 === 0 ? 0.85 : 0.65}
        />
      ))}
      <polygon points="392,554 686,544 700,582 378,592" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
      <ellipse cx="764" cy="560" rx="28" ry="15" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
    </svg>
  );
}

const SIM_STEPS: Array<{ id: SimPhase; label: string; detail: string }> = [
  { id: "click", label: "1. Click any blog image", detail: "Select a placeholder or existing visual inside your draft" },
  { id: "typing", label: "2. Prompt the Photo Engine", detail: "Describe the exact realistic scene you want for that H2" },
  { id: "generating", label: "3. Workers AI renders HD", detail: "Leonardo Lucid Origin renders a 1152×640 widescreen photo" },
  { id: "replaced", label: "4. Replaced in article", detail: "Swapped inline with auto-scored WCAG alt text" },
];

export function VisualsAndBannerStudioSection() {
  const [mode, setMode] = useState<ShowcaseMode>("ai-photo");
  const [paletteId, setPaletteId] = useState<BlogInfographicConfig["paletteId"]>("blue-trust");
  const [headline, setHeadline] = useState("Setting Up Your AI Meta Description Workflow");
  const [subtitle, setSubtitle] = useState(
    "Structured page context, live SERP pixel limits, and verifiable citations in one pass",
  );
  const [bannerStyle, setBannerStyle] = useState<FeaturedBannerStyleId>("signature-mesh");

  // Animated Blog-to-Photo Simulation state
  const [simPhase, setSimPhase] = useState<SimPhase>("click");
  const [typedChars, setTypedChars] = useState(0);
  const [simCycle, setSimCycle] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (mode !== "ai-photo") return;
    let cancelled = false;
    const timers: number[] = [];

    const runSequence = () => {
      if (cancelled) return;
      setSimPhase("click");
      setTypedChars(0);

      // Step 2: Begin typing prompt after 1.3s
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setSimPhase("typing");
          const stepMs = 26;
          for (let i = 1; i <= SIM_PROMPT.length; i++) {
            timers.push(
              window.setTimeout(() => {
                if (!cancelled) setTypedChars(i);
              }, i * stepMs),
            );
          }

          // Step 3: Neural generating spinner
          const typingDuration = SIM_PROMPT.length * stepMs + 450;
          timers.push(
            window.setTimeout(() => {
              if (cancelled) return;
              setSimPhase("generating");

              // Step 4: Replace image in blog article
              timers.push(
                window.setTimeout(() => {
                  if (cancelled) return;
                  setSimPhase("replaced");

                  // Hold finished image for 4.2s then loop smoothly
                  timers.push(
                    window.setTimeout(() => {
                      if (!cancelled) setSimCycle((c) => c + 1);
                    }, 4200),
                  );
                }, 1700),
              );
            }, typingDuration),
          );
        }, 1300),
      );
    };

    runSequence();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [mode, simCycle]);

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
            Click any image inside your blog draft, prompt our Cloudflare Workers AI
            photo engine (Leonardo Lucid Origin), and watch it replace inline—or
            switch to crisp editable SVG infographics and 1200×630 featured covers.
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
        {/* LEFT PANEL */}
        {mode === "ai-photo" ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Camera className="h-3.5 w-3.5 text-[#5271FF]" />
                In-Article AI Photo Workflow
              </span>
              <button
                type="button"
                onClick={() => setSimCycle((c) => c + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
            </div>

            {/* Live 4-Step Motion Tracker */}
            <ol className="space-y-2.5">
              {SIM_STEPS.map((step) => {
                const order: SimPhase[] = ["click", "typing", "generating", "replaced"];
                const currentIdx = order.indexOf(simPhase);
                const stepIdx = order.indexOf(step.id);
                const isActive = step.id === simPhase;
                const isDone = stepIdx < currentIdx || (simPhase === "replaced" && step.id === "replaced");
                return (
                  <li
                    key={step.id}
                    className={`rounded-xl border px-3.5 py-2.5 transition ${
                      isActive
                        ? "border-[#5271FF] bg-white shadow-xs dark:border-[#5271FF]/70 dark:bg-[#111B33]"
                        : isDone
                          ? "border-slate-200/80 bg-white/80 dark:border-slate-800 dark:bg-[#0F172A]/70"
                          : "border-slate-200/60 bg-transparent opacity-65 dark:border-slate-800/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {step.label}
                      </span>
                      {isActive && step.id === "generating" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5271FF]" />
                      ) : isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : isActive ? (
                        <span className="h-2 w-2 rounded-full bg-[#5271FF]" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                      {step.detail}
                    </p>
                  </li>
                );
              })}
            </ol>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                Engine: Leonardo Lucid Origin (1152×640 Widescreen)
              </p>
              <p className="mt-1 leading-relaxed">
                Runs on dedicated Cloudflare Workers AI—zero stock watermarks, instant regeneration, and automatic WCAG alt text scoring.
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
              {activeModeMeta.tag}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Alt Score 100/100
            </span>
          </div>

          {mode === "ai-photo" ? (
            /* LIVE ANIMATED BLOG ARTICLE EDITOR SIMULATION */
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-[#0E1525]">
              {/* Mock Editor Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5 text-[11px] dark:border-slate-800 dark:bg-[#0A101D]">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Editor · How to Build a Modern Developer SEO Workflow
                </span>
                <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {simPhase === "replaced" ? "Image Applied ✓" : "Section 2 of 5"}
                </span>
              </div>

              <div className="space-y-3.5 p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                    2. Setting Up a Distraction-Free Editorial Environment
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    High-authority technical articles pair clear step-by-step code
                    examples with bespoke visual proof rather than generic stock
                    photos.
                  </p>
                </div>

                {/* Inline Blog Image Slot That Transforms Live */}
                <div
                  className={`relative aspect-[16/9] w-full overflow-hidden rounded-xl border-2 transition-all duration-500 ${
                    simPhase === "click"
                      ? "border-[#5271FF] ring-4 ring-[#5271FF]/20"
                      : simPhase === "replaced"
                        ? "border-emerald-500/60"
                        : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {simPhase === "replaced" ? (
                    !imgFailed ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={REALISTIC_PHOTO_SRC}
                        alt="AI generated developer workstation photo"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover transition-opacity duration-500"
                      />
                    ) : (
                      <FallbackStudioPhotoSvg />
                    )
                  ) : (
                    /* Initial Generic Placeholder Image Inside Blog */
                    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400 dark:bg-[#0B1120] dark:text-slate-500">
                      <ImageIcon className="h-9 w-9 opacity-60" />
                      <p className="mt-2 text-xs font-semibold">
                        Draft Section Image Slot
                      </p>
                      <p className="text-[11px] opacity-75">
                        Click to replace with AI Photo Studio
                      </p>
                    </div>
                  )}

                  {/* Step 1: Animated Cursor Clicking the Image */}
                  {simPhase === "click" && (
                    <div className="absolute right-6 bottom-5 inline-flex items-center gap-1.5 rounded-full bg-[#5271FF] px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
                      <MousePointerClick className="h-3.5 w-3.5" />
                      <span>Click to Replace with AI Photo</span>
                    </div>
                  )}

                  {/* Step 3: Neural Generating Spinner Overlay */}
                  {simPhase === "generating" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#090E1A]/85 px-6 text-center backdrop-blur-xs">
                      <Loader2 className="h-7 w-7 animate-spin text-[#5271FF]" />
                      <p className="text-xs font-bold text-white">
                        Generating realistic photo via Leonardo Lucid Origin…
                      </p>
                      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full w-3/4 animate-pulse rounded-full bg-[#5271FF]" />
                      </div>
                    </div>
                  )}

                  {/* Step 4: Applied Badge */}
                  {simPhase === "replaced" && (
                    <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[10.5px] font-bold text-emerald-300 backdrop-blur-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Replaced in Article · 1152×640</span>
                    </div>
                  )}
                </div>

                {/* Step 2 & 3: Inline AI Photo Prompt Bar Appearing Under Image */}
                <div
                  className={`rounded-xl border p-3 transition-all duration-300 ${
                    simPhase === "typing" || simPhase === "generating"
                      ? "border-[#5271FF]/50 bg-[#5271FF]/[0.05] dark:bg-[#5271FF]/[0.1]"
                      : "border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0A101D]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10.5px] font-bold">
                    <span className="text-[#4A6CF7] dark:text-[#93B4FF]">
                      AI Photo Prompt · Leonardo Lucid Origin
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {simPhase === "typing"
                        ? "Typing…"
                        : simPhase === "generating"
                          ? "Rendering…"
                          : simPhase === "replaced"
                            ? "Applied ✓"
                            : "Ready"}
                    </span>
                  </div>
                  <p className="mt-1.5 min-h-[34px] font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">
                    {simPhase === "click"
                      ? "Waiting for prompt…"
                      : SIM_PROMPT.slice(
                          0,
                          simPhase === "typing" ? typedChars : SIM_PROMPT.length,
                        )}
                    {simPhase === "typing" && (
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#5271FF] align-middle" />
                    )}
                  </p>
                </div>
              </div>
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
