# DoItWithAI.tools — Platform Updates, Architecture Decisions & Engineering Log (Dec 4–12, 2026)

**Branch:** `codex/infographic-studio-redesign` (Preview — `production-cloudflare` strictly untouched)  
**Admin Console Branch:** `codex/studio-admin-standalone` (Owner-only Cloudflare Workers Console)  
**Preview Environment:** `https://codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`  
**Static Asset CDN:** `https://assets.doitwithai.tools` (Cloudflare R2 bucket: `doitwithai-assets`)  
**Log Window:** December 4, 2026 – December 12, 2026  
**Published to Founder Hub:** `/founder-hub` (`PlatformUpdatesDec2026Section` · Sprints 20–37)

---

## Permanent Engineering & Founder Design Mandates

- **Senior Full-Stack Systems Engineering Standard:** Every feature, bug fix, and infrastructure change must be audited end-to-end (frontend + backend + Cloudflare Workers + Supabase) and built as a **durable, multi-user scalable architecture**—never a temporary band-aid workaround.
- **Brand Color, Light/Dark Parity & Progressive Focal Reveal:** Always use DoItWithAI Brand Blue (`#5271FF` / `#4A6CF7`) rather than competitor purples, enforce full Light Mode + Dark Mode contrast parity on every component, and lead interactive showcases with one focused action before revealing downstream results.
- **Zero-Loop, Fail-Open 4-Level Telemetry:** All HTTP, LLM, grounded search, image, and Durable Object calls emit fail-open Cloudflare Analytics Engine V2 telemetry (`STUDIO_TELEMETRY`) attributed across 4 levels (Global, User, Website/Custom Workspace UUID, and Per-Article `projectId`) without blocking user latency.
- **Privacy-Safe AI Evaluation & User Opt-Out Governance:** Every AI assistant surface (Public SiteAssistant, DoIt AI, Studio Global Drawer, Article AI) persists evaluation turns asynchronously via `ctx.waitUntil` + write-only `SECURITY DEFINER` RPCs, captures 👍/👎 feedback via `AiFeedbackBar`, and honors user-controlled AI quality logging opt-out.
- **Website-Free Custom Workspaces Policy:** Creators and pre-launch brands without a website use `Custom Workspace` (`sourceType: "brand-profile"` internally) with niche-tailored Keyword Research, Writer, Planner, Social, Email, and DoIt AI—while website-only SEO workbenches (On-Page, Technical, Off-Page) remain visible-but-locked with 1-click website upgrade and zero sitemap/URL leakage.
- **Linear-Grade SaaS Table Craft & Safe Deletion:** Primary title columns must be directly resizable, cell-level vertical gridlines are omitted in favor of clean horizontal dividers, row actions live inside a viewport-safe pure `⋯` overflow menu (never exposed Trash icons next to primary buttons), and deletions use confirmation modals + 7-day Trash retention with exact timestamp/status restore.
- **Evergreen Lowest-Tier Model Policy:** Never hardcode retired Gemini 2.5/2.0 model IDs. Always lead with `gemini-flash-lite-latest`, falling back to `gemini-flash-latest` and Groq.
- **Auth & JWT Hygiene:** Never store unbounded chat histories in Supabase JWT `user_metadata`; persist in dedicated Postgres tables (`studio_ai_threads`) and keep preview Supabase envs inlined in server bundles.
- **Flagship Brand Consolidation Path (Locked Dec 8, 2026):** `doitwithai.tools` is on the consolidation path into **ContentGrit** (`contentgrit.com`) as a unified Content OS & Content Authority (CA) platform.
- **Branch Safety & Documentation Parity:** Work strictly on `codex/infographic-studio-redesign` (and `codex/studio-admin-standalone` for Admin Console) until formal sign-off for `production-cloudflare`, and publish every major sprint to both `docs/` and `/founder-hub`.

---

## Chronological Sprint Log (Dec 4–12, 2026)

