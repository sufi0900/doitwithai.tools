export interface Dec2026SprintItem {
  sprintNumber: number;
  date: string;
  title: string;
  category: string;
  status: "Completed & Live";
  summary: string;
  highlights: string[];
  commits: string[];
  filesTouched: string[];
}

export interface Dec2026DecisionItem {
  date: string;
  area: string;
  decision: string;
  rationale: string;
}

export interface Dec2026CommitRecord {
  sha: string;
  date: string;
  scope: string;
  summary: string;
}

export const PLATFORM_UPDATES_DEC_2026_META = {
  title: "Platform Updates, Internal Linking V2, Writer V4 & R2 CDN Log (Dec 4–6, 2026)",
  subtitle:
    "Sprints 20–25 shipped on preview: Universal 2027 Internal Linking Engine (Phases 1–4), Writer Engine V4 atomic micro-steps & 80% payload compaction, ~250 MB Cloudflare R2 CDN offload, 125-tool public run counter, 2D Website Builder restoration, P0 security, and Studio SEO V3.3–V3.5.",
  lastUpdated: "2026-12-06",
  branch: "codex/infographic-studio-redesign",
  productionBranchPolicy: "production-cloudflare untouched",
  docPath: "docs/PLATFORM_UPDATES_LOG_DEC_2026.md",
  kpis: [
    { label: "Sprints Shipped", value: "Sprints 20–25", note: "Dec 4 – Dec 6, 2026" },
    { label: "Internal Linking Scale", value: "10,000+ Pages", note: "Postgres GIN FTS · 5-signal reranker" },
    { label: "Writer Engine V4", value: "1% -> 100%", note: "80% smaller payloads · Evergreen Lite" },
    { label: "Static Media Offloaded", value: "~250 MB", note: "450 files on assets.doitwithai.tools" },
  ],
};

