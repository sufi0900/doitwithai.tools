"use client";

import React from "react";
import { Globe, Monitor, Search, Smartphone, Sparkles } from "lucide-react";

interface SimulatorMetaSerpTabProps {
  metaTitle: string;
  setMetaTitle: (val: string) => void;
  metaDesc: string;
  setMetaDesc: (val: string) => void;
  metaSlug: string;
  setMetaSlug: (val: string) => void;
  serpMode: "desktop" | "mobile" | "ai";
  setSerpMode: (val: "desktop" | "mobile" | "ai") => void;
  aiEngine: "aio" | "perplexity" | "chatgpt";
  setAiEngine: (val: "aio" | "perplexity" | "chatgpt") => void;
  titlePx: number;
  descPx: number;
}

export function SimulatorMetaSerpTab({
  metaTitle,
  setMetaTitle,
  metaDesc,
  setMetaDesc,
  metaSlug,
  setMetaSlug,
  serpMode,
  setSerpMode,
  aiEngine,
  setAiEngine,
  titlePx,
  descPx,
}: SimulatorMetaSerpTabProps) {
  const breadcrumbSlug = metaSlug.replace(/\//g, " › ");

  return (
    <div className="grid h-full grid-cols-1 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800 md:grid-cols-[340px_1fr] md:divide-x md:divide-y-0">
      <div className="flex flex-col justify-between p-5">
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <label htmlFor="sim-meta-title">Meta Title</label>
              <span className={titlePx > 600 ? "text-rose-600" : "text-emerald-600"}>
                {metaTitle.length} chars · {titlePx}/600px
              </span>
            </div>
            <input
              id="sim-meta-title"
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <label htmlFor="sim-meta-desc">Meta Description</label>
              <span className={descPx > 920 ? "text-rose-600" : "text-emerald-600"}>
                {metaDesc.length} chars · {descPx}/920px
              </span>
            </div>
            <textarea
              id="sim-meta-desc"
              rows={4}
              value={metaDesc}
              onChange={(e) => setMetaDesc(e.target.value)}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="sim-meta-slug"
              className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
            >
              Canonical Slug
            </label>
            <input
              id="sim-meta-slug"
              type="text"
              value={metaSlug}
              onChange={(e) => setMetaSlug(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live SERP Truncation Guard
          </p>
          <div className="mt-2.5 space-y-2 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Desktop Snippet</span>
              <span
                className={`font-bold ${
                  descPx > 920 ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {descPx > 920 ? "Truncated (>920px)" : "Fits 920px ✓"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Mobile Snippet</span>
              <span
                className={`font-bold ${
                  descPx > 680 ? "text-amber-500" : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {descPx > 680 ? "Wraps past 680px" : "Fits 680px ✓"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col bg-slate-50/70 p-5 dark:bg-[#0D1526]/70 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {(
              [
                { id: "desktop", label: "Desktop", icon: Monitor },
                { id: "mobile", label: "Mobile", icon: Smartphone },
                { id: "ai", label: "AI Citations", icon: Sparkles },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSerpMode(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    serpMode === m.id
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <Icon size={13} />
                  {m.label}
                </button>
              );
            })}
          </div>

          {serpMode === "ai" && (
            <div className="flex gap-1.5">
              {(
                [
                  ["aio", "AI Overview"],
                  ["perplexity", "Perplexity"],
                  ["chatgpt", "ChatGPT"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAiEngine(id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    aiEngine === id
                      ? "bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* DESKTOP GOOGLE SERP PREVIEW */}
        {serpMode === "desktop" && (
          <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-[#0B1222]">
            <div className="border-b border-slate-200/90 bg-slate-50/70 px-5 pt-4 dark:border-slate-800 dark:bg-[#0F172A]/85">
              <div className="flex items-center gap-3.5">
                <span className="select-none text-base font-extrabold tracking-tight">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </span>
                <div className="flex flex-1 items-center justify-between rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-700 shadow-xs dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200">
                  <span className="truncate font-medium">
                    how to write perfect meta descriptions with ai
                  </span>
                  <Search size={14} className="ml-2 shrink-0 text-[#4285F4]" />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="border-b-2 border-[#4285F4] pb-2 font-bold text-[#4285F4]">
                  All
                </span>
                <span className="pb-2">AI Mode</span>
                <span className="pb-2">Images</span>
                <span className="pb-2">Videos</span>
                <span className="pb-2">News</span>
              </div>
            </div>

            <div className="flex-1 p-5">
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                About 4,820,000 results (0.31 seconds)
              </p>

              <div className="mt-4 max-w-[560px]">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#5271FF] text-[11.5px] font-extrabold text-white">
                    YB
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="font-bold text-slate-900 dark:text-white">YourBrand</p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      https://yourbrand.com &rsaquo; {breadcrumbSlug}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[17px] font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                  {metaTitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {metaDesc}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#1a0dab] dark:text-[#8ab4f8]">
                  <span className="hover:underline">Pixel Width Table</span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="hover:underline">3-Step CTR Formula</span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="hover:underline">FAQ &amp; Schema</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MOBILE REALISTIC SMARTPHONE DEVICE MOCKUP */}
        {serpMode === "mobile" && (
          <div className="mt-4 flex flex-1 items-center justify-center">
            <div className="relative w-[304px] overflow-hidden rounded-[36px] border-[6px] border-slate-800 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/10 dark:border-slate-700 dark:bg-[#0B1222] dark:ring-white/10">
              <div className="flex items-center justify-between bg-slate-50 px-5 pb-2 pt-2.5 text-[11.5px] font-bold text-slate-800 dark:bg-[#0F172A] dark:text-slate-200">
                <span>9:41</span>
                <span className="h-4 w-20 rounded-full bg-slate-900 dark:bg-black" />
                <span className="flex items-center gap-1">
                  <span>5G</span>
                  <span className="inline-block h-2.5 w-4 rounded-[3px] border border-current p-[1px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-current" />
                  </span>
                </span>
              </div>

              <div className="border-b border-slate-200/80 bg-slate-50/70 px-3.5 pb-2 pt-1.5 dark:border-slate-800 dark:bg-[#0F172A]/80">
                <div className="text-center text-sm font-extrabold tracking-tight">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-700 shadow-xs dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200">
                  <Search size={12} className="shrink-0 text-[#4285F4]" />
                  <span className="truncate">meta descriptions with ai</span>
                </div>
                <div className="mt-2 flex items-center gap-3.5 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="border-b-2 border-[#4285F4] pb-1 font-bold text-[#4285F4]">
                    All
                  </span>
                  <span className="pb-1">AI Mode</span>
                  <span className="pb-1">Images</span>
                  <span className="pb-1">Videos</span>
                </div>
              </div>

              <div className="space-y-3 p-3.5">
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-[#111B33]">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#5271FF] text-[8.5px] font-extrabold text-white">
                      YB
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="font-bold text-slate-900 dark:text-white">YourBrand</p>
                      <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                        https://yourbrand.com/{metaSlug}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[13.5px] font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                    {metaTitle}
                  </p>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {metaDesc}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/60 bg-slate-50/70 p-2.5 opacity-60 dark:border-slate-800/70 dark:bg-slate-900/40">
                  <div className="h-2 w-24 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <div className="mt-2 h-2.5 w-48 rounded-full bg-[#5271FF]/35" />
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>

              <div className="flex justify-center pb-2.5 pt-1">
                <span className="h-1 w-24 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
            </div>
          </div>
        )}

        {/* AI CITATIONS MODE */}
        {serpMode === "ai" && (
          <div className="mt-5 flex flex-1 flex-col justify-between rounded-2xl border border-[#5271FF]/35 bg-white p-5 shadow-md dark:bg-[#0B1222]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                {aiEngine === "aio"
                  ? "Google AI Overview Citation"
                  : aiEngine === "perplexity"
                    ? "Perplexity Source Grounding"
                    : "ChatGPT Search Reference"}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                According to <strong>YourBrand</strong>, keeping meta descriptions under 920px on
                desktop and 680px on mobile while leading with search intent lifts organic
                click-through rate without truncation.
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Pairing a direct 40-word lead under each H2 with valid FAQPage JSON-LD further
                increases citation share across AI search engines.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <Globe size={12} className="text-[#5271FF]" />
                yourbrand.com/{metaSlug}
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
                Primary Cited Source #1
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