### Sprint 37 (2026-12-12) — Platform-Scoped Social Studio Pre-Generation & Keyword-to-Social Multi-Platform Generator
- **Social Studio Platform Scoping & Instant Pre-Generation:**
  - Added `targetPlatforms` scoping to standalone social campaigns (`lib/studio/social-infographic-bridge.ts`) so standalone posts created inside a specific social platform studio (e.g. Instagram or Facebook) appear **only** on that target platform, while full articles written in Content Writer continue appearing across all 10 social platforms.
  - Upgraded standalone post creation in `StudioSocialClient` to run `/api/studio/social-generate` **upfront** with a live animated progress bar, persist the generated structured payload immediately via `saveStructuredSocialRecord`, prepend the new post synchronously to the top of the platform's list (zero manual page reload), and open the workbench with copy & 4 infographic styles ready immediately (eliminating the post-open "Generating..." spinner).
- **Keyword Research 3-Dot Action Menu & Social-Only Multi-Platform Generation:**
  - Replaced inline Keyword Research row buttons with a viewport-safe **3-dot (`⋯`) floating action menu** matching Content Writer (`StudioWriterClient`) for cross-Studio UX consistency.
  - Added **Generate Social Post(s) Only** directly from any keyword row without writing a full article: users can select **1 platform**, **multiple platforms**, or **Select All Unlocked** across all 10 social platforms with live per-platform generation progress.
  - Enforced **per-platform lock state** (`getLockedSocialPlatformsForKeyword`): any platform already generated for a keyword is marked **Locked / Generated ✓** (preventing duplicates) with a direct `Open →` link to that platform's workbench, while remaining platforms stay unlocked and selectable.

### Sprint 36 (2026-12-12) — Global Telemetry Attribution Fix & Admin Console Per-Platform Social / Public Tools Breakdown
- **Commits:** `825b47d` (main app preview), `9b1c4b9` & `a6e7c9f` (Admin Console `codex/studio-admin-standalone`)
- **Cross-Bundle Telemetry Context & Complete Route Classification:**
  - Fixed OpenNext/Cloudflare cross-bundle `AsyncLocalStorage` isolation in `lib/studio/telemetry.server.ts` by anchoring the ALS singleton on `globalThis[Symbol.for("doitwithai.studio.telemetryAls")]`, ensuring every LLM call inherits its route's `scope`, `category`, and `social:<platform>` tag instead of falling into `other`.
  - Expanded route classification to cover all Studio tabs (`keywords`, `articles`, `social`, `email`, `on-page`, `technical`, `off-page`, `planner`, `vault`, `website-builder`, `studio-ai-chat`, `onboarding`) and added non-destructive `request.clone().json()` platform extraction (`social:facebook`, `social:instagram`, `social:linkedin`, etc.).
- **Admin Console Breakdown Tables, Interactive Filters & Build Pipeline Fix:**
  - Added dedicated **Social Media Platform Breakdown** and **Public Free Tools & Public AI Agent** tables, pool/group filters, sort modes (Most Tokens, Most AI Calls, Most HTTP, Highest Cost, Least Used, Latest Used), search inputs, and an expandable `Inspect Other / General` audit drawer in `codex/studio-admin-standalone`.
  - Fixed `scripts/prepare-shell.mjs` and `scripts/package-demo.mjs` so `<script src="/telemetry-breakdown.mjs">` and `telemetry-breakdown.css` are preserved and bundled into `.preview/assets/` on Cloudflare Workers builds, and added tab-click + initial-load fallback hooks in `public/telemetry-breakdown.mjs`.

