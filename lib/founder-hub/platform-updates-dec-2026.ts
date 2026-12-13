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
    "Platform Updates, Admin Studio Telemetry, AI Evals, Studio UX & 121-Tool Ecosystem Log (Dec 4–12, 2026)",
  subtitle:
    "Sprints 20–37 shipped across preview & Studio Admin: Platform-scoped Social Studio pre-generation, Keyword-to-Social multi-platform generator with per-platform locks & 3-dot row menu, cross-bundle WAE telemetry attribution fix + Admin Console per-platform Social & Public Tools tables, Complete 121/121 standalone tool design & SEO/AEO/GEO upgrade, standalone Studio Admin console redesign with 4-level Cloudflare Analytics Engine V2 telemetry, privacy-safe AI Agent evaluations + 👍/👎 feedback & opt-out governance, Studio Keywords/On-Page deep-links & Social Studio render guards, Homepage HomeJourney + Prompt Vault showcase, Custom Workspaces, 7-day Trash, Smart Scheduling, Internal Linking V2, Writer V4, and ~250 MB R2 CDN offload.",
  lastUpdated: "2026-12-13",
  branch: "codex/infographic-studio-redesign",
  productionBranchPolicy: "production-cloudflare untouched",
  docPath: "docs/PLATFORM_UPDATES_LOG_DEC_2026.md",
  kpis: [
    { label: "Sprints Shipped", value: "Sprints 20–38", note: "Dec 4 – Dec 13, 2026" },
    { label: "Standalone Tools Upgraded", value: "121 / 121", note: "116 full + 5 redirects · 100% done" },
    { label: "Admin Telemetry & AI QA", value: "4-Level + Evals", note: "WAE V2 · 👍/👎 feedback · opt-out" },
    { label: "Scale & Infrastructure", value: "10K+ / 250 MB", note: "Postgres GIN FTS · R2 CDN · DO Alarms" },
  ],
};

