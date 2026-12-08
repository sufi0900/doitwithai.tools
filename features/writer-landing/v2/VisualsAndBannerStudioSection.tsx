"use client";

import React, { useState } from "react";
import { Check, Image as ImageIcon, Layers, Palette, Sparkles } from "lucide-react";

const ACCENTS = [
  { id: "indigo", name: "Brand Indigo", hex: "#6366f1", soft: "rgba(99, 102, 241, 0.28)" },
  { id: "emerald", name: "Emerald", hex: "#10b981", soft: "rgba(16, 185, 129, 0.26)" },
  { id: "violet", name: "Electric Violet", hex: "#8b5cf6", soft: "rgba(139, 92, 246, 0.28)" },
  { id: "rose", name: "Coral Rose", hex: "#f43f5e", soft: "rgba(244, 63, 94, 0.24)" },
];

type VisualMode = "banner" | "infographic";
type BannerStyle = "mesh" | "editorial";

export function VisualsAndBannerStudioSection() {
  const [mode, setMode] = useState<VisualMode>("banner");
  const [bannerStyle, setBannerStyle] = useState<BannerStyle>("mesh");
  const [accentId, setAccentId] = useState<string>("indigo");

  const accent = ACCENTS.find((a) => a.id === accentId) ?? ACCENTS[0];

  return (
    <section
      aria-labelledby="visuals-studio-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <ImageIcon className="h-3.5 w-3.5" />
            Built-In Visual Engine
          </span>
          <h2
            id="visuals-studio-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Inline SVG infographics &amp; 1200×630 Discover banners—zero garbled AI text
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Most AI writers leave you hunting for stock images or fixing misspelled AI graphics.
            Studio generates crisp, brand-accented SVG section visuals and Google Discover-ready
            featured covers natively inside your article.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex rounded-xl border border-white/10 bg-[#070b16] p-1">
          <button
            type="button"
            onClick={() => setMode("banner")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === "banner"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            1200×630 Banner Studio
          </button>
          <button
            type="button"
            onClick={() => setMode("infographic")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === "infographic"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Inline Section SVG
          </button>
        </div>
      </div>

      {mode === "banner" ? (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Interactive Controls */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0e1529] p-4">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Template Layout
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {[
                    { id: "mesh" as const, label: "Signature Mesh" },
                    { id: "editorial" as const, label: "Editorial Classic" },
                  ].map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setBannerStyle(tpl.id)}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                        bannerStyle === tpl.id
                          ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Brand Accent Color
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ACCENTS.map((swatch) => {
                    const selected = swatch.id === accentId;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setAccentId(swatch.id)}
                        aria-label={`Select ${swatch.name}`}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                          selected ? "scale-110 border-white" : "border-white/15 hover:scale-105"
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {selected && <Check className="h-4 w-4 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#080d1a] p-3 text-[11px] text-slate-400">
              Exports as crisp <strong className="text-slate-200">1200×630 PNG</strong> sized for
              Google Discover, Open Graph, and LinkedIn previews.
            </div>
          </div>

          {/* Live 1200x630 Banner Preview */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#070b16] p-4 sm:p-5">
            <div
              className="relative flex aspect-[1200/630] w-full flex-col justify-between overflow-hidden rounded-xl border border-white/10 p-6 sm:p-8 transition-all duration-300"
              style={{
                background:
                  bannerStyle === "mesh"
                    ? `radial-gradient(circle at 82% 20%, ${accent.soft}, transparent 55%), radial-gradient(circle at 12% 85%, rgba(99,102,241,0.16), transparent 50%), #090e1c`
                    : `linear-gradient(135deg, #0b1122 0%, #111827 100%)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: accent.hex }}
                >
                  <Sparkles className="h-3 w-3" />
                  2026 Playbook
                </span>
                <span className="font-mono text-[11px] text-slate-400">1200 × 630 · OG / Discover</span>
              </div>

              <div className={bannerStyle === "editorial" ? "max-w-lg border-l-4 pl-5" : "max-w-xl"} style={bannerStyle === "editorial" ? { borderColor: accent.hex } : undefined}>
                <h3 className="text-xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                  The Complete SEO &amp; AI Search Content Architecture Guide
                </h3>
                <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                  Live SERP briefs, Brand DNA grounding, and verified internal linking in one workflow.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-300">
                <span className="font-semibold text-white">acme-saas.io</span>
                <span className="text-slate-400">8 min read · Verified Research</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Mode B: Inline Section Infographic Showcase */
        <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#070b16] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-indigo-300">
                Embedded Section Diagram · Clean Vector SVG
              </span>
              <h3 className="text-sm font-bold text-white sm:text-base">
                How Answer-First Structure Boosts AI Citation Eligibility
              </h3>
            </div>
            <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
              Auto-placed in draft
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
            {[
              { n: "01", title: "H2 Question", desc: "Mirrors exact People Also Ask phrasing", badge: "Intent Match" },
              { n: "02", title: "45-Word Lead", desc: "Direct, extractable answer with zero fluff", badge: "AI Snippet" },
              { n: "03", title: "Proof & Table", desc: "Concrete metrics & scannable comparison", badge: "E-E-A-T" },
              { n: "04", title: "Cluster Link", desc: "Contextual anchor to live sitemap URL", badge: "Authority" },
            ].map((card) => (
              <div
                key={card.n}
                className="rounded-xl border border-indigo-400/20 bg-[#0d1428] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-300">{card.n}</span>
                  <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                    {card.badge}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-bold text-white">{card.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
