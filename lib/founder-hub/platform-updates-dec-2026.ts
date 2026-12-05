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
  title: "Platform Updates, Writer Engine V4, R2 CDN & Security Log (Dec 4–6, 2026)",
  subtitle:
    "Sprints 20–24 shipped on preview: Writer Engine V4 atomic micro-steps & Live Stage Scanner, ~250 MB Cloudflare R2 CDN offload, 125-tool public run counter, 2D Website Builder restoration, P0 multi-tenant & Supabase hardening, and Studio SEO V3.3–V3.5.",
  lastUpdated: "2026-12-06",
  branch: "codex/infographic-studio-redesign",
  productionBranchPolicy: "production-cloudflare untouched",
  docPath: "docs/PLATFORM_UPDATES_LOG_DEC_2026.md",
  kpis: [
    { label: "Sprints Shipped", value: "Sprints 20–24", note: "Dec 4 – Dec 6, 2026" },
    { label: "Writer Engine V4", value: "Atomic DO + KV", note: "Zero 1% stalls · 12s image fallback" },
    { label: "Static Media Offloaded", value: "~250 MB", note: "450 files on assets.doitwithai.tools" },
    { label: "Live Tool Run Tracking", value: "125 / 125", note: "116 overlay + 3 standalone + 6 redirects" },
  ],
};