export const DEC_2026_SPRINTS: Dec2026SprintItem[] = [
  {
    sprintNumber: 38,
    date: "2026-12-13",
    title:
      "Legal Compliance Pages, Paddle Customer Portal, Content Moderation Guard & Founder Playbook",
    category: "Compliance, Billing UX & AI Safety",
    status: "Completed & Live",
    summary:
      "Rewrote /terms-and-conditions, /privacy, and /refund-policy for Paddle Merchant of Record & GDPR/CCPA readiness, added 1-click Paddle Customer Portal billing/invoice management on /studio/usage, linked /refund-policy in site footer, wired pre-flight content moderation across core Studio AI routes, and documented the full Founder Compliance Playbook.",
    highlights: [
      "Paddle MoR & GDPR/CCPA Legal Suite: Rewrote Terms of Service (solo founder Sufian Mustafa, Paddle MoR, Acceptable Use Policy, AI output disclaimer, DMCA notice), Privacy Policy (Workspace Contract Storage vs. 30-day opt-out AI Quality Debugging logs, no foundational model training, full sub-processor list, transactional vs. opt-in marketing email rules), and Refund Policy (14-day window + Customer Portal).",
      "1-Click Paddle Customer Portal: Added POST /api/billing/portal + Manage Billing & Invoices button on /studio/usage so paid users can download PDF invoices, update payment cards, and self-cancel subscriptions.",
      "Pre-Flight Content Moderation Guard: Added lib/safety/content-moderation.server.ts wired before quota consumption into /api/studio/copilot, /api/studio/social-generate, /api/studio/discover-keywords, and /api/writer-workspace/jobs (HTTP 422 without charging quota), plus Terms/Privacy notice on AuthPageClient and full Founder Playbook in docs/FOUNDER_COMPLIANCE_LEGAL_AND_BILLING_PLAYBOOK.md.",
    ],
    commits: ["codex/infographic-studio-redesign (Sprint 38)"],
    filesTouched: [
      "app/terms-and-conditions/page.jsx",
      "app/privacy/page.jsx",
      "app/refund-policy/page.tsx",
      "components/Footer/index.tsx",
      "features/studio/AuthPageClient.tsx",
      "app/api/billing/portal/route.ts",
      "features/studio/StudioUsageClient.tsx",
      "lib/safety/content-moderation.server.ts",
      "docs/FOUNDER_COMPLIANCE_LEGAL_AND_BILLING_PLAYBOOK.md",
    ],
  },
  {
    sprintNumber: 37,
    date: "2026-12-12",
    title:
      "Platform-Scoped Social Studio Pre-Generation & Keyword Research 3-Dot Social Multi-Platform Generator",
    category: "Social Studio & Keyword Research UX",
    status: "Completed & Live",
    summary:
      "Scoped standalone social posts strictly to their target platform(s), moved AI caption generation upfront with instant top-of-list refresh and zero post-open spinner, and upgraded Keyword Research with a Writer-consistent 3-dot action menu plus Social-Only multi-platform generation with per-platform lock states.",
    highlights: [
      "Platform-Scoped Standalone Posts: Standalone posts created inside a specific social studio (e.g. Instagram or Facebook) store targetPlatforms and appear only in that platform, while full articles written in Content Writer continue appearing across all 10 social platforms.",
      "Upfront Pre-Generation & Instant Top-of-List Refresh: Standalone creation runs /api/studio/social-generate upfront with an animated progress bar, caches the structured payload via saveStructuredSocialRecord, prepends the new post immediately to local state (no manual reload), and opens the workbench completely ready.",
      "Keyword Research 3-Dot Menu & Social-Only Multi-Platform Picker: Replaced inline row buttons with a viewport-safe 3-dot (⋯) menu offering Write Full Article and Generate Social Post(s) Only (1 platform, multi-select, or All Unlocked) with live per-platform lock badges (Generated ✓ + direct Open link).",
    ],
    commits: ["codex/infographic-studio-redesign (Sprint 37)"],
    filesTouched: [
      "lib/studio/social-infographic-bridge.ts",
      "features/studio/StudioSocialClient.tsx",
      "features/studio/StudioKeywordsClient.tsx",
    ],
  },
  {
    sprintNumber: 36,
    date: "2026-12-12",
    title:
      "Cross-Bundle Telemetry Attribution Fix & Admin Console Per-Platform Social / Public Tools Breakdown",
    category: "Admin Telemetry & Observability",
    status: "Completed & Live",
    summary:
      "Fixed cross-bundle AsyncLocalStorage isolation so every Studio LLM call inherits its exact feature and social:<platform> attribution in Cloudflare WAE, and shipped interactive Admin Console tables, filters, sort controls, and asset bundling fixes for Social Media platforms and Public Tools.",
    highlights: [
      "Global Symbol ALS Singleton & Social Platform Extraction: Anchored telemetry AsyncLocalStorage on globalThis[Symbol.for('doitwithai.studio.telemetryAls')], mapped all Studio tabs cleanly, and extracted target social platforms via non-destructive request.clone().json().",
      "Admin Console Per-Platform & Public Tools Tables: Added dedicated Social Media Platform Breakdown and Public Free Tools & Public AI Agent tables with pool/group filters, 6 sort modes, search, and expandable Inspect Other / General audit rows.",
      "Worker Asset Bundling Fix: Updated scripts/prepare-shell.mjs and scripts/package-demo.mjs in codex/studio-admin-standalone to preserve <script src='/telemetry-breakdown.mjs'> and bundle telemetry-breakdown.css/.mjs into .preview/assets/, plus added tab-click and fallback fetch hooks.",
    ],
    commits: ["825b47d", "9b1c4b9", "a6e7c9f"],
    filesTouched: [
      "lib/studio/telemetry.server.ts",
      "admin: src/analytics-telemetry.mjs",
      "admin: public/telemetry-breakdown.mjs",
      "admin: scripts/prepare-shell.mjs",
      "admin: scripts/package-demo.mjs",
    ],
  },
  {
    sprintNumber: 35,
    date: "2026-12-12",
    title:
      "Complete 121 / 121 Standalone Tool Ecosystem Upgrade (Unified Design, Light/Dark Parity & 2026 SEO/AEO/GEO)",
    category: "PLG SEO & Design System",
    status: "Completed & Live",
    summary:
      "Completed a unified visual, UX, and 2026 SEO/AEO/GEO upgrade across the entire standalone browser tool catalog (116 full-page upgrades + 5 clean redirect stubs = 121 / 121 accounted, alongside the 2 untouched benchmark pages), standardizing every tool on the reusable ToolSupportSections architecture.",
    highlights: [
      "Unified Design & Content Architecture Across All Tools: Every standalone tool page now ships with a 50-word AEO Quick Answer, 3-step visual workflow, 3 differentiators, research-grounded 2026 comparison tables, Best Practices & Mistakes playbooks, 6 concrete use cases, My DIY Studio (/studio/*) promo cards, 6 verified related tool links, 3 visual /prompts/* cards, and 3 editorial guide cards.",
      "Technical SEO, Dynamic OG & Schema Parity: Upgraded every page with dynamic /api/og social cards, complete @graph JSON-LD (WebApplication + SoftwareApplication, BreadcrumbList, HowTo, and 8-item FAQPage), Brand Blue (#5271FF / #4361EE) Light/Dark contrast parity, and smooth CSS grid accordion animations in ToolFaq.",
      "Encoding & Hygiene Cleanup: Eliminated UTF-8 mojibake artifacts across legacy tool pages, verified every internal /tools/<slug> cross-link against live routes, and completed the 39-batch rollout with 0 tools remaining.",
    ],
    commits: ["8ac4e79", "4ee3ee5", "5859440", "7805915", "1024d93", "a35b8cb", "5bc1188", "e8a8f99"],
    filesTouched: [
      "features/tool-ui/ToolSupportSections.tsx",
      "features/tool-ui/ToolFaq.tsx",
      "app/tools/*/page.tsx (116 upgraded standalone tool pages)",
    ],
  },
  {
    sprintNumber: 34,
    date: "2026-12-11",
    title:
      "Homepage Modernization (HomeJourney & Marquee), Brand Blue Hero Polish & Dynamic Prompt Vault Showcase",
    category: "Brand Design & Frontend UX",
    status: "Completed & Live",
    summary:
      "Restored and modernized the animated HomeJourney 3-step workflow, redesigned the ecosystem marquee and prompt cards, restored Brand Blue (#5271FF) hero accents and production press buttons, and launched the interactive Prompt Vault showcase on /ai-content-writer.",
    highlights: [
      "Homepage & Hero Polish: Restored modernized HomeJourney, redesigned the unified ecosystem marquee and prompt guide cards, restored Brand Blue (#5271FF) hero accents and production press buttons, and boosted subtle animated hero connection lines.",
      "Dynamic Prompt Vault & Guides: Added the interactive Prompt Vault showcase (with live {{variable}} brief injection) to /ai-content-writer and a dedicated Prompt Guides listing section on the Homepage.",
      "Cleaner Writer Prompt UX: Simplified the Writer prompt panel to reduce visual friction and keep focus on article drafting.",
    ],
    commits: ["e6ac472", "2eda6ad", "25c5ab4"],
    filesTouched: [
      "app/page.tsx",
      "app/ai-content-writer/page.tsx",
      "components/HomeJourney.tsx",
      "features/writer-workspace/WriterWorkspace.tsx",
    ],
  },
  {
    sprintNumber: 33,
    date: "2026-12-11",
    title:
      "Studio Keywords API Reliability, On-Page ?url/?keyword Deep-Links & Social Studio Long-Article Render Guard",
    category: "Studio APIs & Bug Fixes",
    status: "Completed & Live",
    summary:
      "Eliminated silent sitemap-fallback keyword bugs, raised sitemap discovery limits with safe payload capping, wired ?url and ?keyword deep-links directly into Studio On-Page workspaces, and resolved Social Studio render crashes on long articles.",
    highlights: [
      "Keyword Discovery API Hardening: Removed silent sitemap-fallback keyword generation in /api/studio/discover-keywords (using valid UPSTREAM_UNAVAILABLE StudioErrorCode handling), filtered legacy sitemap-fallback keywords, raised sitemap cap to 1,000 URLs, and capped discovery payloads to 400 URLs.",
      "Direct Keyword-to-On-Page Deep-Linking: Passed ?url and ?keyword params from Keyword Research review links into StudioOnPageClient and StudioOnPageV3Workspace with automatic saved-audit restore or immediate live audit execution.",
      "Social Studio & Writer Table Stability: Sanitized long articles inside socialDrafts and guarded the Social Studio render path against crashes, and finalized the directly resizable Article column + pure ⋯ overflow actions menu in Studio Writer.",
    ],
    commits: ["e2474d9", "81bf325", "77e4d3e", "79911a1", "2ae9069", "3e3c898"],
    filesTouched: [
      "app/api/studio/discover-keywords/route.ts",
      "features/studio/StudioKeywordsClient.tsx",
      "features/studio/StudioOnPageClient.tsx",
      "features/studio/StudioOnPageV3Workspace.tsx",
      "features/studio/StudioSocialClient.tsx",
      "features/studio/StudioWriterClient.tsx",
    ],
  },
  {
    sprintNumber: 32,
    date: "2026-12-11",
    title:
      "Privacy-Safe AI Agent Evaluations, 👍/👎 Feedback Loop, Opt-Out Governance & Admin Triage Console",
    category: "AI Quality & Observability",
    status: "Completed & Live",
    summary:
      "Built an end-to-end privacy-safe AI evaluation pipeline across all 4 assistant surfaces (Public SiteAssistant, DoIt AI, Studio Copilot, Article AI) using Cloudflare ctx.waitUntil and write-only SECURITY DEFINER RPCs, paired with 👍/👎 user feedback, opt-out controls, and a full Studio Admin AI Agents triage view.",
    highlights: [
      "Reliable Edge Eval Persistence: Added privacy-safe AI eval database migration, write-only SECURITY DEFINER RPCs for ingest/feedback, Cloudflare ctx.waitUntil non-blocking persistence, and per-turn token/cost tracking across SiteAssistant, DoIt AI, Studio Global Drawer, and Article AI.",
      "User Feedback, Auth Attribution & Privacy Toggle: Shipped reusable AiFeedbackBar (👍/👎) across all 4 AI surfaces, attached Bearer JWT attribution for signed-in users, fixed the navbar Public AI link, and added an AI quality logging opt-out toggle in StudioGlobalDrawer.",
      "Studio Admin AI Agents Console (codex/studio-admin-standalone): Built owner-only /api/ai-evals (with projectId filtering) + triage APIs, Overview AI Agent KPI & token/cost summary, inspection modal, scoped Account/Website AI Chats tabs, and Article AI Chats deep-links.",
    ],
    commits: ["0404ac2", "be02778", "3e8937e", "d912fd2", "ead7766", "0ae7427", "42f1eaa", "f3648f8", "237b76f", "e8e195b", "3337522", "a803841"],
    filesTouched: [
      "lib/ai/ai-evals.server.ts",
      "components/ai/AiFeedbackBar.tsx",
      "features/studio/StudioGlobalDrawer.tsx",
      "features/do-it-ai/DoItAiDashboardClient.tsx",
      "components/SiteAssistant.tsx",
      "admin-repo (codex/studio-admin-standalone): /api/ai-evals & AI Agents triage UI",
    ],
  },
  {
    sprintNumber: 31,
    date: "2026-12-11",
    title:
      "Standalone Studio Admin Console Redesign & 4-Level Cloudflare Analytics Engine V2 Telemetry",
    category: "Admin Console & Edge Telemetry",
    status: "Completed & Live",
    summary:
      "Redesigned the owner-only Studio Admin console (codex/studio-admin-standalone) into a dark-first Brand Blue SaaS console with Light Mode toggle, and shipped a zero-loop, fail-open 4-level Cloudflare Analytics Engine V2 telemetry pipeline covering Global, User, Website/Custom Workspace, and Per-Article API & LLM attribution.",
    highlights: [
      "Studio Admin SaaS Redesign & Data Fixes: Launched dark-first Brand Blue UI with Light Mode toggle, v2/v5 Supabase RPCs for Custom Workspaces, Social Posts, and searchable Accounts, real section-based article wordCount, exposed project_id in account_workspaces_v2, ?fresh=1 cache bypass, and manual account refresh.",
      "4-Level Cloudflare Analytics Engine V2 Emitter: Built fail-open HTTP, LLM, grounded search, and image telemetry emitter (STUDIO_TELEMETRY) wired into the Studio LLM gateway, WriterJobs DO alarms, Studio DoIt AI chat, Custom Brand Profile UUIDs, and Writer editor projectId.",
      "Admin Telemetry Reader, 5-Subtab API/LLM View & 60m Live Timeline: Replaced unsupported WAE SQL IF()/GREATEST() functions, added Edge GraphQL + WAE SQL queries with unit tests, decluttered Overview, shipped dedicated full-width 5-subtab API & LLM and Public Tools tabs, article title matching, and a zero-cost 60m live minute timeline.",
    ],
    commits: ["5bffed0", "3de3801", "0f9dbb9", "820bd76", "058eee3", "6116a02", "6ad9e21", "89dfde7", "9ff0c4f", "152842b", "86a7ab2", "799b45a", "3ea527f", "65551f6"],
    filesTouched: [
      "lib/telemetry/telemetry.server.ts",
      "features/writer-workspace/background-writer-do.ts",
      "admin-repo (codex/studio-admin-standalone): Analytics Engine V2 reader, 5-subtab API/LLM & Overview UI",
    ],
  },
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
      "Tool Support Architecture Launch (Batches 1–17), Prompts Hub Cards & Unified Studio Promo Funnel",
    category: "PLG SEO & Growth Engineering",
    status: "Completed & Live",
    summary:
      "Launched the reusable benchmark ToolSupportSections component across initial Batches 1–17, upgraded all prompt guides with responsive author & Studio promo cards, unified the Studio promo funnel across tools, and proxied browser Sanity queries through /api/sanity-query.",
    highlights: [
      "Reusable Benchmark Foundation: Created ToolSupportSections.tsx and completed initial Batches 1–17 covering SEO, technical, linking, and local tools (later scaled to 121/121 in Sprint 35).",
      "Prompts Hub & Tool Promo Funnel: Shipped PromptAuthorBar and context-aware PromptStudioPromoCard across prompt guides, upgraded StudioPromoBanner secondary CTAs, and added Gemini-style wave dot feedback to the auto-grounded Site Assistant.",
      "Reliability & SSR Proxy: Added /api/sanity-query to proxy browser Sanity queries cleanly and upgraded /tools and /ai-seo hero sections.",
    ],
    commits: ["5365f6d", "7e8b2f8", "8312c8b", "7717b84", "1a94c35", "8ac4e79", "eeb5c0a", "9ec2ee3"],
    filesTouched: [
      "features/tool-ui/ToolSupportSections.tsx",
      "features/tool-ui/StudioPromoBanner.tsx",
      "app/api/sanity-query/route.ts",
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
    date: "2026-12-13",
    area: "Founder Compliance, Paddle MoR, GDPR & AI Safety",
    decision:
      "Lock 4-layer compliance architecture: Paddle MoR + Customer Portal (/api/billing/portal), solo founder legal identity (Sufian Mustafa) strictly separated from marketing copy, Workspace Contract Storage vs. 30-day opt-out AI Quality Debugging logs (zero foundational model training), transactional-only signup emails (strict opt-in for marketing), and pre-flight backend AUP moderation before quota charges.",
    rationale:
      "Satisfies Paddle Domain Review & <0.65% chargeback hygiene, aligns with GDPR/EDPB Opinion 28/2024 and UK PECR email rules, protects against illegal user-generated content without charging quotas on blocked prompts, and keeps legal pages cleanly transferable if Stripe is ever added later. Full reference in docs/FOUNDER_COMPLIANCE_LEGAL_AND_BILLING_PLAYBOOK.md.",
  },
  {
    date: "2026-12-13",
    area: "Public SaaS Copywriting Standard (Zero Internal Jargon)",
    decision:
      "Never leak founder brainstorming shorthand, UI layout descriptions, or internal build versions (e.g., 'Standalone Keyword Tool', 'Top-of-Sidebar Discovery Engine', 'Infographic Studio V5') into public marketing pages, CTAs, or customer UI. Always translate internal terms into industry-standard SaaS product English while preserving internal code identifiers. Documented permanently in docs/PUBLIC_SAAS_COPYWRITING_STANDARDS.md.",
    rationale:
      "Prevents AI assistants from copying conversational shorthand verbatim into production copy and keeps DoItWithAI's public brand voice crisp, trustworthy, and on par with top-tier SaaS platforms.",
  },
  {
    date: "2026-12-12",
    area: "Unified Tool Ecosystem Architecture (121 / 121 Complete)",
    decision:
      "Standardize every standalone tool page on ToolSupportSections (50-word AEO Quick Answer, 2026 comparison matrix, Best Practices/Mistakes playbook, My DIY Studio promo card, 6 verified related tools, 3 prompt packs, 3 guides, dynamic /api/og, and complete @graph JSON-LD with HowTo + 8-item FAQPage).",
    rationale:
      "Turns all 121 standalone tools into a cohesive, high-converting PLG SEO & AEO/GEO acquisition funnel into DoItWithAI Studio with consistent Brand Blue Light/Dark parity.",
  },
  {
    date: "2026-12-11",
    area: "Privacy-Safe AI Evaluation & User Opt-Out Governance",
    decision:
      "Persist AI assistant evaluation turns asynchronously via Cloudflare ctx.waitUntil and write-only SECURITY DEFINER RPCs, pair every AI surface with 👍/👎 AiFeedbackBar, and provide a user-facing AI quality logging opt-out toggle in StudioGlobalDrawer.",
    rationale:
      "Gives the founder full visibility into AI response quality, tokens, and cost per surface and article without adding latency or compromising user privacy controls.",
  },
  {
    date: "2026-12-11",
    area: "Zero-Loop 4-Level Cloudflare Analytics Engine V2 Telemetry",
    decision:
      "Emit fail-open STUDIO_TELEMETRY across Global, User, Website/Custom Workspace UUID, and Per-Article projectId scopes (including Durable Object alarms and grounded search calls), queried via WAE SQL + Edge GraphQL in the standalone Studio Admin console.",
    rationale:
      "Delivers zero-cost, real-time API/LLM cost and latency observability down to individual articles without ever risking recursive telemetry loops or blocking user requests.",
  },
  {
    date: "2026-12-11",
    area: "Honest Keyword Discovery & Direct On-Page Deep-Linking",
    decision:
      "Ban silent sitemap-fallback keyword generation (return explicit UPSTREAM_UNAVAILABLE errors instead), cap discovery payloads safely at 400 URLs, and deep-link ?url and ?keyword straight into Studio On-Page workspaces.",
    rationale:
      "Prevents misleading low-quality fallback keywords and turns Keyword Research into a 1-click diagnostic workflow.",
  },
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
  { sha: "e8a8f99", date: "2026-12-12", scope: "Tool Ecosystem", summary: "Completed 121 / 121 standalone tool design, Light/Dark parity & 2026 SEO/AEO/GEO upgrades (Batches 1–39)" },
  { sha: "25c5ab4", date: "2026-12-11", scope: "Homepage & Writer", summary: "Restored modernized HomeJourney, redesigned marquee & prompt cards, boosted hero lines & simplified writer prompt panel" },
  { sha: "2eda6ad", date: "2026-12-11", scope: "Hero Brand Polish", summary: "Restored Brand Blue #5271FF hero accents, production press buttons & subtle animated lines" },
  { sha: "e6ac472", date: "2026-12-11", scope: "Prompt Vault", summary: "Added dynamic Prompt Vault showcase on /ai-content-writer & Prompt Guides listing on Homepage" },
  { sha: "2ae9069", date: "2026-12-11", scope: "Studio On-Page", summary: "Wired ?url and ?keyword deep-links in StudioOnPageV3Workspace with auto-restore or immediate audit" },
  { sha: "77e4d3e", date: "2026-12-11", scope: "Studio Keywords", summary: "Removed silent sitemap fallback, raised sitemap cap to 1,000, capped payload to 400 URLs & fixed UPSTREAM_UNAVAILABLE code" },
  { sha: "f3648f8", date: "2026-12-11", scope: "AI Evals & UX", summary: "Wired Bearer JWT attribution, AiFeedbackBar (👍/👎) across all 4 AI surfaces & quality logging opt-out toggle" },
  { sha: "d912fd2", date: "2026-12-11", scope: "AI Evals Engine", summary: "Switched AI eval ingest to Cloudflare ctx.waitUntil + write-only SECURITY DEFINER RPCs with per-turn token/cost tracking" },
  { sha: "a803841", date: "2026-12-11", scope: "Admin AI Agents", summary: "Shipped Admin AI Agents Overview KPI, /api/ai-evals triage console, scoped Account/Website AI Chats & Article deep-links" },
  { sha: "3ea527f", date: "2026-12-11", scope: "Admin Telemetry", summary: "Built full-width 5-subtab API & LLM view, Public Tools tab, 60m live timeline, real wordCount & project_id attribution" },
  { sha: "6ad9e21", date: "2026-12-11", scope: "WAE V2 Emitter", summary: "Upgraded fail-open STUDIO_TELEMETRY to V2 4-level attribution across LLM gateway, DO alarms, DoIt AI & Writer projectId" },
  { sha: "81bf325", date: "2026-12-11", scope: "Social Studio Fix", summary: "Sanitized long articles in socialDrafts and guarded Social Studio render path against crashes" },
  { sha: "9ff0c4f", date: "2026-12-10", scope: "Admin Console UI", summary: "Redesigned standalone Studio Admin console with dark-first Brand Blue SaaS UI, Light Mode toggle & v2/v5 RPCs" },
  { sha: "e2474d9", date: "2026-12-10", scope: "Writer Table UX", summary: "Added directly resizable Article column, pure ⋯ overflow actions menu & smooth ToolFaq grid accordion animation" },
  { sha: "0f60369", date: "2026-12-11", scope: "Custom Workspaces", summary: "Completed website-free Custom Workspaces end-to-end with zero sitemap leakage & instant ?autoDiscover=1 onboarding" },
  { sha: "c37abba", date: "2026-12-11", scope: "Calendar Lifecycle", summary: "Clear scheduled Planner slots on immediate generation, 7-day Trash retention & live cross-tab article sync" },
  { sha: "343f881", date: "2026-12-11", scope: "Auth / JWT Fix", summary: "Move DoIt AI chat cloud sync from JWT user_metadata to studio_ai_threads table" },
  { sha: "490097e", date: "2026-12-10", scope: "Smart Scheduling", summary: "Live schedule countdown, clickable reschedule modal, 2-min lock & 15-min slot conflict guard" },
  { sha: "59c8651", date: "2026-12-10", scope: "Nav & Search", summary: "Cmd+K Global Search, /search page, 5-column Footer, 20-FAQ upgrade & Studio Promo funnel" },
  { sha: "e76073c", date: "2026-12-06", scope: "Internal Linking P3/4", summary: "Server-side link verifier, duplicate-intent preflight, inbound reverse-link API & tests" },
  { sha: "6aa8ecf", date: "2026-12-06", scope: "Writer V4 Scale", summary: "Compact section/enrichment payloads by 80% & guarantee 100% editorial completion" },
  { sha: "ed416a4", date: "2026-12-05", scope: "R2 CDN", summary: "Offloaded ~250 MB (450 files) to assets.doitwithai.tools and resolved 403 hotlink blocks" },
  { sha: "a4987d8", date: "2026-12-05", scope: "P0 Isolation", summary: "Scope stores & Writer IndexedDB by user.id + sign-out fencing + no-store" },
];
