/**
 * Phase V2-3 — Authentic Full-Fidelity Tool Transfer Contract
 *
 * Ensures every transferred tool inside Multi-Tool & Single-Tool websites
 * renders its full authentic `/tools/[slug]` workspace (KPI strip, URL import,
 * Live SERP Lab, full outputs, review notes) while suppressing ONLY the
 * duplicate outer H1/breadcrumb banner.
 */

export interface ToolTransferKpiStat {
  value: string;
  label: string;
}

export interface AuthenticToolTransferProfile {
  slug: string;
  /** Suppress ONLY the duplicate outer ToolLandingHero H1/breadcrumb */
  suppressOuterHeroBanner: true;
  /** Keep full authentic workspace features intact (never strip to bare form) */
  preserveFullWorkspace: true;
  /** Never auto-run blocking modals on initial mount inside Website Builder */
  disableAutoRunModalOnMount: true;
  /** Authentic 4-stat KPI strip matching `/tools/[slug]` */
  kpiStats: ToolTransferKpiStat[];
}

export const AUTHENTIC_TOOL_TRANSFER_PROFILES: Record<
  string,
  AuthenticToolTransferProfile
> = {
  "meta-title-generator": {
    slug: "meta-title-generator",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "5", label: "Optimization lenses" },
      { value: "25", label: "Distinct candidates" },
      { value: "3", label: "Ranked recommendations" },
      { value: "Live", label: "Mobile + desktop SERP lab" },
    ],
  },
  "on-page-ai-seo-analyzer": {
    slug: "on-page-ai-seo-analyzer",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "28", label: "On-page & GEO checks" },
      { value: "H1–H6", label: "Heading hierarchy audit" },
      { value: "Live", label: "SERP snippet sandbox" },
      { value: "0–100", label: "Weighted audit score" },
    ],
  },
  "json-ld-schema-generator": {
    slug: "json-ld-schema-generator",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "@graph", label: "Connected entity schema" },
      { value: "JSON-LD", label: "Google-ready output" },
      { value: "1-Click", label: "Copy & validate script" },
      { value: "Zero", label: "Manual syntax errors" },
    ],
  },
  "keyword-clustering": {
    slug: "keyword-clustering",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "Hub", label: "Spoke & pillar grouping" },
      { value: "Intent", label: "Search intent mapping" },
      { value: "Zero", label: "Keyword cannibalization" },
      { value: "Export", label: "CSV & copy-ready clusters" },
    ],
  },
  "readability-eeat-scorer": {
    slug: "readability-eeat-scorer",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "Grade", label: "Flesch-Kincaid clarity" },
      { value: "25w", label: "Long-sentence flags" },
      { value: "E-E-A-T", label: "First-hand trust signals" },
      { value: "Live", label: "Line-by-line fixes" },
    ],
  },
  "ai-faq-generator": {
    slug: "ai-faq-generator",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "48w", label: "Position-Zero answers" },
      { value: "PAA", label: "People-Also-Ask pairs" },
      { value: "FAQPage", label: "Validated JSON-LD" },
      { value: "AEO", label: "AI Overview ready" },
    ],
  },
};

export function getAuthenticToolTransferProfile(
  slug?: string | null
): AuthenticToolTransferProfile {
  const key = (slug ?? "").trim().toLowerCase();
  if (key && AUTHENTIC_TOOL_TRANSFER_PROFILES[key]) {
    return AUTHENTIC_TOOL_TRANSFER_PROFILES[key];
  }
  return {
    slug: key || "interactive-tool",
    suppressOuterHeroBanner: true,
    preserveFullWorkspace: true,
    disableAutoRunModalOnMount: true,
    kpiStats: [
      { value: "Live", label: "Interactive browser workspace" },
      { value: "1-Click", label: "Sample presets & export" },
      { value: "SEO", label: "Structured output ready" },
      { value: "Free", label: "Runs with platform default API" },
    ],
  };
}