export const DEC_2026_SPRINTS: Dec2026SprintItem[] = [
  {
    sprintNumber: 24,
    date: "2026-12-06",
    title:
      "Writer Engine V4 Full-Stack Overhaul: Atomic Micro-Step Durable Object, Shared KV Circuit Breaker, 12s Image Fallback & Live Stage-Aware Intelligence Scanner",
    category: "Flagship Architecture Overhaul",
    status: "Completed & Live",
    summary:
      "Eliminated the 1% research eviction freeze and Featured Image stalls by decomposing monolithic research/planning into atomic KV-cached micro-steps with strict deadlines, adding a multi-user KV model circuit breaker, and upgrading the frontend theatre to single-active-card pacing, smooth 1%-by-1% progress, and a dynamic live scanner preview.",
    highlights: [
      "Built lib/studio/writer-kv-resilience.server.ts with L1 + STUDIO_CACHE_KV model health circuit breaking (60–90s cooldown on HTTP 429/5xx), 6h public domain link caching, 12h public topic search caching, withHardTimeout, and wrapResilientGatewayClient.",
      "Created modular research-atomic.server.ts and writer-atomic-runner.ts and upgraded background-writer-do.ts so each Durable Object alarm runs 1 bounded micro-step (brief_policy -> internal_links -> web_research -> keyword_intent -> serp_outline -> featured_image -> draft_section -> editorial_review) with a 65s watchdog and per-step telemetry.",
      "Hardened app/api/writer-workspace/generate-image/route.ts with a strict 12-second Workers AI deadline and automatic fallback to vector-brand-surface for featured banners so image generation never stalls an article.",
      "Upgraded AgentPipelineTheatre.tsx and writing-progress.module.css with strictly 1 active stage card at a time (~3.8s natural dwell), smooth 1%-by-1% milestone-bounded progress, and a stage-aware Live Intelligence Scanner (including progressive blurred 16:9 hero banner preview), backed by unit tests in tests/ai-tools/writer-v4-atomic-resilience.test.ts.",
    ],
    commits: ["d9a57f3", "3939f27", "a161f22"],
    filesTouched: [
      "lib/studio/writer-kv-resilience.server.ts",
      "features/writer-workspace/research-atomic.server.ts",
      "features/writer-workspace/writer-atomic-runner.ts",
      "features/writer-workspace/background-writer.ts",
      "features/writer-workspace/background-writer-do.ts",
      "app/api/writer-workspace/generate-image/route.ts",
      "features/writer-workspace/AgentPipelineTheatre.tsx",
      "features/writer-workspace/writing-progress.module.css",
      "tests/ai-tools/writer-v4-atomic-resilience.test.ts",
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
      "Provisioned R2 bucket doitwithai-assets with custom domain https://assets.doitwithai.tools (SSL + Ownership active, TLS 1.2+, CORS for prod, preview, and localhost) and uploaded all 450 files with 0 failures.",
      "Removed public/images, public/hero, public/prompts, public/downloads, and public/visual-studio from Git and locked .gitignore + next.config.js remotePatterns & 308 CDN redirects.",
      "Built lib/asset-url.ts (resolveR2AssetUrl + rewriteDeepR2AssetUrls) and wired it into articleData.js, BlogHeader.jsx, RelatedPostsSection.jsx, Card/Page.jsx, Hero/index.tsx, and client-side ArticleChildComp.jsx.",
      "Diagnosed 403 Forbidden on workers.dev preview img tags as Cloudflare zone-level hotlink_protection: 'on' on doitwithai.tools; patched to 'off' via Cloudflare API to restore 100% of images.",
    ],
    commits: ["b498d63", "fd5f859", "bd6fb0a", "6672435", "ed416a4"],
    filesTouched: [
      "lib/asset-url.ts",
      "next.config.js",
      ".gitignore",
      "lib/articleData.js",
      "components/BlogHeader.jsx",
      "components/RelatedPostsSection.jsx",
      "components/Card/Page.jsx",
      "components/Hero/index.tsx",
      "features/articles/legacy/ArticleChildComp.jsx",
    ],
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
      "Expanded measuredToolIds in lib/tool-usage.ts to all 125 live tools (3s dedupe) backed by public.tool_usage_stats, record_public_tool_run RPC, and Cloudflare Preview rate limiting.",
      "Wired automatic completion tracking into features/tool-ui/ToolRunOverlay.tsx (116 tools in one shared hook, skipping cancels, embeds, and visible error alerts) plus explicit hooks in the 3 standalone non-overlay tools.",
      "Updated tests/public-tool-engagement.test.ts for full-catalog coverage.",
      "Upgraded all 5 2D Website Builder showcase templates (authority-niche-blog, creator-newsletter-hub, founder-authority-brand, consultant-lead-engine, startup-service-agency) with 2-zone publication headers, brand monograms, deduplicated nav links, inline newsletter subscribe forms, E-E-A-T trust strips, and Editor's Pick 9.6/10 badges.",
    ],
    commits: ["1b679b0", "7f71373", "9bd6883", "9f955f3"],
    filesTouched: [
      "lib/tool-usage.ts",
      "features/tool-ui/ToolRunOverlay.tsx",
      "features/seo-content-pricing-calculator/SeoContentPricingCalculatorClient.tsx",
      "features/ai-automation-roi-calculator/AiAutomationRoiCalculatorClient.tsx",
      "features/ai-workflow-blueprint-generator/AiWorkflowBlueprintGeneratorClient.tsx",
      "tests/public-tool-engagement.test.ts",
      "features/website-builder/components/portfolio-sections.tsx",
      "features/website-builder/components/editorial-showcase.tsx",
      "features/website-builder/styles/editorial-showcase.css",
    ],
  },
  {
    sprintNumber: 21,
    date: "2026-12-05",
    title:
      "P0 Cross-Account Isolation, Live Supabase Postgres Security Hardening, Writer Resilience & Grounded Onboarding",
    category: "Security & Studio Core",
    status: "Completed & Live",
    summary:
      "Closed cross-account client/IndexedDB isolation gaps, hardened live Postgres SECURITY DEFINER functions, stabilized Content Writer retries/fallbacks, and grounded site onboarding in real content.",
    highlights: [
      "Scoped client stores and Writer IndexedDB per user.id with sign-out fencing, server ownership checks, Cache-Control: private, no-store, and docs/SECURITY_AND_PRIVACY_AUDIT_REPORT.md.",
      "Applied live Supabase migration harden_security_definer_and_search_path: locked search_path = '' on agency_bump_brand_revision() (Linter 0011: 1 -> 0) and revoked PUBLIC/anon EXECUTE on trigger functions and consume_studio_entitlement (Linter 0028: 6 -> 2; 0029: 15 -> 12).",
      "Locked Content Writer context to the active workspace site and shipped exponential backoff, model fallback, step pacing, error diagnostics, and accurate section progress.",
      "Shipped multi-website state isolation with a searchable sidebar website switcher and fixed Studio onboarding so profiles/keywords extract real site content instead of newsletter/phone boilerplate.",
    ],
    commits: ["705f38a", "2eea7b6", "8ea8c0d", "9bc2159", "df27ff4", "8ed797c", "a4987d8", "1008ab3"],
    filesTouched: [
      "docs/SECURITY_AND_PRIVACY_AUDIT_REPORT.md",
      "supabase/migrations/harden_security_definer_and_search_path.sql",
    ],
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
      "Shipped On-Page SEO V3.3 Master-Detail workbench reusing native AnalyzerClient with sidebar injection.",
      "Shipped Technical SEO V3.3–V3.4 Master-Detail workbench with High-Speed Synthetic CWV and flagship visual polish.",
      "Shipped Off-Page SEO V3.5 Page-Specific Backlink Opportunity Engine (linkabilityScore, 6+ outreach plays, warm Ego-Bait cited sources).",
      "Wired StudioPipelineProgressCard step-by-step shimmer loading across initial runs and Re-Audit Live actions.",
    ],
    commits: ["1984418", "dd1732f", "9a28684", "7e2904b", "869726b"],
    filesTouched: ["docs/PLATFORM_UPDATES_LOG_DEC_2026.md"],
  },
];