### Sprint 35 (2026-12-10 to 2026-12-12) — Unified Full-Catalog Standalone Tool Ecosystem Upgrade (121 / 121 Complete)
- **Commits:** `8ac4e79` → `e8a8f99` (Batches 1–39 complete; hourly schedule marked completed)
- **Unified Ecosystem Upgrade:**
  - Completed a unified design, UX, and 2026 SEO/AEO/GEO overhaul across the entire catalog of standalone browser tools (**116 full-page upgrades + 5 clean redirect stubs = 121 / 121 accounted**, alongside the 2 untouched benchmark pages `/tools/blog-section-infographic-generator` and `/tools/quote-stat-testimonial-card-studio`).
  - Standardized every standalone tool page on the reusable `ToolSupportSections` architecture: 50-word AEO Quick Answer, 3-step visual workflow, 3 differentiators, research-grounded 2026 comparison matrices, Best Practices & Mistakes playbooks, 6 concrete industry use cases, context-aware My DIY Studio (`/studio/*`) promo cards, 6 verified related tool links, 3 visual `/prompts/*` cards, and 3 editorial guide cards.
  - Upgraded technical SEO & polish across the board: dynamic `/api/og` social cards, valid `@graph` JSON-LD (`WebApplication` + `SoftwareApplication`, `BreadcrumbList`, `HowTo`, and 8-item `FAQPage`), Brand Blue (`#5271FF` / `#4361EE`) Light/Dark contrast parity, smooth CSS grid accordion animations in `ToolFaq` (`4ee3ee5`), and full UTF-8 mojibake cleanup across legacy tool pages.

### Sprint 34 (2026-12-11) — Homepage Modernization, Brand Blue Hero Polish & Dynamic Prompt Vault Showcase
- **Commits:** `e6ac472`, `2eda6ad`, `25c5ab4`
- **Homepage & Hero Redesign:**
  - Restored and modernized the animated `HomeJourney` 3-step workflow section, redesigned the unified ecosystem marquee and prompt cards, restored DoItWithAI Brand Blue (`#5271FF`) hero accents, production press-style buttons, and boosted subtle animated hero connection lines.
- **Prompt Vault & Writer Panel Simplification:**
  - Shipped the dynamic **Prompt Vault** showcase (with live `{{variable}}` brief injection) on `/ai-content-writer` and the **Prompt Guides** listing section on the Homepage, while simplifying the Writer prompt panel for cleaner usability.

### Sprint 33 (2026-12-11) — Studio Keywords API Reliability, On-Page Deep-Links & Social Studio Render Guard
- **Commits:** `e2474d9`, `81bf325`, `77e4d3e`, `79911a1`, `2ae9069`, `3e3c898`
- **Keyword Discovery & On-Page Deep-Link Fixes:**
  - Removed silent sitemap-fallback keyword generation in `/api/studio/discover-keywords` (replacing with valid `UPSTREAM_UNAVAILABLE` `StudioErrorCode` error handling), filtered legacy sitemap-fallback keywords, raised sitemap discovery cap to 1,000 URLs, and capped discovery payloads to 400 URLs for reliability.
  - Wired `?url` and `?keyword` query parameter deep-links from Keyword Research review links directly into `StudioOnPageClient` and `StudioOnPageV3Workspace` with automatic saved-audit restore or immediate live audit execution.
- **Social Studio & Writer Table Hardening:**
  - Fixed Social Studio render crashes on long articles by sanitizing long content inside `socialDrafts` and guarding the render path (`81bf325`).
  - Finalized directly resizable Article column and pure `⋯` overflow actions menu in `StudioWriterClient` (`e2474d9`).

### Sprint 32 (2026-12-11) — Privacy-Safe AI Agent Evaluations, 👍/👎 Feedback Loop & Opt-Out Governance
- **Commits (Preview):** `0404ac2`, `be02778`, `3e8937e`, `17b590b`, `d912fd2`, `ead7766`, `0ae7427`, `42f1eaa`, `f3648f8`
- **Commits (Admin Console `codex/studio-admin-standalone`):** `237b76f`, `6ebea6f`, `e8e195b`, `3337522`, `7cd07af`, `a803841`
- **Privacy-Safe Eval Logging & Reliable Workers Persistence:**
  - Added privacy-safe AI agent evaluation database migration, write-only `SECURITY DEFINER` Supabase RPCs for ingest and feedback, Cloudflare `ctx.waitUntil` non-blocking persistence (guaranteeing AI chat turns persist cleanly on Workers), and per-turn token/cost tracking.
  - Wired evaluation logging across all four AI surfaces: **Public SiteAssistant**, **DoIt AI (`/do-it-ai`)**, **Studio Global Copilot Drawer**, and **Article AI Assistant**.