export const DEC_2026_SPRINTS: Dec2026SprintItem[] = [
  {
    sprintNumber: 25,
    date: "2026-12-06",
    title:
      "Universal 2027 Internal Linking Engine (Phases 1–4): Balanced Page-Type Discovery, Postgres GIN FTS Inventory, Server-Side Link Verification & Inbound Reverse-Link Discovery",
    category: "SEO & Systems Architecture",
    status: "Completed & Live",
    summary:
      "Eliminated tools-only bias, raw homepage H1 tagline anchors, and repetitive 'using this tool' lead-ins across ANY website niche, while adding a Postgres GIN-indexed site inventory (100 to 10,000+ pages), server-side verification, duplicate-intent preflight, and post-publish inbound link discovery.",
    highlights: [
      "Phase 1: Built internal-linking-engine.ts with universal page-type classification (homepage, pillar_hub, blog_guide, tool_app, service_product, news_update, utility), balanced recursive <sitemapindex> discovery (45% blogs, 25% tools, 15% hubs, 10% services), 5-signal diversity reranker, raw homepage tagline sanitizer, and anti-repetition prompt contract.",
      "Phase 2: Added RLS-protected public.studio_site_pages migration with GIN tsvector index and search_studio_site_pages RPC (security invoker + search_path = '') plus /api/studio/site-inventory for 10,000-page scale with zero live publisher crawls during writing.",
      "Phase 3 & 4: Built internal-linking-verify.server.ts and /api/studio/internal-links (preflight duplicate-intent detection, server-side link audit + prose-preserving sanitizer, and post-publish inbound reverse-link opportunity discovery) with automated benchmark tests.",
    ],
    commits: ["ca0d183", "a9a338d", "1dcf1af", "e76073c"],
    filesTouched: [
      "features/writer-workspace/internal-linking-engine.ts",
      "features/writer-workspace/internal-linking-verify.server.ts",
      "lib/studio/site-inventory.server.ts",
      "supabase/migrations/20261206_studio_site_pages_inventory.sql",
      "app/api/studio/site-inventory/route.ts",
      "app/api/studio/internal-links/route.ts",
      "tests/ai-tools/internal-linking-v1.test.ts",
      "tests/ai-tools/internal-linking-verify.test.ts",
    ],
  },
  {
    sprintNumber: 24,
    date: "2026-12-06",
    title:
      "Writer Engine V4 Full-Stack Overhaul: Atomic Durable Object, Evergreen Lowest-Tier Alias Routing, 80% Payload Compaction, Frame-0 Onboarding Fix & Live Stage Scanner",
    category: "Flagship Architecture Overhaul",
    status: "Completed & Live",
    summary:
      "Resolved 1%, 49%, 89%, and 99% stalls end-to-end: decomposed research/planning into atomic KV-cached micro-steps, switched to evergreen gemini-flash-lite-latest, compacted section/enrichment payloads by 80%, eliminated the 5–7s New Article flash on Frame 0, unlocked preview unlimited testing, and shipped the single-active-card Live Stage Scanner.",
    highlights: [
      "Built writer-kv-resilience.server.ts (L1 + STUDIO_CACHE_KV model circuit breaker, 6h domain cache, 12h topic cache, evergreen lowest-tier routing to gemini-flash-lite-latest -> gemini-flash-latest -> Groq) and 12s Workers AI featured-image fallback.",
      "Compacted /generate payloads by ~80% inside background-writer-do.ts (3x 1,400-char sources, 6,500-char enrichment digest) + 4.5s inter-section RPM breather + 15s withHardTimeout completion guarantee so 6/6 written articles deterministically reach 100%.",
      "Added recentJobSummaries Frame-0 optimistic hydration in background-writer-client.ts eliminating the 5–7s 'New article' onboarding flash, fixed Cloudflare preview unlimited testing in quotas.server.ts, and upgraded AgentPipelineTheatre.tsx with ~3.8s single-card pacing and progressive blurred hero preview.",
    ],
    commits: ["d9a57f3", "3939f27", "a161f22", "2477884", "17f4054", "44fc5ae", "bece498", "9bdbf9a", "6aa8ecf"],
    filesTouched: [
      "lib/studio/writer-kv-resilience.server.ts",
      "features/writer-workspace/research-atomic.server.ts",
      "features/writer-workspace/writer-atomic-runner.ts",
      "features/writer-workspace/background-writer.ts",
      "features/writer-workspace/background-writer-do.ts",
      "features/writer-workspace/background-writer-client.ts",
      "features/writer-workspace/AgentPipelineTheatre.tsx",
      "features/writer-workspace/writing-progress.module.css",
      "app/api/writer-workspace/generate-image/route.ts",
      "lib/studio/quotas.server.ts",
    ],
  },
  {
    sprintNumber: 23,
    date: "2026-12-05",
    title:
      "Cloudflare R2 Static Asset CDN Migration (~250 MB / 450 Files) & Zone Hotlink Protection Fix",
    category: "Infrastructure & CDN",
    status: "Completed & Live",
    summary:
      "Provisioned Cloudflare R2 bucket doitwithai-assets at https://assets.doitwithai.tools, removed ~250 MB of media from Git public/, added SSR + client-side R2 URL rewriters, and resolved preview 403 hotlink blocks.",
    highlights: [
      "Provisioned R2 bucket doitwithai-assets with custom domain https://assets.doitwithai.tools (SSL + Ownership active, TLS 1.2+, CORS) and uploaded all 450 files with 0 failures.",
      "Removed public/images, public/hero, public/prompts, public/downloads, and public/visual-studio from Git and added lib/asset-url.ts across SSR and client-side ArticleChildComp.jsx.",
      "Disabled Cloudflare zone-level hotlink_protection on doitwithai.tools that blocked workers.dev preview Referer headers with 403 Forbidden.",
    ],
    commits: ["b498d63", "fd5f859", "bd6fb0a", "6672435", "ed416a4"],
    filesTouched: ["lib/asset-url.ts", "next.config.js", ".gitignore", "features/articles/legacy/ArticleChildComp.jsx"],
  },
  {
    sprintNumber: 22,
    date: "2026-12-05",
    title:
      "Full-Catalog 125-Tool Public Run Counter Rollout & 2D Website Builder Editorial Showcase Restoration",
    category: "Flagship Tools & Builder",
    status: "Completed & Live",
    summary:
      "Expanded live Supabase run tracking across all 125 catalog tools and restored publication-grade editorial styling across all 5 2D Website Builder showcase templates.",
    highlights: [
      "Wired automatic completion tracking in ToolRunOverlay.tsx (116 tools) + 3 standalone non-overlay tools (125 total catalog coverage).",
      "Upgraded all 5 2D Website Builder showcase templates with 2-zone publication headers, brand monograms, inline newsletter forms, E-E-A-T trust strips, and Editor's Pick 9.6/10 badges.",
    ],
    commits: ["1b679b0", "7f71373", "9bd6883", "9f955f3"],
    filesTouched: ["lib/tool-usage.ts", "features/tool-ui/ToolRunOverlay.tsx", "features/website-builder/components/editorial-showcase.tsx"],
  },
  {
    sprintNumber: 21,
    date: "2026-12-05",
    title:
      "P0 Cross-Account Isolation, Live Supabase Postgres Security Hardening & Grounded Onboarding",
    category: "Security & Studio Core",
    status: "Completed & Live",
    summary:
      "Closed cross-account client/IndexedDB isolation gaps, hardened live Postgres SECURITY DEFINER functions, stabilized Content Writer retries, and grounded site onboarding in real content.",
    highlights: [
      "Scoped client stores and Writer IndexedDB per user.id with sign-out fencing and Cache-Control: private, no-store.",
      "Applied live Supabase migration harden_security_definer_and_search_path (Linter 0011: 1 -> 0; 0028: 6 -> 2; 0029: 15 -> 12).",
    ],
    commits: ["705f38a", "2eea7b6", "8ea8c0d", "8ed797c", "a4987d8", "1008ab3"],
    filesTouched: ["docs/SECURITY_AND_PRIVACY_AUDIT_REPORT.md"],
  },
  {
    sprintNumber: 20,
    date: "2026-12-04",
    title:
      "Studio SEO Workbenches V3.3–V3.5 (On-Page, Technical CWV & Off-Page Backlink Engine) + Shimmer Standard",
    category: "Studio SEO",
    status: "Completed & Live",
    summary:
      "Completed Ahrefs-style Master-Detail workbenches across On-Page, Technical, and Off-Page SEO and locked StudioPipelineProgressCard shimmer loading as a permanent Studio standard.",
    highlights: [
      "Shipped On-Page V3.3 (reusing AnalyzerClient), Technical V3.3–V3.4 (Synthetic CWV), and Off-Page V3.5 (Backlink Opportunity Engine + Ego-Bait outreach).",
    ],
    commits: ["1984418", "dd1732f", "9a28684", "7e2904b", "869726b"],
    filesTouched: ["docs/PLATFORM_UPDATES_LOG_DEC_2026.md"],
  },
];