export const DEC_2026_DECISIONS: Dec2026DecisionItem[] = [
  {
    date: "2026-12-05",
    area: "Permanent Systems Engineering Standard",
    decision:
      "Always operate as a senior full-stack systems engineer: audit root causes end-to-end and build durable, multi-user scalable architectures—never temporary band-aid workarounds.",
    rationale:
      "Ensures flagship tools like the Content Writer handle hundreds of concurrent users cleanly on Cloudflare Workers + Supabase without cascading failures.",
  },
  {
    date: "2026-12-06",
    area: "Writer Engine V4 Atomic Architecture",
    decision:
      "Execute 1 bounded micro-step per Durable Object alarm with shared STUDIO_CACHE_KV circuit breaking, 6h/12h research caching, 12s image fallback, and single-active-card UI pacing.",
    rationale:
      "Eliminates DO eviction freezes at 1%, prevents multi-user 429 retry storms, and gives users transparent stage-by-stage visual progress.",
  },
  {
    date: "2026-12-04",
    area: "Studio UX Loading Standard",
    decision:
      "Every action button and async audit trigger in /studio must render StudioPipelineProgressCard step-by-step shimmer skeletons.",
    rationale:
      "Eliminates blank screens and single-line loading strips while giving users transparent stage-by-stage progress.",
  },
  {
    date: "2026-12-05",
    area: "Static Media Storage Policy",
    decision:
      "All media under images/, hero/, prompts/, downloads/, and visual-studio/ live exclusively in Cloudflare R2 (doitwithai-assets -> https://assets.doitwithai.tools) and are .gitignored in public/.",
    rationale:
      "Removed ~250 MB (450 files) from Git history/builds, keeping Cloudflare Worker deployments lean and fast.",
  },
  {
    date: "2026-12-05",
    area: "Cloudflare Zone Hotlink Policy",
    decision:
      "Keep Cloudflare zone-level hotlink_protection disabled on doitwithai.tools while serving R2 assets via https://assets.doitwithai.tools.",
    rationale:
      "Zone hotlink protection returns 403 Forbidden to *.workers.dev preview Referer headers, breaking preview verification even when direct asset URLs return 200.",
  },
  {
    date: "2026-12-05",
    area: "Multi-Tenant Security & Postgres RPCs",
    decision:
      "Scope all client stores and IndexedDB by user.id, enforce Cache-Control: private, no-store on authenticated APIs, and lock search_path = '' on SECURITY DEFINER functions.",
    rationale:
      "Prevents cross-account browser state leaks and closes Supabase Security Advisor Linter 0011/0028/0029 findings while preserving public guest RPCs.",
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
      "Added lib/asset-url.ts (resolveR2AssetUrl + rewriteDeepR2AssetUrls) across SSR article data, BlogHeader, RelatedPostsSection, Card, Hero, and client-side ArticleChildComp.jsx; switched next.config.js to 308 CDN redirects.",
  },
  {
    step: "3. Root-Cause Diagnosis",
    detail:
      "Direct browser requests to https://assets.doitwithai.tools/images/sanity-archive/h1-heading-hero.png returned 200 OK, while preview <img> tags failed because Cloudflare zone hotlink_protection was 'on' for doitwithai.tools and blocked workers.dev Referer headers with 403 Forbidden.",
  },
  {
    step: "4. Live Resolution",
    detail:
      "Patched hotlink_protection to 'off' via Cloudflare API on zone doitwithai.tools. Confirmed all blog cards, article detail images, and hero assets now render cleanly on preview.",
  },
];