- **User Feedback, Signed-In Auth Attribution & Privacy Opt-Out:**
  - Shipped reusable `AiFeedbackBar` (👍/👎 quality signals) across SiteAssistant, ArticleAssistant, StudioGlobalDrawer, and `DoItAiDashboardClient`.
  - Attached signed-in Bearer JWT attribution for authenticated user eval linking, fixed the navbar Public AI link, and added a user-controlled **AI quality logging opt-out toggle** in `StudioGlobalDrawer`.
- **Admin AI Agents Evaluation & Triage Console:**
  - Built owner-only `/api/ai-evals` (with `projectId` filtering) + triage endpoints, Overview AI Agent KPI & token/cost summary, full AI Agents inspection modal & triage view, scoped Account/Website **AI Chats** tabs, and direct **Article AI Chats** deep-links.

### Sprint 31 (2026-12-10 to 2026-12-11) — Standalone Studio Admin Console Redesign & 4-Level Analytics Engine V2 Telemetry
- **Commits (Preview):** `5bffed0`, `3de3801`, `40d1f9c`, `0f9dbb9`, `820bd76`, `c24ebf6`, `058eee3`, `6116a02`, `6ad9e21`
- **Commits (Admin Console `codex/studio-admin-standalone`):** `89dfde7`, `9ff0c4f`, `7b1c6d3`, `152842b`, `bda01da`, `80e2aaa`, `86a7ab2`, `799b45a`, `c432af7`, `3ea527f`, `65551f6`
- **Standalone Studio Admin Console Redesign:**
  - Redesigned the owner-only Studio Admin console as a dark-first Brand Blue SaaS interface with Light Mode toggle, searchable Accounts directory, per-account & per-website activity views, and v2/v5 Supabase RPCs + Worker APIs for Brand Profiles (Custom Workspaces), Social Posts, and Accounts.
  - Fixed real article `wordCount` calculation from sections, exposed `project_id` in `account_workspaces_v2` for per-article attribution, and added fresh cache bypass (`?fresh=1`) + manual account refresh button.
- **Zero-Loop, Fail-Open 4-Level Cloudflare Analytics Engine V2 Telemetry:**
  - Built fail-open Cloudflare Analytics Engine HTTP, LLM, grounded search, and image telemetry emitter (`STUDIO_TELEMETRY`) wired into the Studio LLM gateway and `WriterJobs` Durable Object alarms.
  - Upgraded to **V2 4-level attribution** (Global, User, Website/Custom Workspace UUID, and Per-Article `projectId`) across Studio DoIt AI chat, Custom Brand Profiles, Writer editor `projectId`, and site-scoped paths.
  - Built the Admin telemetry reader with Edge GraphQL + WAE SQL (replacing unsupported WAE SQL `IF()`/`GREATEST()` functions), decluttered Admin Overview, added full-width **5-subtab API & LLM** and **Public Tools** views, article title matching, and a zero-cost **60-minute live minute-by-minute timeline**.

### Sprint 30 (2026-12-11) — Website-Free Custom Workspaces & Linear-Grade Content Writer Table Redesign
- **Commits:** `8ebc17e`, `4af7ff5`, `66f0357`, `a684951`, `1bd49f4`, `c556354`, `0fe147b`, `73dfab2`, `94588c8`, `ac0d1fc`, `0f60369`, `e2474d9`
- **Website-Free Custom Workspaces End-to-End:**
  - Added website-free workspace data model, cloud sync, hydration, website-free AI keyword discovery API (`workspaceType: "brand_profile"`), onboarding form, Workspace Hub cards, Switcher `Custom` badge, in-place Connect Website upgrade, and visible-but-locked SEO gates for On-Page, Technical, and Off-Page workbenches.
  - Eliminated the 25–30s silent wait on creation: `StudioOnboardingClient` saves immediately, renders a live `StudioPipelineProgressCard`, and redirects to `/studio/keywords?autoDiscover=1` where `StudioKeywordsClient` auto-triggers discovery with full multi-stage progress animation.
  - Removed all website/sitemap leakage across Keywords (niche-tailored progress copy, hidden `Sitemap` column and `Page Gaps` tab), Writer (`<Sparkles />` + `Custom Workspace` instead of `0 internal links`), OnboardingGate (`Active Workspace` + `Custom niche mode`), Overview, StudioShell, and Global Drawer.
