"use client";

import React, { useState, useMemo } from "react";
import {
  Bot,
  FileCode2,
  Globe,
  FileText,
  Copy,
  Check,
  X
} from "lucide-react";
import type { BlueprintPageSpec } from "../blueprints/pro-industry-blueprints-v4";

export function escapeXmlV4(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Generates server-renderable Schema.org @graph JSON-LD directly from visible page blocks
 * (Organization, WebSite, BreadcrumbList, and FAQPage when FAQ items exist).
 */
export function generateServerJsonLdGraphV4(
  siteName: string,
  siteDomain: string,
  pages: BlueprintPageSpec[]
): string {
  const baseUrl = `https://${siteDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  const homePage = pages.find((p) => p.slug === "/") || pages[0];

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: siteName,
      url: baseUrl
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: siteName,
      description: homePage?.seoDescription || "",
      publisher: { "@id": `${baseUrl}/#organization` }
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${baseUrl}/#breadcrumbs`,
      itemListElement: pages.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.navLabel || p.title,
        item: `${baseUrl}${p.slug === "/" ? "" : p.slug}`
      }))
    }
  ];

  // Collect visible FAQ items from any FAQ block across the site
  const faqEntries: Array<{ question: string; answer: string }> = [];
  for (const page of pages) {
    for (const block of page.blocks) {
      if (
        block.type === "InteractiveFaqCommandSearchBlock" ||
        block.type === "FaqAccordionBlock"
      ) {
        const items = block.props?.items;
        if (Array.isArray(items)) {
          for (const item of items) {
            if (
              item &&
              typeof item === "object" &&
              typeof (item as Record<string, unknown>).question === "string" &&
              typeof (item as Record<string, unknown>).answer === "string"
            ) {
              faqEntries.push({
                question: String((item as Record<string, unknown>).question),
                answer: String((item as Record<string, unknown>).answer)
              });
            }
          }
        }
      }
    }
  }

  if (faqEntries.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${baseUrl}/#faq`,
      mainEntity: faqEntries.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer
        }
      }))
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph
    },
    null,
    2
  )
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e");
}

/**
 * Generates standard XML Sitemap for all pages in the site.
 */
export function generateXmlSitemapV4(
  siteDomain: string,
  pages: BlueprintPageSpec[]
): string {
  const baseUrl = `https://${siteDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  const urlsXml = pages
    .map((p) => {
      const loc = `${baseUrl}${p.slug === "/" ? "" : p.slug}`;
      const priority = p.slug === "/" ? "1.0" : "0.8";
      return `  <url>
    <loc>${escapeXmlV4(loc)}</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;
}

/**
 * Generates AI-search & Answer-Engine friendly robots.txt allowing major search and LLM crawlers.
 */
export function generateAiFriendlyRobotsTxtV4(siteDomain: string): string {
  const baseUrl = `https://${siteDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  return `# Search & Answer Engine (AEO) Crawler Policy
User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
# Curated LLM Domain Manifest: ${baseUrl}/llms.txt
`;
}

/**
 * Generates a curated llms.txt Markdown manifest summarizing all pages and key sections.
 */
export function generateLlmsTxtManifestV4(
  siteName: string,
  siteDomain: string,
  pages: BlueprintPageSpec[]
): string {
  const baseUrl = `https://${siteDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  const homePage = pages.find((p) => p.slug === "/") || pages[0];

  const pageSummaries = pages
    .map((p) => {
      const url = `${baseUrl}${p.slug === "/" ? "" : p.slug}`;
      const sectionHeadings = p.blocks
        .map((b) =>
          typeof b.props?.heading === "string" ? b.props.heading.trim() : null
        )
        .filter(Boolean);
      return `### [${p.title}](${url})
- **Summary**: ${p.seoDescription || p.title}
- **Key Sections**: ${
        sectionHeadings.length > 0
          ? sectionHeadings.join(" · ")
          : p.blocks.map((b) => b.type).join(", ")
      }`;
    })
    .join("\n\n");

  return `# ${siteName}

> ${homePage?.seoDescription || "Structured multi-page web platform built with Composable V4."}

## Primary Routes & Architecture Index

${pageSummaries}
`;
}

export interface AeoStructuredDataGeneratorModalProps {
  isOpen: boolean;
  siteName: string;
  siteDomain?: string;
  pages: BlueprintPageSpec[];
  onClose: () => void;
}

export function AeoStructuredDataGeneratorModal({
  isOpen,
  siteName,
  siteDomain = "doitwithai.tools",
  pages,
  onClose
}: AeoStructuredDataGeneratorModalProps) {
  const [tab, setTab] = useState<"jsonld" | "sitemap" | "robots" | "llmstxt">(
    "jsonld"
  );
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (tab === "jsonld") {
      return generateServerJsonLdGraphV4(siteName, siteDomain, pages);
    }
    if (tab === "sitemap") {
      return generateXmlSitemapV4(siteDomain, pages);
    }
    if (tab === "robots") {
      return generateAiFriendlyRobotsTxtV4(siteDomain);
    }
    return generateLlmsTxtManifestV4(siteName, siteDomain, pages);
  }, [tab, siteName, siteDomain, pages]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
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
      aria-labelledby="aeo-generator-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h2 id="aeo-generator-modal-title" className="text-base font-semibold text-white">
                Server-Rendered JSON-LD, Sitemap & AEO Manifest Generator
              </h2>
              <p className="text-xs text-slate-400">
                Mirrors visible page content into Schema.org @graph JSON-LD, sitemap.xml, robots.txt & llms.txt
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white"
            aria-label="Close AEO generator"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-6 py-3">
          <div className="flex flex-wrap gap-2" role="tablist">
            {[
              { id: "jsonld", label: "Schema.org JSON-LD (@graph)", icon: FileCode2 },
              { id: "sitemap", label: "sitemap.xml", icon: Globe },
              { id: "robots", label: "robots.txt (AI Ready)", icon: Bot },
              { id: "llmstxt", label: "llms.txt Manifest", icon: FileText }
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Artifact</span>
              </>
            )}
          </button>
        </div>

        {/* Code Output */}
        <div className="flex-1 overflow-auto bg-slate-950 p-5">
          <pre className="font-mono text-xs leading-relaxed text-emerald-300">
            <code>{output}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
