"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Image as ImageIcon, Layers, Palette, Sparkles } from "lucide-react";

const BRAND_ACCENTS = [
  { id: "blue", name: "Brand Blue", hex: "#5271FF", soft: "rgba(82, 113, 255, 0.2)" },
  { id: "emerald", name: "Emerald", hex: "#10B981", soft: "rgba(16, 185, 129, 0.2)" },
  { id: "sky", name: "Ocean Sky", hex: "#0EA5E9", soft: "rgba(14, 165, 233, 0.2)" },
  { id: "amber", name: "Warm Amber", hex: "#F59E0B", soft: "rgba(245, 158, 11, 0.2)" },
];

type InfographicTemplate = "process" | "comparison" | "best-practices" | "banner";

export function VisualsAndBannerStudioSection() {
  const [template, setTemplate] = useState<InfographicTemplate>("process");
  const [accentId, setAccentId] = useState<string>("blue");
  const [headline, setHeadline] = useState("Understanding the Role of AI in Meta Tag Optimization");
  const [point1, setPoint1] = useState("Live SERP & Pixel-Width Extraction");
  const [point2, setPoint2] = useState("Answer-First 45-Word H2 Leads");
  const [point3, setPoint3] = useState("Verified Sitemap Internal Links");

  const accent = BRAND_ACCENTS.find((a) => a.id === accentId) ?? BRAND_ACCENTS[0];

  return (
    <section
      aria-labelledby="visuals-studio-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <ImageIcon className="h-3.5 w-3.5" />
            Editable Infographic &amp; Banner Studio
          </span>
          <h2
            id="visuals-studio-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Customize inline article infographics &amp; 1200×630 covers live—zero blurry AI text
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Studio generates clean, editable section visuals directly from your article headings.
            Switch templates, edit the headline or points below, and export crisp SVG or 1200×630 PNG.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["process", "Process Flow"],
              ["comparison", "Comparison Grid"],
              ["best-practices", "Best Practices"],
              ["banner", "1200×630 Banner"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTemplate(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                template === id
                  ? "border-[#5271FF] bg-[#5271FF] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {id === "banner" ? <Palette className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Left: Live Editable Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B101D]">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Visual Headline (Editable)
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {template !== "banner" && (
            <div className="space-y-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Section Points (Editable)
              </span>
              <input
                type="text"
                value={point1}
                onChange={(e) => setPoint1(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
              <input
                type="text"
                value={point2}
                onChange={(e) => setPoint2(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
              <input
                type="text"
                value={point3}
                onChange={(e) => setPoint3(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
          )}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Brand Accent Swatch
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {BRAND_ACCENTS.map((swatch) => {
                const selected = swatch.id === accentId;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setAccentId(swatch.id)}
                    aria-label={`Select ${swatch.name}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                      selected
                        ? "scale-110 border-slate-900 dark:border-white"
                        : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {selected && <Check className="h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-400">
            Includes automatic <strong className="text-slate-900 dark:text-white">WCAG Alt Text</strong>,
            one-click <strong className="text-slate-900 dark:text-white">Insert in Article</strong>, and
            PNG/SVG download.
          </div>
        </div>

        {/* Right: Embedded Inside Article Context Preview */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              In-Article Visual Preview
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> Alt Score 100/100
            </span>
          </div>

          {template === "banner" ? (
            <div
              className="flex aspect-[1200/630] w-full flex-col justify-between overflow-hidden rounded-xl border border-white/15 p-6 text-white shadow-lg sm:p-8"
              style={{
                background: `radial-gradient(circle at 85% 18%, ${accent.soft}, transparent 52%), linear-gradient(135deg, ${accent.hex} 0%, #1E293B 100%)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider">
                  <Sparkles className="h-3 w-3" /> Tutorial · 2026
                </span>
                <span className="font-mono text-[10.5px] text-white/80">1200 × 630 PNG</span>
              </div>
              <h3 className="max-w-xl text-xl font-extrabold leading-tight sm:text-3xl">
                {headline}
              </h3>
              <div className="flex items-center justify-between border-t border-white/20 pt-3 text-[11px] text-white/85">
                <span className="font-bold">Do It With AI Tools</span>
                <span>WCAG &amp; Google Discover Ready</span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-[#111827]">
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <span
                  className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: accent.hex }}
                >
                  {template === "process"
                    ? "Step-by-Step Workflow"
                    : template === "comparison"
                      ? "Side-by-Side Comparison"
                      : "Best Practices Checklist"}
                </span>
                <h3 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                  {headline}
                </h3>
              </div>

              {template === "process" && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[point1, point2, point3].map((pt, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0B101D]"
                    >
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: accent.hex }}
                      >
                        {i + 1}
                      </span>
                      <p className="mt-2.5 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                        {pt}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {template === "comparison" && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B101D]">
                    <p className="text-[11px] font-bold uppercase text-slate-500">Manual Drafting</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <li>• Blank page guesswork</li>
                      <li>• Missing SERP pixel checks</li>
                      <li>• Forgotten internal links</li>
                    </ul>
                  </div>
                  <div
                    className="rounded-xl border p-4"
                    style={{ borderColor: accent.hex, backgroundColor: accent.soft }}
                  >
                    <p className="text-[11px] font-bold uppercase text-slate-900 dark:text-white">
                      Studio Workflow
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <li>✓ {point1}</li>
                      <li>✓ {point2}</li>
                      <li>✓ {point3}</li>
                    </ul>
                  </div>
                </div>
              )}

              {template === "best-practices" && (
                <div className="mt-4 space-y-2.5">
                  {[point1, point2, point3].map((pt, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-800 dark:bg-[#0B101D]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: accent.hex }} />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{pt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
