"use client";

import React, { useState } from "react";
import { Download, Image as ImageIcon, Layers, Sparkles } from "lucide-react";

type ShowcaseVisualMode = "hybrid-infographic" | "featured-banner" | "editorial-photo";

export function HybridVisualShowcaseV2({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<ShowcaseVisualMode>("hybrid-infographic");

  return (
    <section
      data-testid="hybrid-visual-showcase-v2"
      className={`rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 sm:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
            BUILT-IN HYBRID AI VISUAL ENGINE
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Magazine-grade AI visuals with 0% garbled text
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Generate art-directed editorial backdrops directly inside the Editor or Visuals tab, pair them with crisp editable HTML/SVG typography, and export a flattened 1200×630 PNG in one click.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs dark:border-white/10 dark:bg-[#101319]">
          {(
            [
              ["hybrid-infographic", "Hybrid Infographic"],
              ["featured-banner", "AI Featured Banner"],
              ["editorial-photo", "Editorial Photo"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-md px-3 py-1.5 font-semibold transition ${
                mode === id
                  ? "bg-[#3B5BDB] text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Visual Frame */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#161D35] via-[#121622] to-[#0E2429] text-white shadow-lg">
        <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5BDB]/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#93C5FD]">
              <Sparkles className="h-3 w-3" aria-hidden />
              {mode === "hybrid-infographic"
                ? "HYBRID AI INFOGRAPHIC · EDITABLE COPY"
                : mode === "featured-banner"
                  ? "AI FEATURED BANNER · 1200×630 PNG"
                  : "EDITORIAL PHOTO · ZERO TEXT OVERLAY"}
            </span>

            {mode === "editorial-photo" ? (
              <div className="mt-4 space-y-2">
                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Clean Art-Directed Editorial Backdrop
                </h3>
                <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Prompted automatically from your H1 and section context with strict no-text, no-watermark guardrails and WCAG alt text attached.
                </p>
              </div>
            ) : (
              <>
                <h3 className="mt-3 text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  What Is AI SEO? Core Technologies &amp; Workflow Guide
                </h3>
                {mode === "featured-banner" ? (
                  <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    Structure semantic briefs, live NLP scoring, and citation-ready answer blocks in one publishing workspace.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5 text-xs sm:text-sm">
                    {[
                      "Optimize H2 openings with 45-word Answer-First summaries",
                      "Embed original data, benchmarks, and verifiable source links",
                      "Connect Article + FAQPage JSON-LD for machine readability",
                      "Export flattened 1200×630 PNG visuals directly from the browser",
                    ].map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-slate-100">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#3B5BDB]/40 text-[10px] font-bold text-[#93C5FD]">
                          0{idx + 1}
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-black/30 p-5 backdrop-blur-xs">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <ImageIcon className="h-3.5 w-3.5 text-[#7892FF]" aria-hidden />
                  Export Telemetry
                </span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  1200 × 630 px
                </span>
              </div>
              <div className="mt-4 space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                  <span>Typography Layer</span>
                  <span className="font-semibold text-white">100% Editable</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                  <span>WCAG Alt Text</span>
                  <span className="font-semibold text-emerald-300">Auto-Generated</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Original Coded Visual</span>
                  <span className="font-semibold text-white">1-Click Restore</span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400">
                <Download className="h-3.5 w-3.5 text-[#7892FF]" aria-hidden />
                <span>Client-side Canvas PNG export · Zero server CPU cost</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step Hybrid Pipeline Strip */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            step: "Step 1",
            title: "AI Art Director",
            body: "Turns your article context into a high-craft photography prompt with clean negative space.",
          },
          {
            step: "Step 2",
            title: "Cloudflare Edge Visuals",
            body: "Renders clean widescreen artwork without garbled AI text inside pixels.",
          },
          {
            step: "Step 3",
            title: "Crisp Typography Export",
            body: "Composites editable headlines and numbered steps into a 1200×630 PNG.",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
              <Layers className="h-3.5 w-3.5" aria-hidden />
              {item.step}
            </div>
            <div className="mt-1.5 text-sm font-bold">{item.title}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
