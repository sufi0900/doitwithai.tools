/**
 * Dedicated AI Content Writer Optimization Series — Founder Hub Data Module
 * File: lib/founder-hub/writer-optimization-series.ts
 *
 * Tracks the multi-module research, founder discussions, architectural invariants,
 * and live milestones for DoItWithAI Studio's AI Content Writer optimization track.
 * Mirrors `docs/AI_CONTENT_WRITER_OPTIMIZATION_SERIES.md`.
 */

export interface WriterOptimizationModule {
  moduleNumber: number;
  id: string;
  title: string;
  status: "Completed & Live" | "Next Up" | "Queued";
  date: string;
  researchPaperReady: boolean;
  founderProblemStatement: string;
  architecturalBreakthrough: string;
  keyMetrics: Array<{ label: string; value: string }>;
  highlights: string[];
  commits: string[];
  docAnchor: string;
}

export const AI_CONTENT_WRITER_OPTIMIZATION_META = {
  sectionTitle: "AI Content Writer Optimization Series",
  subtitle:
    "Deep research, founder SEO diagnostics, and production systems engineering turning DoItWithAI Content Writer into a 2027-grade editorial engine—documented to research-paper rigor.",
  docPath: "docs/AI_CONTENT_WRITER_OPTIMIZATION_SERIES.md",
  lastUpdated: "2026-12-06",
};

export const AI_CONTENT_WRITER_FOUNDER_DISCUSSION_LOG = [
  {
    date: "2026-12-06",
    module: "Module 1 — Internal Linking",
    topic: "Why Most AI Content Writers Fail at Real-World Internal Linking",
    founderObservations: [
      "Raw homepage H1/meta-title taglines (e.g., 'Put AI to work on your SEO and content') were being pasted verbatim as mid-sentence anchors, breaking grammar and intent.",
      "Sections repeatedly opened links with identical boilerplate ('using this tool...'), creating an obvious AI footprint.",
      "Legacy sitemap discovery stopped early and favored /tools/* pages, starving blog guides, pillar hubs, and service pages.",
      "Any global website (SaaS, local service, e-commerce, newsroom) with 100 to 10,000+ pages needs universal page-type intelligence without blowing up LLM API token costs.",
    ],
    engineeringResolution:
      "Invented a 4-phase architecture: universal 8-role page classifier + balanced recursive sitemap-index quotas + 5-signal diversity reranker + language-neutral Postgres GIN FTS inventory (0 LLM tokens, <30ms) + server-side prose-preserving verifier & inbound reverse-link discovery.",
  },
];

export const AI_CONTENT_WRITER_OPTIMIZATION_MODULES: WriterOptimizationModule[] = [
  {
    moduleNumber: 1,
    id: "universal-2027-internal-linking",
    title: "Universal 2027 Internal Linking Engine (Phases 1–4)",
    status: "Completed & Live",
    date: "2026-12-06",
    researchPaperReady: true,
    founderProblemStatement:
      "Eliminate raw H1/meta-title anchor pastes, repetitive 'using this tool' lead-ins, tools-only sitemap skew, and LLM token blowups on 100–10,000+ page sites across every industry and language.",
    architecturalBreakthrough:
      "Combines a universal 8-role URL classifier, balanced recursive <sitemapindex> quotas (45% blogs / 25% tools / 15% hubs / 10% services), a 5-signal diversity reranker, a zero-token Postgres GIN full-text inventory (public.studio_site_pages with (select auth.uid()) RLS InitPlan), and deterministic server-side link verification + reverse-link discovery.",
    keyMetrics: [
      { label: "Site Scale", value: "100 – 10,000+ pages" },
      { label: "Retrieval Latency", value: "< 30ms (GIN FTS)" },
      { label: "Archive Scan Token Cost", value: "0 LLM tokens" },
      { label: "Supabase Linter Warnings", value: "0 Security · 0 Perf" },
    ],
    highlights: [
      "Universal 8-role page taxonomy (homepage, pillar_hub, blog_guide, tool_app, service_product, news_update, category_index, utility) working globally across all niches and languages.",
      "Strips raw homepage marketing taglines via cleanNaturalTitle() and reserves homepage links for natural closing CTAs.",
      "Live Supabase migrations studio_site_pages_inventory and studio_site_pages_rls_initplan applied and verified clean.",
      "Server-side link verifier unwraps invalid/hallucinated/utility links while preserving surrounding prose, plus pre-write cannibalization preflight and post-publish inbound link opportunities.",
    ],
    commits: ["ca0d183", "a9a338d", "1dcf1af", "e76073c"],
    docAnchor: "#3-module-1-universal-2027-internal-linking-engine-architecture",
  },
  {
    moduleNumber: 2,
    id: "authoritative-external-linking-citations",
    title: "Authoritative External Linking & Grounded Citation Engine",
    status: "Next Up",
    date: "2026-12-06",
    researchPaperReady: false,
    founderProblemStatement:
      "Ensure external links cite verifiable primary sources (official docs, studies, standards) with natural attribution—never dead URLs, low-authority aggregators, or direct commercial competitors.",
    architecturalBreakthrough:
      "Upcoming deep research & engineering phase covering source-tier authority scoring, competitor-domain fencing, live HTTP/canonical verification, and grounded claim-to-citation binding.",
    keyMetrics: [
      { label: "Target Phase", value: "Next Active Research" },
    ],
    highlights: [
      "Independent 2027 research on external linking, E-E-A-T citation signals, and AI search (GEO) source trust.",
      "Competitor-avoidance and primary-source preference scoring.",
      "Zero-hallucination URL verification and natural contextual attribution.",
    ],
    commits: [],
    docAnchor: "#5-living-roadmap--ai-content-writer-optimization-series",
  },
  {
    moduleNumber: 3,
    id: "semantic-depth-anti-fluff-engine",
    title: "Semantic Depth, Entity Coverage & Editorial Anti-Fluff Engine",
    status: "Queued",
    date: "2026-12-06",
    researchPaperReady: false,
    founderProblemStatement:
      "Push every generated section beyond generic AI summaries toward high information gain, concrete specifics, and varied editorial structure.",
    architecturalBreakthrough:
      "Planned module for entity-graph gap scoring, information-gain verification, and structural rhythm control.",
    keyMetrics: [{ label: "Status", value: "Queued" }],
    highlights: [
      "Entity completeness and information-gain scoring per H2/H3 section.",
      "Automated detection and pruning of AI filler phrases and redundant transitions.",
    ],
    commits: [],
    docAnchor: "#5-living-roadmap--ai-content-writer-optimization-series",
  },
];
