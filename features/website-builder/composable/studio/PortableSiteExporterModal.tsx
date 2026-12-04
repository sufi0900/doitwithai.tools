"use client";

import React, { useState, useMemo } from "react";
import {
  Code2,
  FileCode,
  FileJson,
  Copy,
  Check,
  X
} from "lucide-react";
import type { BlueprintPageSpec } from "../blueprints/pro-industry-blueprints-v4";
import {
  THEME_PRESETS_V4,
  getScopedCssVariablesV4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";

export function escapeHtmlV4(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates clean, deployable Next.js App Router + Tailwind v4 TypeScript source code
 * for the selected page using ComposableSiteThemeScope and V4_UNIFIED_BLOCK_REGISTRY.
 */
export function generateNextJsPageCodeV4(
  page: BlueprintPageSpec,
  presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "dark"
): string {
  const uniqueBlockTypes = Array.from(new Set(page.blocks.map((b) => b.type)));
  const blockListJsx = page.blocks
    .map((b) => {
      const propsJson = JSON.stringify(b.props, null, 6).replace(/\n/g, "\n      ");
      return `      <${b.type}\n        {...(${propsJson} as const)}\n        themePresetId="${presetId}"\n        themeMode="${mode}"\n      />`;
    })
    .join("\n\n");

  return `import React from "react";
import type { Metadata } from "next";
import {
  ComposableSiteThemeScope,
  V4_UNIFIED_BLOCK_REGISTRY
} from "@/features/website-builder/composable/v4-unified-extension";

const {
  ${uniqueBlockTypes.join(",\n  ")}
} = V4_UNIFIED_BLOCK_REGISTRY;

export const metadata: Metadata = {
  title: ${JSON.stringify(page.seoTitle || page.title)},
  description: ${JSON.stringify(page.seoDescription || "")},
  openGraph: {
    title: ${JSON.stringify(page.seoTitle || page.title)},
    description: ${JSON.stringify(page.seoDescription || "")},
    images: [{ url: "/og/default-1200x630.png", width: 1200, height: 630 }]
  }
};

export default function ExportedComposablePage() {
  return (
    <ComposableSiteThemeScope presetId="${presetId}" mode="${mode}">
${blockListJsx}
    </ComposableSiteThemeScope>
  );
}
`;
}

/**
 * Generates zero-lock-in standalone semantic HTML5 with scoped --cw-* CSS variables
 * and 1200x630 OpenGraph tags.
 */
export function generateStandaloneHtmlBundleV4(
  page: BlueprintPageSpec,
  presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "dark"
): string {
  const cssVars = getScopedCssVariablesV4(presetId, mode);
  const cssVarLines = Object.entries(cssVars)
    .map(([k, v]) => `      ${k}: ${v};`)
    .join("\n");

  const sectionsHtml = page.blocks
    .map((b) => {
      const heading = escapeHtmlV4(typeof b.props?.heading === "string" ? b.props.heading : b.type);
      const subheading = typeof b.props?.subheading === "string" ? escapeHtmlV4(b.props.subheading) : "";
      const surface = escapeHtmlV4(typeof b.props?.surface === "string" ? b.props.surface : "crisp-light");
      const safeType = escapeHtmlV4(b.type);
      return `    <section data-composable-block="${safeType}" data-surface="${surface}" class="cw-section">
      <div class="cw-container">
        <h2>${heading}</h2>
        ${subheading ? `<p>${subheading}</p>` : ""}
      </div>
    </section>`;
    })
    .join("\n\n");

  return `<!DOCTYPE html>
<html lang="en" data-site-theme-preset="${escapeHtmlV4(presetId)}" data-site-theme-mode="${escapeHtmlV4(mode)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlV4(page.seoTitle || page.title)}</title>
  <meta name="description" content="${escapeHtmlV4(page.seoDescription || "")}" />
  <meta property="og:title" content="${escapeHtmlV4(page.seoTitle || page.title)}" />
  <meta property="og:description" content="${escapeHtmlV4(page.seoDescription || "")}" />
  <meta property="og:image" content="/og/default-1200x630.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <style>
    :root {
${cssVarLines}
    }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, sans-serif;
      background-color: var(--cw-bg-canvas);
      color: var(--cw-text-primary);
      overflow-x: clip;
    }
    .cw-section {
      padding: 4rem 1.5rem;
      border-bottom: 1px solid var(--cw-border-subtle);
    }
    .cw-container {
      max-width: 72rem;
      margin: 0 auto;
    }
  </style>
</head>
<body>
  <main>
${sectionsHtml}
  </main>
</body>
</html>`;
}

/**
 * Generates the portable multi-page JSON AST document.
 */
export function generateComposableJsonAstV4(
  pages: BlueprintPageSpec[],
  presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "dark"
): string {
  const preset = THEME_PRESETS_V4[presetId] || THEME_PRESETS_V4["obsidian-emerald"];
  return JSON.stringify(
    {
      schemaVersion: "composable-site-v4",
      exportedAt: "2026-12-02T00:00:00.000Z",
      theme: {
        presetId: preset.id,
        presetLabel: preset.label,
        defaultMode: mode,
        wcagContrastVerified: true
      },
      pages
    },
    null,
    2
  );
}

export interface PortableSiteExporterModalProps {
  isOpen: boolean;
  pages: BlueprintPageSpec[];
  activePageId: string;
  presetId: string;
  mode: ThemeModeV4;
  onClose: () => void;
}

export function PortableSiteExporterModal({
  isOpen,
  pages,
  activePageId,
  presetId,
  mode,
  onClose
}: PortableSiteExporterModalProps) {
  const [formatTab, setFormatTab] = useState<"nextjs" | "html" | "json">("nextjs");
  const [copied, setCopied] = useState(false);

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  const codeOutput = useMemo(() => {
    if (!activePage) return "";
    if (formatTab === "nextjs") {
      return generateNextJsPageCodeV4(activePage, presetId, mode);
    }
    if (formatTab === "html") {
      return generateStandaloneHtmlBundleV4(activePage, presetId, mode);
    }
    return generateComposableJsonAstV4(pages, presetId, mode);
  }, [activePage, pages, presetId, mode, formatTab]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portable-exporter-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Code2 className="h-5 w-5" />
            </span>
            <div>
              <h2 id="portable-exporter-title" className="text-base font-semibold text-white">
                Zero-Lock-In Portable Code & AST Exporter
              </h2>
              <p className="text-xs text-slate-400">
                Export clean Next.js App Router TSX, Semantic HTML5 + CSS Variables, or Multi-Page JSON AST
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white"
            aria-label="Close code exporter"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Format Tabs & Copy Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/50 px-6 py-3">
          <div className="flex gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={formatTab === "nextjs"}
              onClick={() => setFormatTab("nextjs")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                formatTab === "nextjs"
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Next.js + Tailwind TSX ({activePage?.slug})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formatTab === "html"}
              onClick={() => setFormatTab("html")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                formatTab === "html"
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              Standalone Semantic HTML5
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formatTab === "json"}
              onClick={() => setFormatTab("json")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                formatTab === "json"
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              <FileJson className="h-3.5 w-3.5" />
              Multi-Page JSON AST ({pages.length} Pages)
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Source</span>
              </>
            )}
          </button>
        </div>

        {/* Code Preview Viewport */}
        <div className="flex-1 overflow-auto bg-slate-950 p-5">
          <pre className="font-mono text-xs leading-relaxed text-emerald-300">
            <code>{codeOutput}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