export const DEC_2026_DECISIONS: Dec2026DecisionItem[] = [
  {
    date: "2026-12-06",
    area: "Universal 2027 Internal Linking Policy",
    decision:
      "Classify every site URL universally (homepage, blog_guide, pillar_hub, tool_app, service_product, news_update, utility), retrieve via Postgres GIN FTS at 0 token cost, ban raw H1 tagline anchors & 'using this tool' repetition, and enforce server-side verification.",
    rationale:
      "Scales cleanly from 10-page blogs to 10,000-post newsrooms while producing human-editor-grade anchor text across any industry.",
  },
  {
    date: "2026-12-06",
    area: "Evergreen Lowest-Tier Model Policy",
    decision:
      "Never hardcode retired Gemini 2.5/2.0 models; always route through evergreen aliases (gemini-flash-lite-latest first, then gemini-flash-latest, then Groq).",
    rationale:
      "Prevents HTTP 404 retirement breaks and keeps token latency and cost at the lowest auto-updating tier.",
  },
  {
    date: "2026-12-05",
    area: "Permanent Systems Engineering Standard",
    decision:
      "Always operate as a senior full-stack systems engineer: audit root causes end-to-end and build durable, multi-user scalable architectures—never temporary band-aid workarounds.",
    rationale:
      "Ensures flagship tools handle hundreds of concurrent users cleanly on Cloudflare Workers + Supabase without cascading failures.",
  },
  {
    date: "2026-12-05",
    area: "Static Media Storage & Hotlink Policy",
    decision:
      "Store all media in Cloudflare R2 (doitwithai-assets -> https://assets.doitwithai.tools) with zone hotlink_protection disabled so preview and production render 100% of assets.",
    rationale:
      "Removed ~250 MB from Git builds and eliminated 403 Forbidden preview image errors.",
  },
];