export const DEC_2026_COMMIT_LEDGER: Dec2026CommitRecord[] = [
  { sha: "a161f22", date: "2026-12-06", scope: "Writer V4 UI", summary: "Single-active-card ~3.8s pacing, smooth 1% progress & Live Stage Scanner" },
  { sha: "3939f27", date: "2026-12-06", scope: "Writer V4 DO", summary: "Atomic micro-step research handler, single-active runner & DO state machine" },
  { sha: "d9a57f3", date: "2026-12-06", scope: "Writer V4 Edge", summary: "KV circuit breaker, 6h/12h research cache, 12s image fallback & subStep types" },
  { sha: "3f47a5a", date: "2026-12-05", scope: "Founder Hub", summary: "Publish Dec 4–5 platform updates log & Founder Hub dashboard section" },
  { sha: "ed416a4", date: "2026-12-05", scope: "R2 Client Hydration", summary: "Wire rewriteDeepR2AssetUrls into ArticleChildComp.jsx" },
  { sha: "6672435", date: "2026-12-05", scope: "R2 Asset Helper", summary: "Add lib/asset-url.ts & wire direct R2 URLs across cards/headers/hero" },
  { sha: "bd6fb0a", date: "2026-12-05", scope: "Next.js Config", summary: "Switch R2 asset routes from external rewrites() to 308 CDN redirects" },
  { sha: "fd5f859", date: "2026-12-05", scope: "Git Cleanup", summary: "Remove ~250 MB / 450 migrated media files from public/" },
  { sha: "b498d63", date: "2026-12-05", scope: "R2 Config", summary: "Add assets.doitwithai.tools remotePatterns + .gitignore rules" },
  { sha: "9f955f3", date: "2026-12-05", scope: "2D Website Builder", summary: "Restore editorial showcase header, nav, newsletter & E-E-A-T badges across 5 templates" },
  { sha: "9bd6883", date: "2026-12-05", scope: "125-Tool Analytics", summary: "Roll out public tool run counter across all 125 live catalog tools" },
  { sha: "7f71373", date: "2026-12-05", scope: "Rate Limiting", summary: "Cloudflare Preview rate limiting for public tool engagement" },
  { sha: "1b679b0", date: "2026-12-05", scope: "Tool Engagement", summary: "Public tool likes & recorded runs (public.tool_usage_stats + RPC)" },
  { sha: "1008ab3", date: "2026-12-05", scope: "Security Docs", summary: "Publish docs/SECURITY_AND_PRIVACY_AUDIT_REPORT.md" },
  { sha: "a4987d8", date: "2026-12-05", scope: "P0 Isolation", summary: "Scope stores & Writer IndexedDB by user.id + sign-out fencing + no-store" },
  { sha: "8ed797c", date: "2026-12-04", scope: "Onboarding", summary: "Ground Studio onboarding profiles & keyword ideas in real site content" },
  { sha: "8ea8c0d", date: "2026-12-04", scope: "Multi-Site", summary: "Multi-website state isolation & searchable sidebar website switcher" },
  { sha: "2eea7b6", date: "2026-12-04", scope: "Content Writer", summary: "Exponential backoff, model fallback, step pacing & accurate progress" },
  { sha: "705f38a", date: "2026-12-04", scope: "Content Writer", summary: "Lock writer context to active workspace site" },
  { sha: "869726b", date: "2026-12-04", scope: "Studio SEO V3.5", summary: "StudioPipelineProgressCard shimmer loading on On-Page & Technical SEO" },
  { sha: "7e2904b", date: "2026-12-04", scope: "Off-Page SEO V3.5", summary: "Page-Specific Backlink Opportunity Engine + Ego-Bait outreach plays" },
  { sha: "9a28684", date: "2026-12-04", scope: "Technical SEO V3.4", summary: "Master-Detail + High-Speed Synthetic CWV + Flagship Visual Polish" },
  { sha: "1984418", date: "2026-12-04", scope: "On-Page SEO V3.3", summary: "Ahrefs Master-Detail + native AnalyzerClient sidebar injection" },
];
