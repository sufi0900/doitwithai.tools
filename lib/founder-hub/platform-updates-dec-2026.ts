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
  title:
    "Platform Updates, Homepage Redesign, Smart Scheduling, Custom Workspaces & Studio Log (Dec 4–11, 2026)",
  subtitle:
    "Sprints 20–30 shipped on preview: Website-Free Custom Workspaces, Linear-grade Content Writer table with resizable primary column & pure ⋯ overflow menu, 7-day Trash & honest Calendar lifecycle, Smart Scheduling + Edge Time Authority + JWT/Auth hardening, 51/121 Tool Support Optimization (Batches 1–17), Homepage Studio Showcase + Cmd+K Search, Internal Linking V2, Writer V4, and ~250 MB R2 CDN offload.",
  lastUpdated: "2026-12-11",
  branch: "codex/infographic-studio-redesign",
  productionBranchPolicy: "production-cloudflare untouched",
  docPath: "docs/PLATFORM_UPDATES_LOG_DEC_2026.md",
  kpis: [
    { label: "Sprints Shipped", value: "Sprints 20–30", note: "Dec 4 – Dec 11, 2026" },
    { label: "Tool Pages Optimized", value: "51 / 121", note: "Batches 1–17 · ToolSupportSections" },
    { label: "Studio Core & UX", value: "Custom + ⋯", note: "Website-free workspaces · 7-day Trash" },
    { label: "Scale & Infrastructure", value: "10K+ / 250 MB", note: "Postgres GIN FTS · R2 CDN · DO Alarms" },
  ],
};