- **Linear-Grade Content Writer & Articles Table (`StudioWriterClient.tsx`):**
  - Made the primary `Article & Meta` column directly resizable (`240px–760px`, persisted in `sessionStorage` with double-click reset).
  - Streamlined from 7 cramped columns to 5 data columns + a compact `56px` pure `⋯` overflow menu column (fixed-position, viewport-aware dropdown housing `Open in Editor`/`Resume Draft`, `Reschedule / Start Now`, `Repurpose to Social & Video`, `Repurpose to Email Newsletter`, `Copy Target Keyword`, and guarded `Move to Trash`—plus `Restore Article` & `Delete Permanently` in the Trash tab).
  - Softened Target Keyword pills and removed heavy cell-level vertical gridlines for a calm Linear/Vercel/Notion aesthetic.

### Sprint 29 (2026-12-11) — 7-Day Trash Retention, Honest Calendar Lifecycle, Live Cross-Tab Sync & Keyword Grounding
- **Commits:** `d2bdf02`, `9fa9c48`, `8739c14`, `db15cb0`, `fecf324`, `779b004`, `777c1f4`, `46294dd`, `6bb0879`, `a0b2c83`, `cefc69d`, `e213364`, `11cebbf`, `e6cb909`, `c37abba`
- **7-Day Trash & Safe Deletion:** Built cloud + IndexedDB soft-delete (`trashMeta`, 7-day expiry), confirmation modals, dedicated Trash tab, exact timestamp/status-preserving Restore, and permanent delete confirmation.
- **Honest Calendar & Live Cross-Tab Sync:** Hid reschedule controls for already written/published articles, blocked scheduling written/published keywords, upgraded Planner statuses live from completed/active Durable Object jobs, automatically freed booked Planner slots on Write Now / Generate Now / Move to Trash, and shipped a resizable Calendar with day overflow modal & filters.
- **Keyword Research V2:** Unblocked article deletion edge cases and added live web grounding, cannibalization guards, and cluster diversity enforcement.

### Sprint 28 (2026-12-10 to 2026-12-11) — Smart Calendar Scheduling, Edge Time Authority, Cross-Tab Locks & Auth/JWT Hardening
- **Commits:** `1141852`, `e786746`, `9afffb7`, `4968a6f`, `ec5a606`, `8266548`, `1786c92`, `39c6e77`, `4916ed7`, `4597312`, `1dcaffd`, `29caa5e`, `be83dcf`, `490097e`, `ce02397`, `e75f757`, `879b5f1`, `343f881`, `461a233`
- **Smart Scheduling & Concurrency:** Added Durable Object scheduled alarms with 15-minute slot jitter, KV circuit breaker, 15-minute slot conflict guards, 2-minute pre-launch lock, authoritative edge clock (`useAuthoritativeClock`), future-only pickers, bulk keyword scheduling with Authority Auto-Space, and cross-tab action locks (`tryAcquireStudioActionLock`) with Durable Object job deduplication.
- **Auth, JWT & Writer Stability:** Migrated DoIt AI chat sync from Supabase JWT `user_metadata` into dedicated `studio_ai_threads` table, removed the 16KB Bearer cap, inlined build-time Supabase env for `workers.dev` preview parity, and made the H3 section validator fence-aware with widened `draft_section` timeouts.

