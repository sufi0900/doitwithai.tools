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
  status: "Completed & Live" | "Backend Complete · UI Wiring" | "Next Up" | "Queued";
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
    "Deep research, founder SEO diagnostics, and multi-agent systems engineering turning DoItWithAI Content Writer into a 2027-grade editorial engine—documented to research-paper rigor.",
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
  {
    date: "2026-12-06",
    module: "Module 2 — External Linking, Competitors & Multi-Agent QA",
    topic: "Unifying Web Research, Onboarding Competitors, External Linking & Narrative Flow Without Prompt Overload",
    founderObservations: [
      "Web research and external linking should share one single-pass search with strict LLM, HTTP, and credit budgets so multi-user load never triggers API abuse or Worker timeouts.",
      "Users should be able to declare competitors in Onboarding (and paste new competitor URLs in the right panel / Article AI) without confusing the AI between own site, competitors, and external authorities.",
      "Irrelevant, redundant, or outdated competitor URLs must be filtered automatically before they pollute the outline.",
      "Overloading one writer LLM call with competitor HTML, linking rules, and QA checks destroys engaging prose flow—requiring specialized micro-agents including a dedicated QA & Freshness Agent.",
    ],
    engineeringResolution:
      "Built a 3-domain isolation & dual-bucket single-pass partitioner, SSRF-safe budgeted verifier (3.5s/64 KB/max 4 live checks/24h KV cache), Relevance/Freshness/Unique-Value competitor gates, prose-preserving rel='sponsored' sanitizer, and a zero-token Editorial QA & Freshness Agent.",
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
      "Universal 8-role page taxonomy working globally across all niches and languages.",
      "Strips raw homepage marketing taglines via cleanNaturalTitle() and reserves homepage links for natural closing CTAs.",
      "Live Supabase migrations studio_site_pages_inventory and studio_site_pages_rls_initplan applied and verified clean.",
      "Server-side link verifier unwraps invalid/hallucinated/utility links while preserving prose, plus pre-write cannibalization preflight and post-publish inbound link opportunities.",
    ],
    commits: ["ca0d183", "a9a338d", "1dcf1af", "e76073c"],
    docAnchor: "#3-module-1-universal-2027-internal-linking-engine-completed--live",
  },
  {
    moduleNumber: 2,
    id: "authoritative-external-linking-citations",
    title: "Universal 2027 External Linking, Competitor Intelligence & QA/Freshness Agent",
    status: "Backend Complete · UI Wiring",
    date: "2026-12-06",
    researchPaperReady: true,
    founderProblemStatement:
      "Unify web research, onboarding competitor analysis, and claim-first external linking with strict HTTP/token budgets, Google rel='sponsored' qualification, consequential/YMYL claim gating, and multi-agent QA—without degrading natural prose flow.",
    architecturalBreakthrough:
      "Enforces 3-domain isolation (own_site / declared_competitor / external_authority), 6 universal source roles, 4 workspace policies, SSRF-safe 3.5s/64 KB destination verification with 24h KV caching, Relevance/Freshness/Unique-Value competitor gates, and a zero-token QA & Freshness Agent.",
    keyMetrics: [
      { label: "Live HTTP Budget", value: "Max 4 / article · 3.5s" },
      { label: "Body Cap & Cache", value: "64 KB · 24h KV TTL" },
      { label: "Classification Cost", value: "0 extra LLM tokens" },
      { label: "Link Qualification", value: "sponsored · ugc · nofollow" },
    ],
    highlights: [
      "Fixed legacy !isNewsUpdate bug in generation.server.ts so news articles properly cite originating publishers while guides suppress declared competitors.",
      "SSRF-safe external-evidence.server.ts catches competitor redirect traps and explicit deprecation/out-of-date notices.",
      "Editorial QA & Freshness Agent flags retired tech/models, stale current-year stats, and unsupported consequential/YMYL claims for review.",
      "Rate-limited /api/studio/external-links API powers destination verification, draft sanitization, and Selection/Whole-Article competitor gap placement.",
    ],
    commits: ["57ff54c", "cb678b4", "14b17cd", "ed6b6f2"],
    docAnchor: "#4-module-2-universal-2027-external-linking-competitor-intelligence--qa-agent",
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
    docAnchor: "#6-living-roadmap--ai-content-writer-optimization-series",
  },
];