export const DEC_2026_SPRINTS: Dec2026SprintItem[] = [
  {
    sprintNumber: 30,
    date: "2026-12-11",
    title:
      "Website-Free Custom Workspaces, Zero-Leakage Loading UX & Linear-Grade Content Writer Table Redesign",
    category: "Studio UX & Product Architecture",
    status: "Completed & Live",
    summary:
      "Launched website-free Custom Workspaces for creators and brands without a website, eliminated the 25–30s creation freeze with instant redirect + live progress animations, removed all website/sitemap copy leakage, and redesigned the Content Writer listing table to Linear/Vercel standards with a directly resizable primary column and pure ⋯ overflow action menus.",
    highlights: [
      "Custom Workspaces End-to-End: Added website-free workspace data model, cloud sync, hydration, website-free AI keyword discovery API (workspaceType: 'brand_profile'), Workspace Hub cards, Switcher 'Custom' badge, in-place 'Connect Website' upgrade, and visible-but-locked SEO gates for On-Page, Technical, and Off-Page workbenches.",
      "Zero-Freeze Onboarding & Zero Sitemap Leakage: Custom Workspace creation now saves immediately with a live StudioPipelineProgressCard and redirects to /studio/keywords?autoDiscover=1 where discovery runs with niche-tailored progress copy; hid Sitemap column, Page Gaps tab, and '0 internal links' across Keywords, Writer, Overview, OnboardingGate, StudioShell, and Global Drawer.",
      "Linear-Grade Content Writer Table: Added direct drag-to-resize handle on the primary 'Article & Meta' column (240px–760px, persisted in sessionStorage), streamlined from 7 cramped columns to 5 data columns + a compact 56px pure ⋯ column with viewport-aware fixed dropdown (Open/Resume, Reschedule, Repurpose Social/Email, Copy Keyword, Move to Trash / Trash Restore & Permanent Delete), softened keyword tags, and removed cell-level spreadsheet vertical gridlines.",
    ],
    commits: ["8ebc17e", "4af7ff5", "66f0357", "a684951", "c556354", "0fe147b", "73dfab2", "94588c8", "ac0d1fc", "0f60369"],
    filesTouched: [
      "features/studio/StudioWriterClient.tsx",
      "features/studio/StudioKeywordsClient.tsx",
      "features/studio/StudioOnboardingClient.tsx",
      "features/studio/StudioWorkspaceHubClient.tsx",
      "features/studio/StudioWebsiteSwitcher.tsx",
      "features/studio/StudioOverviewClient.tsx",
      "features/studio/StudioShell.tsx",
      "features/studio/StudioGlobalDrawer.tsx",
      "features/writer-workspace/OnboardingGate.tsx",
      "app/api/studio/discover-keywords/route.ts",
      "app/api/studio/cloud/sites/route.ts",
    ],
  },
  {
    sprintNumber: 29,
    date: "2026-12-11",
    title:
      "7-Day Trash Retention, Honest Calendar Lifecycle, Live Cross-Tab Sync & Grounded Keyword Research",
    category: "Studio Reliability & Editorial Workflow",
    status: "Completed & Live",
    summary:
      "Implemented full 7-day Trash retention with confirmation modals and timestamp-preserving Restore, enforced honest Calendar/Planner lifecycle rules (no rescheduling written/published articles, instant slot release on Write Now/Trash), added zero-load cross-tab article sync, and upgraded Keyword Research with web grounding and cannibalization guards.",
    highlights: [
      "7-Day Trash & Safe Deletion: Added cloud + IndexedDB soft-delete (trashMeta, 7-day expiry), confirmation modal, dedicated Trash tab, exact timestamp/status-preserving Restore, and permanent delete confirmation across Writer and Planner.",
      "Honest Calendar & Live Status Sync: Removed reschedule controls for written/published articles, blocked scheduling written/published keywords, upgraded Planner cards live from completed/active Durable Object jobs, freed booked Planner slots immediately on Write Now / Generate Now / Move to Trash, and shipped a resizable Calendar with day overflow modal & filters.",
      "Keyword Research V2 Guardrails: Unblocked article deletion edge cases and upgraded keyword discovery with live web grounding, cannibalization checks, and cluster diversity enforcement.",
    ],
    commits: ["d2bdf02", "8739c14", "db15cb0", "fecf324", "779b004", "777c1f4", "46294dd", "6bb0879", "a0b2c83", "e213364", "11cebbf", "e6cb909", "c37abba"],
    filesTouched: [
      "lib/blog-writer/project-storage-db.ts",
      "lib/studio/article-library.ts",
      "features/studio/StudioWriterClient.tsx",
      "features/studio/StudioPlannerClient.tsx",
      "features/studio/StudioKeywordsClient.tsx",
      "features/writer-workspace/OnboardingGate.tsx",
      "features/writer-workspace/WriterWorkspace.tsx",
    ],
  },
  {
    sprintNumber: 28,
    date: "2026-12-10",
    title:
      "Smart Calendar Scheduling Engine, Edge Time Authority, Cross-Tab Concurrency Locks & Auth/JWT Hardening",
    category: "Distributed Systems & Auth Security",
    status: "Completed & Live",
    summary:
      "Built an authoritative future-only scheduling system backed by Durable Object alarms, 15-minute slot conflict guards, 2-minute pre-launch locks, and cross-tab action locks, while resolving 401 auth errors by migrating DoIt AI chat sync out of Supabase JWT user_metadata into dedicated Postgres storage.",
    highlights: [
      "Durable Object Scheduling & Edge Time Authority: Added DO scheduled alarm support with 15-minute slot jitter, KV circuit breaker, 2-minute pre-launch lock, authoritative edge clock (useAuthoritativeClock), bulk keyword scheduling with Authority Auto-Space, and live schedule countdowns.",
      "Cross-Tab Concurrency & Deduplication: Built tryAcquireStudioActionLock and Durable Object job deduplication across OnboardingGate, Writer, Keywords, and Planner so rapid clicks or multi-tab sessions never spawn duplicate jobs.",
      "JWT Hygiene & Preview Auth Parity: Migrated DoIt AI chat cloud sync from Supabase JWT user_metadata into studio_ai_threads, removed the 16KB Bearer cap, inlined build-time Supabase env for workers.dev preview parity, and made the H3 section validator fence-aware with widened draft_section timeouts.",
    ],
    commits: ["1141852", "e786746", "4968a6f", "1786c92", "4916ed7", "1dcaffd", "be83dcf", "490097e", "e75f757", "879b5f1", "343f881", "461a233"],
    filesTouched: [
      "lib/studio/local-datetime.ts",
      "lib/studio/action-lock.ts",
      "features/writer-workspace/background-writer-do.ts",
      "features/writer-workspace/writer-auth-client.ts",
      "features/studio/StudioPlannerClient.tsx",
      "features/studio/StudioKeywordsClient.tsx",
      "features/studio/StudioWriterClient.tsx",
    ],
  },
  {
    sprintNumber: 27,
    date: "2026-12-10",
    title:
      "51 / 121 Tool Bottom Support Optimization (Batches 1–17), Prompts Hub Cards & Unified Studio Promo Funnel",
    category: "PLG SEO & Growth Engineering",
    status: "Completed & Live",
    summary:
      "Rolled out the reusable benchmark ToolSupportSections component across 51 flagship tool pages (Batches 1–17), upgraded all prompt guides with responsive author & Studio promo cards, unified the Studio promo funnel across tools, and proxied browser Sanity queries through /api/sanity-query.",
    highlights: [
      "Batches 1–17 Complete (51 / 121 tools): Upgraded metadata, keyword, on-page, readability, schema, technical, internal linking, backlink/off-page, digital PR, and local SEO tool pages with 2026 SEO guides, structured FAQs, and direct Studio deep links.",
      "Prompts Hub & Tool Promo Funnel: Shipped PromptAuthorBar and context-aware PromptStudioPromoCard across prompt guides, upgraded StudioPromoBanner secondary CTAs, and added Gemini-style wave dot feedback to the auto-grounded Site Assistant.",
      "Reliability & SSR Proxy: Added /api/sanity-query to proxy browser Sanity queries cleanly and upgraded /tools and /ai-seo hero sections.",
    ],
    commits: ["5365f6d", "7e8b2f8", "8312c8b", "7717b84", "1a94c35", "8ac4e79", "eeb5c0a", "9ec2ee3"],
    filesTouched: [
      "features/tool-ui/ToolSupportSections.tsx",
      "features/tool-ui/StudioPromoBanner.tsx",
      "app/api/sanity-query/route.ts",
      "app/tools/*/page.tsx (51 optimized tool pages)",
    ],
  },
  {
    sprintNumber: 26,
    date: "2026-12-10",
    title:
      "Homepage Interactive Studio Showcase, Global Cmd+K Search, 5-Column Footer & Light/Dark Parity",
    category: "Brand Design & Core Navigation",
    status: "Completed & Live",
    summary:
      "Upgraded the homepage with Progressive Focal Reveal interactive Studio showcases (Social Distribution Hub, SEO Split-Panel Dashboard, 3-column Live Diagnostic Bento), shipped Cmd+K Global Search + /search, rebuilt the 5-column Footer and 20-question AEO/GEO FAQ, and enforced strict Light/Dark contrast parity.",
    highlights: [
      "Interactive Homepage Showcases: Upgraded Social Distribution Hub with official brand SVG logos, pulsing nodes, Brand Blue (#5271FF) traveling spoke signals, and synced clockwise rotation; rebuilt the SEO suite as a split-panel Studio dashboard and 3-column live diagnostic Bento triptych (On-Page, Technical, Off-Page).",
      "Global Search & Navigation: Shipped Cmd+K Global Search Command Palette, dedicated /search page, edge-cached /api/global-search, SearchAction schema, standalone AI Content Writer nav link, and Brand Strategist AI Agent icon in header + mobile menu.",
      "Footer, FAQ & Light/Dark Parity: Rebuilt footer with 5-column Studio/Tools/Learning/Company architecture, upgraded FAQ page with 20 searchable AEO/GEO & Studio FAQs, and fixed ToolCard Light Mode button visibility.",
    ],
    commits: ["48f1cf4", "cf085f4", "3e4eb85", "62c29aa", "578316d", "9b5f9db", "71d5ce5", "3d6e09c", "32bae62", "fa44476", "59c8651"],
    filesTouched: [
      "app/page.tsx",
      "app/search/page.tsx",
      "app/api/global-search/route.ts",
      "app/faq/page.tsx",
      "components/Header.tsx",
      "components/Footer.tsx",
    ],
  },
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
    date: "2026-12-11",
    area: "Website-Free Custom Workspaces Policy",
    decision:
      "Support creators and businesses without websites via 'Custom Workspace' (internal sourceType: 'brand-profile'), keeping website-only SEO modules visible-but-locked with 1-click website upgrade and zero sitemap/URL leakage in UI or progress animations.",
    rationale:
      "Opens Studio to newsletter authors, social creators, and pre-launch founders without confusing them with '0 internal links' or sitemap errors.",
  },
  {
    date: "2026-12-11",
    area: "Linear-Grade SaaS Table Craft & Destructive Safety",
    decision:
      "Every data table must allow direct resizing of the primary title column, avoid spreadsheet-style cell gridlines, use a single viewport-safe pure ⋯ overflow menu (never exposed Trash icons next to primary buttons), and guard deletions with confirmation modals + 7-day Trash retention.",
    rationale:
      "Eliminates visual clutter, prevents accidental deletions, and gives Studio the calm, scannable polish of Linear, Vercel, and Notion.",
  },
  {
    date: "2026-12-11",
    area: "Auth & JWT Payload Hygiene",
    decision:
      "Never store chat threads or unbounded user arrays inside Supabase JWT user_metadata; persist them in dedicated Postgres tables (studio_ai_threads) and enforce build-time Supabase env parity on preview workers.",
    rationale:
      "Eliminates 16KB Bearer token bloat and intermittent 401 failures across workers.dev preview and production hosts.",
  },
  {
    date: "2026-12-10",
    area: "Brand Color, Light/Dark Parity & Progressive Focal Reveal",
    decision:
      "Always use DoItWithAI Brand Blue (#5271FF / #4A6CF7) instead of competitor purples, enforce full Light + Dark contrast parity on every component, and lead interactive showcases with one clean focal action before revealing downstream results.",
    rationale:
      "Builds unmistakable brand consistency and eliminates cluttered 'AI slop' showcase stages and invisible Light Mode buttons.",
  },
  {
    date: "2026-12-08",
    area: "Flagship Brand Consolidation Path (ContentGrit)",
    decision:
      "Locked long-term flagship consolidation of doitwithai.tools into ContentGrit (contentgrit.com) as a unified Content OS and Content Authority (CA) platform while continuing preview iteration on codex/infographic-studio-redesign.",
    rationale:
      "Aligns Studio, Content Writer, Visual/Infographic generation, and SEO workbenches under one category-defining commercial brand.",
  },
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
  { sha: "0f60369", date: "2026-12-11", scope: "Custom Workspaces", summary: "Use Custom Workspace fallback label in StudioGlobalDrawer header" },
  { sha: "ac0d1fc", date: "2026-12-11", scope: "Custom Workspaces", summary: "Hide 0 internal links and show Custom Workspace badge in StudioWriterClient header" },
  { sha: "94588c8", date: "2026-12-11", scope: "Custom Workspaces", summary: "Adapt Keyword Research discovery, progress animation, table columns, and StudioShell topbar" },
  { sha: "0fe147b", date: "2026-12-11", scope: "Custom Workspaces", summary: "Non-blocking Custom Workspace creation with live progress card and ?autoDiscover=1 redirect" },
  { sha: "c37abba", date: "2026-12-11", scope: "Calendar Lifecycle", summary: "Clear scheduled Planner slots on immediate generation and deduplicate schedule updates" },
  { sha: "6bb0879", date: "2026-12-11", scope: "Live Studio Sync", summary: "Zero-load cross-tab live article sync and resizable Calendar with day overflow modal" },
  { sha: "46294dd", date: "2026-12-11", scope: "7-Day Trash", summary: "Last Updated column, delete confirmation modal, 7-day Trash tab, restore & permanent delete" },
  { sha: "d2bdf02", date: "2026-12-11", scope: "Keyword Research", summary: "Unblock article deletion and add web grounding, cannibalization guard & diversity" },
  { sha: "343f881", date: "2026-12-11", scope: "Auth / JWT Fix", summary: "Move DoIt AI chat cloud sync from JWT user_metadata to studio_ai_threads table" },
  { sha: "490097e", date: "2026-12-10", scope: "Smart Scheduling", summary: "Live schedule countdown, clickable reschedule modal, 2-min lock & 15-min slot conflict guard" },
  { sha: "9ec2ee3", date: "2026-12-10", scope: "Tool Support SEO", summary: "Completed Batches 1–17 (51 / 121 tools) with reusable ToolSupportSections benchmark" },
  { sha: "59c8651", date: "2026-12-10", scope: "Nav & Search", summary: "Cmd+K Global Search, /search page, 5-column Footer, 20-FAQ upgrade & Studio Promo funnel" },
  { sha: "62c29aa", date: "2026-12-10", scope: "Homepage Showcase", summary: "Studio split-panel SEO suite, 3-column diagnostic Bento & Social Hub with brand SVGs" },
  { sha: "e76073c", date: "2026-12-06", scope: "Internal Linking P3/4", summary: "Server-side link verifier, duplicate-intent preflight, inbound reverse-link API & tests" },
  { sha: "1dcf1af", date: "2026-12-06", scope: "Internal Linking P2", summary: "Postgres studio_site_pages GIN FTS migration, recursive sitemap-index sync & API" },
  { sha: "6aa8ecf", date: "2026-12-06", scope: "Writer V4 Scale", summary: "Compact section/enrichment payloads by 80% & guarantee 100% editorial completion" },
  { sha: "ed416a4", date: "2026-12-05", scope: "R2 CDN", summary: "Offloaded ~250 MB (450 files) to assets.doitwithai.tools and resolved 403 hotlink blocks" },
  { sha: "a4987d8", date: "2026-12-05", scope: "P0 Isolation", summary: "Scope stores & Writer IndexedDB by user.id + sign-out fencing + no-store" },
];