### Sprint 27 (2026-12-10) — Tool Support Architecture Launch (Batches 1–17), Prompts Hub & Studio Promo Funnel
- **Commits:** `5365f6d`, `7e8b2f8`, `8312c8b`, `7717b84`, `1a94c35`, `8ac4e79` → `9ec2ee3` (Batches 1–17)
- **Summary:** Built the reusable `ToolSupportSections` benchmark component and completed initial Batches 1–17, added `PromptAuthorBar` & `PromptStudioPromoCard` across prompt guides, unified `StudioPromoBanner` across tool pages, added Gemini-style wave dots to Site Assistant, and added `/api/sanity-query` browser proxy.

### Sprint 26 (2026-12-08 to 2026-12-10) — Homepage Interactive Studio Showcase, Global Cmd+K Search & Light/Dark Parity
- **Commits:** `48f1cf4`, `cf085f4`, `3e4eb85`, `62c29aa`, `578316d`, `9b5f9db`, `71d5ce5`, `3d6e09c`, `32bae62`, `fa44476`, `59c8651`
- **Summary:** Upgraded Homepage Social Distribution Hub (official SVG brand logos, pulsing nodes, Brand Blue traveling spoke signals, clockwise rotation), SEO Suite Studio split-panel dashboard, and 3-column live diagnostic Bento triptych; shipped Cmd+K Global Search + `/search` + edge-cached `/api/global-search`, standalone AI Content Writer nav item, Brand Strategist AI Agent header icon, 5-column Footer, 20 searchable AEO/GEO & Studio FAQs, and Light Mode ToolCard button contrast fixes.

### Sprint 25 (2026-12-06) — Universal 2027 Internal Linking Engine (Phases 1–4 Complete)
- **Commits:** `ca0d183`, `a9a338d`, `1dcf1af`, `e76073c`
- **Summary:** Built universal page-type classifier, balanced recursive `<sitemapindex>` discovery, 5-signal diversity reranker, Postgres `public.studio_site_pages` GIN FTS inventory (10,000+ pages, `< 30ms` zero-token retrieval), server-side link verification, duplicate-intent preflight, and post-publish inbound reverse-link discovery.

### Sprint 24 (2026-12-05 to 2026-12-06) — Writer Engine V4 Full-Stack Overhaul & Preview Quota Fix
- **Commits:** `d9a57f3`, `3939f27`, `a161f22`, `2477884`, `17f4054`, `44fc5ae`, `bece498`, `9bdbf9a`, `6aa8ecf`
- **Summary:** Atomic micro-step Durable Object state machine, shared L1 + `STUDIO_CACHE_KV` model circuit breaker, 6h/12h domain/topic caching, 12s Workers AI featured-image fallback, evergreen lowest-tier alias routing (`gemini-flash-lite-latest`), 80% payload compaction, guaranteed `100%` completion, Frame-0 onboarding flash elimination, preview unlimited testing unlock, and `AgentPipelineTheatre` Live Stage Scanner.

### Sprint 23 (2026-12-05) — Cloudflare R2 Static Asset CDN Migration (~250 MB) & Hotlink Fix
- **Commits:** `b498d63`, `fd5f859`, `bd6fb0a`, `6672435`, `ed416a4`
- **Summary:** Provisioned `doitwithai-assets` R2 bucket + `https://assets.doitwithai.tools`, migrated 450 files (~250 MB) out of Git `public/`, wired `lib/asset-url.ts` across SSR & client hydration, and resolved preview 403s by disabling zone-level Cloudflare Hotlink Protection.

### Sprint 22 (2026-12-05) — 125-Tool Public Run Counter & 2D Website Builder Showcase Restoration
- **Commits:** `1b679b0`, `7f71373`, `9bd6883`, `9f955f3`

### Sprint 21 (2026-12-04 to 2026-12-05) — P0 Cross-Account Isolation, Live Supabase Hardening & Grounded Onboarding
- **Commits:** `705f38a`, `2eea7b6`, `8ea8c0d`, `8ed797c`, `a4987d8`, `1008ab3`

### Sprint 20 (2026-12-04) — Studio SEO Workbenches V3.3–V3.5 & Permanent Shimmer Loading Standard
- **Commits:** `1984418`, `dd1732f`, `9a28684`, `7e2904b`, `869726b`
