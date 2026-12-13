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
  status: "Completed & Live" | "On-Demand" | "Queued";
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
      "Raw homepage H1/meta-title taglines (e.g., 'Put AI to work on your SEO and content') were pasted verbatim as mid-sentence anchors, breaking grammar and intent.",
      "Sections repeatedly opened links with identical boilerplate ('using this tool...'), creating an obvious AI footprint.",
      "Legacy sitemap discovery stopped early and favored /tools/* pages, starving blog guides, pillar hubs, and service pages.",
      "Global sites (100 to 10,000+ pages) need universal page-type intelligence without blowing up LLM API token costs.",
    ],
    engineeringResolution:
      "Built a 4-phase engine: universal 8-role page classifier + balanced recursive sitemap-index quotas + 5-signal diversity reranker + language-neutral Postgres GIN FTS inventory (0 LLM tokens, <30ms) + server-side prose-preserving verifier & reverse-link discovery.",
  },
  {
    date: "2026-12-06",
    module: "Module 2 — External Linking, Competitors & Multi-Agent QA",
    topic: "Unifying Web Research, Onboarding Competitors, External Linking & Narrative Flow Without Prompt Overload",
    founderObservations: [
      "Web research and external linking must share one single-pass search with hard LLM, HTTP, and credit budgets so multi-user load never triggers abuse or Worker timeouts.",
      "Users should declare competitors in Onboarding (and analyze new URLs in the right panel / Article AI) with strict separation between own site, competitors, and primary authorities.",
      "Irrelevant, redundant, or outdated competitor URLs must be filtered automatically before polluting outlines.",
      "Overloading one drafting call degrades prose flow—requiring 4 specialized micro-agents including a dedicated QA & Freshness Agent.",
    ],
    engineeringResolution:
      "Shipped 3-domain isolation & dual-bucket partitioner, SSRF-safe budgeted verifier (3.5s/64 KB/max 4 live checks/24h KV cache), Relevance/Freshness/Unique-Value competitor gates, prose-preserving rel='sponsored' sanitizer, zero-token QA/Freshness Agent, and Phase 4 UI/Article AI integration.",
  },
  {
    date: "2026-12-06",
    module: "Editorial Policy — Rejecting AI Word Blacklists",
    topic: "Why Destructive 'Anti-Fluff' Word Policing Hurts Natural Flow",
    founderObservations: [
      "English owns English, not AI—banning normal English words does not improve authority, and Google rewards helpful content however it is produced.",
      "Forcing a post-write LLM pass to hunt down 'AI phrases' breaks natural rhythm and degrades coherent drafts.",
    ],
    engineeringResolution:
      "Locked policy against destructive word-blacklist auto-rewriters; focus on upstream substance (verified research, non-overlapping outlines) and non-destructive advisory feedback.",
  },
  {
    date: "2026-12-06",
    module: "Module 3 — Section Infographic Diversity & Standalone Copy",
    topic: "Eliminating 5x Identical Templates, Raw Markdown Leaks & Article-Dependent Wording",
    founderObservations: [
      "Sections 2–6 all rendered the exact same horizontal wavy roadmap template despite 21 Prism layouts existing in the studio.",
      "Infographic cards leaked raw '> Key Takeaway:' Markdown, ongoing article phrases ('use this template', 'Apply these 3 pillars'), and mid-phrase cutoffs ('The Anatomy of an Exhaustive Topical'), while WCAG alt text scored 78/100.",
    ],
    engineeringResolution:
      "Built article-wide 21-layout diversity engine (zero consecutive repeats + visual-family variety) and standalone copy sanitizer + 95–100/100 WCAG alt builder wired into visual-brief.ts and model.ts.",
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
      "Universal 8-role URL classifier, balanced recursive <sitemapindex> quotas (45% blogs / 25% tools / 15% hubs / 10% services), 5-signal diversity reranker, zero-token Postgres GIN FTS inventory (public.studio_site_pages with (select auth.uid()) RLS InitPlan), and deterministic server-side verification + reverse-link discovery.",
    keyMetrics: [
      { label: "Site Scale", value: "100 – 10,000+ pages" },
      { label: "Retrieval Latency", value: "< 30ms (GIN FTS)" },
      { label: "Archive Scan Cost", value: "0 LLM tokens" },
      { label: "Supabase Linter", value: "0 Security · 0 Perf" },
    ],
    highlights: [
      "Universal 8-role taxonomy working globally across all niches and languages.",
      "Strips raw homepage marketing taglines via cleanNaturalTitle() and reserves homepage links for natural closing CTAs.",
      "Live Supabase migrations studio_site_pages_inventory & studio_site_pages_rls_initplan verified clean.",
      "Server-side link verifier unwraps invalid/hallucinated/utility links while preserving prose + reverse-link discovery.",
    ],
    commits: ["ca0d183", "a9a338d", "1dcf1af", "e76073c"],
    docAnchor: "#module-1--universal-2027-internal-linking-engine-completed--live",
  },
  {
    moduleNumber: 2,
    id: "authoritative-external-linking-citations",
    title: "Universal 2027 External Linking, Competitor Intelligence & QA/Freshness Agent",
    status: "Completed & Live",
    date: "2026-12-06",
    researchPaperReady: true,
    founderProblemStatement:
      "Unify web research, onboarding competitor analysis, and claim-first external linking with strict HTTP/token budgets, Google rel='sponsored' qualification, consequential/YMYL claim gating, and multi-agent QA—without degrading natural prose flow.",
    architecturalBreakthrough:
      "3-domain isolation (own_site / declared_competitor / external_authority), 6 universal source roles, 4 workspace policies, SSRF-safe 3.5s/64 KB destination verification with 24h KV caching, Relevance/Freshness/Unique-Value competitor gates, zero-token QA/Freshness Agent, and full Onboarding + Right-Panel + Article AI UI wiring.",
    keyMetrics: [
      { label: "Live HTTP Budget", value: "Max 4 / article · 3.5s" },
      { label: "Body Cap & Cache", value: "64 KB · 24h KV TTL" },
      { label: "Classification Cost", value: "0 extra LLM tokens" },
      { label: "Link Qualification", value: "sponsored · ugc · nofollow" },
    ],
    highlights: [
      "Fixed legacy !isNewsUpdate bug in generation.server.ts so news articles properly cite originating publishers.",
      "SSRF-safe external-evidence.server.ts catches competitor redirect traps and deprecation/out-of-date notices.",
      "Editorial QA & Freshness Agent flags retired tech/models, stale stats, and unsupported consequential/YMYL claims.",
      "Phase 4 wired Onboarding competitors, right-panel Competitors & Evidence review tab, Article AI skill, and rel tags.",
    ],
    commits: ["57ff54c", "cb678b4", "14b17cd", "ed6b6f2", "89ac08e", "5c891ac"],
    docAnchor: "#module-2--universal-2027-external-linking-competitor-intelligence--qa-agent-completed--live",
  },
  {
    moduleNumber: 3,
    id: "section-infographic-diversity-standalone-copy",
    title: "Section Infographic Diversity & Standalone Visual Copy Engine",
    status: "Completed & Live",
    date: "2026-12-06",
    researchPaperReady: true,
    founderProblemStatement:
      "Eliminate 5x consecutive identical winding-roadmap infographics, raw Markdown leaks (> Key Takeaway:), article-dependent wording ('use this template'), mid-phrase cutoffs, and 78/100 truncated WCAG alt text.",
    architecturalBreakthrough:
      "Article-wide 21-layout diversity planner (hard ban on consecutive duplicates + visual-family variety scoring) paired with a deterministic Markdown stripper, standalone deictic rewriter, complete-phrase condenser, and 95–100/100 WCAG descriptive alt-text generator.",
    keyMetrics: [
      { label: "Prism Layout Pool", value: "21 distinct layouts" },
      { label: "Consecutive Repeats", value: "0 allowed" },
      { label: "Markdown/Deictic Leaks", value: "0 in cards" },
      { label: "WCAG Alt Quality", value: "85–150ch descriptive" },
    ],
    highlights: [
      "lib/blog-infographic-studio/layout-diversity.ts scores all 21 Prism layouts semantically against each H2 while tracking usedLayouts across the entire article.",
      "lib/blog-infographic-studio/standalone-copy.ts strips raw Markdown, removes 'use this template' / 'in this section' phrasing, and prevents dangling prepositions.",
      "Wired into visual-brief.ts and model.ts (refreshVisual) with full automated coverage in tests/ai-tools/infographic-diversity-standalone.test.ts.",
    ],
    commits: ["30aa1da", "d223afd"],
    docAnchor: "#module-3--section-infographic-diversity--standalone-copy-engine-completed--live",
  },
];
