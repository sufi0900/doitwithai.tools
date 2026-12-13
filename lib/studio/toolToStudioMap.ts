import registry from "@/features/tool-catalog/registry.json";

export interface StudioWorkbenchTarget {
  href: string;
  shortLabel: string;
  workbenchName: string;
  badge: string;
  headline: string;
  description: string;
  ctaLabel: string;
  highlights: readonly [string, string, string];
}

const DEFAULT_STUDIO_TARGET: StudioWorkbenchTarget = {
  href: "/studio",
  shortLabel: "Open Studio",
  workbenchName: "Do It With AI Studio",
  badge: "All-in-One Workspace",
  headline: "Turn one-off checks into a saved, repeatable AI workflow",
  description:
    "Run SEO audits, draft content, plan campaigns, and save every project history inside one unified browser studio.",
  ctaLabel: "Launch Do It With AI Studio",
  highlights: ["Saved Project History", "Multi-Tool Workflows", "Free to Start"],
};

const TOPIC_TO_STUDIO: Record<string, StudioWorkbenchTarget> = {
  "on-page": {
    href: "/studio/on-page",
    shortLabel: "On-Page Studio",
    workbenchName: "On-Page SEO Studio",
    badge: "On-Page SEO Workbench",
    headline: "Audit pages, fix headings & track on-page wins in one studio",
    description:
      "Move beyond single checks — run full-page AI SEO audits, compare URL history, and apply prioritized fixes inside On-Page SEO Studio.",
    ctaLabel: "Launch On-Page Studio",
    highlights: ["Full-Page SEO Audits", "Auto-Saved History", "Actionable Fix Checklist"],
  },
  "ai-search": {
    href: "/studio/on-page",
    shortLabel: "AI SEO Studio",
    workbenchName: "On-Page & AI Search Studio",
    badge: "AEO & GEO Workbench",
    headline: "Optimize pages for Google rankings and AI citations together",
    description:
      "Audit entity depth, answer-first structure, and citation readiness in one workspace with saved runs and prioritized recommendations.",
    ctaLabel: "Launch AI SEO Studio",
    highlights: ["AEO & GEO Signals", "Saved Audit Runs", "Entity Coverage Checks"],
  },
  "local-seo": {
    href: "/studio/on-page",
    shortLabel: "SEO Studio",
    workbenchName: "On-Page & Local SEO Studio",
    badge: "Local & On-Page Workbench",
    headline: "Manage local landing pages and on-page SEO checks in one place",
    description:
      "Keep your local service pages, schema signals, and on-page checklists organized with saved audit history inside the Studio.",
    ctaLabel: "Launch SEO Studio",
    highlights: ["Page-Level Audits", "Saved URL History", "Structured Fix Plans"],
  },
  technical: {
    href: "/studio/technical",
    shortLabel: "Technical Studio",
    workbenchName: "Technical SEO Studio",
    badge: "Technical SEO Workbench",
    headline: "Inspect Core Web Vitals, schema & crawl health in one dashboard",
    description:
      "Unite technical diagnostics, JSON-LD validation, and crawlability checks inside Technical SEO Studio with persistent project runs.",
    ctaLabel: "Launch Technical Studio",
    highlights: ["Core Web Vitals", "Schema & Crawl Checks", "Saved Diagnostics"],
  },
  "off-page": {
    href: "/studio/off-page",
    shortLabel: "Off-Page Studio",
    workbenchName: "Off-Page SEO Studio",
    badge: "Authority & Links Workbench",
    headline: "Audit backlinks, anchor text & outreach angles from one hub",
    description:
      "Combine link verification, competitor gap checks, and digital PR workflows in Off-Page SEO Studio without juggling tabs.",
    ctaLabel: "Launch Off-Page Studio",
    highlights: ["Link & Anchor Audits", "Competitor Gap Insights", "Saved Campaigns"],
  },
  keywords: {
    href: "/studio/keywords",
    shortLabel: "Keyword Studio",
    workbenchName: "Keyword Research Studio",
    badge: "Keyword & Intent Workbench",
    headline: "Cluster keywords, map search intent & plan pillar pages faster",
    description:
      "Turn raw keyword ideas into structured topic clusters and content roadmaps saved directly inside your Keyword Research Studio.",
    ctaLabel: "Launch Keyword Studio",
    highlights: ["Intent Classification", "Topic Clustering", "Saved Keyword Sets"],
  },
  writing: {
    href: "/studio/writer",
    shortLabel: "Content Studio",
    workbenchName: "AI Content Writer Studio",
    badge: "Editorial & SEO Writer",
    headline: "Draft, refine & SEO-optimize complete articles in one editor",
    description:
      "Take your headlines, outlines, and drafts straight into the AI Content Writer Studio with live SEO scoring and structured exports.",
    ctaLabel: "Launch Content Studio",
    highlights: ["Full-Article Editor", "Built-In SEO Scoring", "Multi-Format Export"],
  },
  social: {
    href: "/studio/social",
    shortLabel: "Social Studio",
    workbenchName: "Social & Visual Studio",
    badge: "Social Distribution Hub",
    headline: "Repurpose content into posts, carousels & visual cards in minutes",
    description:
      "Plan multi-platform posts, generate branded visuals, and keep your social distribution workflows organized inside Social Studio.",
    ctaLabel: "Launch Social Studio",
    highlights: ["Multi-Platform Posts", "Branded Visual Cards", "Saved Content Queue"],
  },
  conversion: {
    href: "/studio/social",
    shortLabel: "Visual Studio",
    workbenchName: "Social & Visual Studio",
    badge: "Repurposing Workbench",
    headline: "Convert articles into infographics, carousels & ready-to-share assets",
    description:
      "Chain your content conversions with visual templates, social copy, and exportable assets inside one unified Studio workspace.",
    ctaLabel: "Launch Visual Studio",
    highlights: ["Infographics & Cards", "1-Click Repurposing", "Ready-to-Share Exports"],
  },
};

export function resolveStudioTargetForTool(slug?: string): StudioWorkbenchTarget {
  if (!slug) return DEFAULT_STUDIO_TARGET;

  const tool = registry.tools.find((item) => item.slug === slug);
  const primaryTopic = tool?.topics?.[0];

  if (primaryTopic && TOPIC_TO_STUDIO[primaryTopic]) {
    return TOPIC_TO_STUDIO[primaryTopic];
  }

  return DEFAULT_STUDIO_TARGET;
}
