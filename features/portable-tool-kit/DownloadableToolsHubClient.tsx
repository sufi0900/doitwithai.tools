"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  KeyRound,
  Palette,
  Search,
  Wand2,
} from "lucide-react";
import {
  categories,
  tools,
  type CatalogTool,
} from "@/features/tool-catalog/catalog";
import {
  ACCENT_PRESETS,
  PortableToolModal,
  doesToolUseAiApi,
  downloadToolZipPackage,
} from "./PortableToolHeroBar";
import ToolRunOverlay, {
  paintToolFeedback,
} from "@/features/tool-ui/ToolRunOverlay";

export default function DownloadableToolsHubClient() {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [exportBrand, setExportBrand] = useState("DoItWithAI.tools");
  // Strictly controls the exported/downloaded tool's accent color—never mutates page UI chrome.
  const [exportAccent, setExportAccent] = useState("#5271FF");
  const [activeModalTool, setActiveModalTool] = useState<CatalogTool | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const customColorInputRef = useRef<HTMLInputElement>(null);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (t.slug === "downloadable-ai-tools") return false;
      const matchesCat =
        selectedCat === "all" || t.categories.includes(selectedCat);
      const matchesQuery =
        !q ||
        `${t.name} ${t.shortDescription} ${t.description} ${t.tags.join(" ")}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, selectedCat]);

  async function quickDownloadZip(tool: CatalogTool) {
    setBusy(true);
    try {
      await paintToolFeedback(350);
      await downloadToolZipPackage(
        tool,
        tool.name,
        exportBrand,
        exportAccent,
        "dark",
      );
    } catch (err) {
      console.error("Failed to generate zip package:", err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <ToolRunOverlay
        active={busy}
        title="Generating Unified ZIP Package"
        description="Bundling Standalone PC Desktop App, Offline & Online Cloud API support, User Manual, React Component, and Vibe-Coding Prompts into one single .zip file."
      />

      {/* Clean Control Bar (Website UI stays consistent Brand Blue; Export Color applies strictly to downloads) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-6">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label
              htmlFor="portable-search"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Search {filteredTools.length} Portable Tools
            </label>
            <div className="relative mt-1.5">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="portable-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by tool name, task, or keyword..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700/90 dark:bg-[#0B101D] dark:text-white"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="global-brand-input"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Export Brand Label
            </label>
            <input
              id="global-brand-input"
              type="text"
              value={exportBrand}
              onChange={(e) => setExportBrand(e.target.value)}
              placeholder="YourBrand.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700/90 dark:bg-[#0B101D] dark:text-white"
            />
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Exported Tool Accent Color
              </label>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: exportAccent }}
                />
                {exportAccent.toUpperCase()} · applies inside downloads
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((preset) => {
                const selected =
                  exportAccent.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setExportAccent(preset.hex)}
                    title={preset.label}
                    aria-label={`Select exported tool accent color ${preset.label}`}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      selected
                        ? "scale-110 border-slate-900 ring-2 ring-slate-400/40 dark:border-white"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}

              <button
                type="button"
                onClick={() => customColorInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-[#0B101D] dark:text-slate-200 dark:hover:border-slate-500"
              >
                <Palette size={13} className="text-slate-500 dark:text-slate-400" />
                <span>Custom</span>
              </button>
              <input
                ref={customColorInputRef}
                type="color"
                value={exportAccent}
                onChange={(e) => setExportAccent(e.target.value)}
                aria-label="Open custom exported tool color picker"
                className="sr-only"
              />
            </div>
          </div>
        </div>

        {/* Quiet API Note */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300">
          <KeyRound size={14} className="mt-0.5 shrink-0 text-[#5271FF]" />
          <span>
            <strong className="text-slate-900 dark:text-white">
              Default Cloud API + BYOK Included:
            </strong>{" "}
            Downloaded AI tools work immediately online via our default Cloud
            API, or switch permanently to your own Gemini / OpenAI key inside
            the built-in BYOK drawer.
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedCat === "all"
                  ? "bg-[#5271FF] text-white shadow-xs"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
              }`}
            >
              All Tools ({tools.length - 1})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCat === cat.slug
                    ? "bg-[#5271FF] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <Link
            href="/do-it-ai"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A6CF7] transition hover:text-[#3B5BE8] dark:text-[#93B4FF]"
          >
            <span>Open Full Dashboard</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Responsive Vercel/Linear-Style Tool Cards Grid */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredTools.map((tool) => {
          const usesAi = doesToolUseAiApi(tool.slug);
          const categoryLabel =
            tool.categories[0]?.replace(/-/g, " ") || "AI SEO";

          return (
            <article
              key={tool.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div>
                {/* Top Metadata Row */}
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600 dark:border-slate-700/80 dark:bg-[#0B101D] dark:text-slate-300">
                    <Cpu size={11} className="text-[#5271FF]" />
                    {usesAi ? "Cloud + BYOK" : "Local Engine"}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="transition hover:text-[#5271FF] dark:hover:text-[#93B4FF]"
                  >
                    {tool.name}
                  </Link>
                </h3>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.shortDescription || tool.description}
                </p>

                {/* Compact Export Package Preview Bar (Shows Export Theme Color Without Mutating Page UI) */}
                <button
                  type="button"
                  onClick={() => setActiveModalTool(tool)}
                  className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 py-2 text-left transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#0B101D]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileCode2
                      size={14}
                      className="shrink-0 text-slate-400 dark:text-slate-500"
                    />
                    <span className="truncate font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {tool.slug}.html
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: exportAccent }}
                      title={`Export accent: ${exportAccent}`}
                    />
                    <span className="max-w-[92px] truncate text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                      {exportBrand || "YourBrand"}
                    </span>
                  </div>
                </button>
              </div>

              {/* Clean Single-Line Action Bar + Subtle Footer Links */}
              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void quickDownloadZip(tool)}
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#5271FF] px-3 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#4361EE]"
                  >
                    <Download size={13} />
                    Download .ZIP
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModalTool(tool)}
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
                  >
                    <Code2 size={13} />
                    Customize
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="inline-flex items-center gap-1 transition hover:text-[#5271FF] dark:hover:text-[#93B4FF]"
                  >
                    Open Online <ExternalLink size={11} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveModalTool(tool)}
                    className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
                  >
                    <BookOpen size={11} />
                    Manual
                  </button>
                  <Link
                    href={`/do-it-ai?tool=${tool.slug}`}
                    className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
                  >
                    <Wand2 size={11} />
                    Do It AI
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {activeModalTool && (
        <PortableToolModal
          tool={activeModalTool}
          open={Boolean(activeModalTool)}
          onClose={() => setActiveModalTool(null)}
          initialAccent={exportAccent}
          initialBrand={exportBrand}
        />
      )}
    </div>
  );
}