export const DEC_2026_R2_INCIDENT_TIMELINE = [
  {
    step: "1. Provision & Upload",
    detail:
      "Created Cloudflare R2 bucket doitwithai-assets, bound https://assets.doitwithai.tools with TLS 1.2+ and CORS, and uploaded 450 files (~250 MB) with 0 failures.",
  },
  {
    step: "2. SSR & Client Hydration Rewrites",
    detail:
      "Added lib/asset-url.ts across SSR article data, BlogHeader, RelatedPostsSection, Card, Hero, and client-side ArticleChildComp.jsx; switched next.config.js to 308 CDN redirects.",
  },
  {
    step: "3. Root-Cause Diagnosis",
    detail:
      "Cloudflare zone hotlink_protection was 'on' for doitwithai.tools and returned 403 Forbidden for workers.dev preview Referer headers.",
  },
  {
    step: "4. Live Resolution",
    detail:
      "Patched hotlink_protection to 'off' via Cloudflare API on zone doitwithai.tools. All images now render cleanly.",
  },
];

export const DEC_2026_COMMIT_LEDGER: Dec2026CommitRecord[] = [
  { sha: "e76073c", date: "2026-12-06", scope: "Internal Linking P3/4", summary: "Server-side link verifier, duplicate-intent preflight, inbound reverse-link API & tests" },
  { sha: "1dcf1af", date: "2026-12-06", scope: "Internal Linking P2", summary: "Postgres studio_site_pages GIN FTS migration, recursive sitemap-index sync & API" },
  { sha: "a9a338d", date: "2026-12-06", scope: "Internal Linking P1", summary: "Wire balanced sitemap discovery & universal section link reranker into Writer V4" },
  { sha: "ca0d183", date: "2026-12-06", scope: "Internal Linking P1", summary: "Universal page-type classifier, 5-signal diversity reranker & anti-repetition contract" },
  { sha: "6aa8ecf", date: "2026-12-06", scope: "Writer V4 Scale", summary: "Compact section/enrichment payloads by 80% & guarantee 100% editorial completion" },
  { sha: "9bdbf9a", date: "2026-12-06", scope: "Writer V4 UX/Scale", summary: "Eliminate New Article onboarding flash on Frame 0 & add 5-attempt RPM backoff" },
  { sha: "bece498", date: "2026-12-06", scope: "Preview Quotas", summary: "Honor Cloudflare preview env & workers.dev host for unlimited testing" },
  { sha: "17f4054", date: "2026-12-06", scope: "Evergreen Models", summary: "Route all Writer calls to evergreen gemini-flash-lite-latest -> gemini-flash-latest" },
  { sha: "a161f22", date: "2026-12-06", scope: "Writer V4 UI", summary: "Single-active-card ~3.8s pacing, smooth 1% progress & Live Stage Scanner" },
  { sha: "3939f27", date: "2026-12-06", scope: "Writer V4 DO", summary: "Atomic micro-step research handler, single-active runner & DO state machine" },
  { sha: "d9a57f3", date: "2026-12-06", scope: "Writer V4 Edge", summary: "KV circuit breaker, 6h/12h research cache, 12s image fallback & subStep types" },
  { sha: "ed416a4", date: "2026-12-05", scope: "R2 CDN", summary: "Wire rewriteDeepR2AssetUrls into ArticleChildComp.jsx" },
  { sha: "9f955f3", date: "2026-12-05", scope: "2D Website Builder", summary: "Restore editorial showcase header, nav, newsletter & E-E-A-T badges across 5 templates" },
  { sha: "9bd6883", date: "2026-12-05", scope: "125-Tool Analytics", summary: "Roll out public tool run counter across all 125 live catalog tools" },
  { sha: "a4987d8", date: "2026-12-05", scope: "P0 Isolation", summary: "Scope stores & Writer IndexedDB by user.id + sign-out fencing + no-store" },
  { sha: "869726b", date: "2026-12-04", scope: "Studio SEO V3.5", summary: "StudioPipelineProgressCard shimmer loading on On-Page & Technical SEO" },
];
