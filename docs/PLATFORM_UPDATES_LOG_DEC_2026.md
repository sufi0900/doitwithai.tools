# DoItWithAI.tools — Platform Updates, Architecture Decisions & Engineering Log (Dec 4–11, 2026)

**Branch:** `codex/infographic-studio-redesign` (Preview — `production-cloudflare` strictly untouched)  
**Preview Environment:** `https://codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`  
**Static Asset CDN:** `https://assets.doitwithai.tools` (Cloudflare R2 bucket: `doitwithai-assets`)  
**Log Window:** December 4, 2026 – December 11, 2026  
**Published to Founder Hub:** `/founder-hub` (`PlatformUpdatesDec2026Section` · Sprints 20–30)

---

## Permanent Engineering & Founder Design Mandates

- **Senior Full-Stack Systems Engineering Standard:** Every feature, bug fix, and infrastructure change must be audited end-to-end (frontend + backend + Cloudflare Workers + Supabase) and built as a **durable, multi-user scalable architecture**—never a temporary band-aid workaround.
- **Brand Color, Light/Dark Parity & Progressive Focal Reveal:** Always use DoItWithAI Brand Blue (`#5271FF` / `#4A6CF7`) rather than competitor purples, enforce full Light Mode + Dark Mode contrast parity on every component, and lead interactive showcases with one focused action before revealing downstream results.
- **Website-Free Custom Workspaces Policy:** Creators and pre-launch brands without a website use `Custom Workspace` (`sourceType: "brand-profile"` internally) with niche-tailored Keyword Research, Writer, Planner, Social, Email, and DoIt AI—while website-only SEO workbenches (On-Page, Technical, Off-Page) remain visible-but-locked with 1-click website upgrade and zero sitemap/URL leakage.
- **Linear-Grade SaaS Table Craft & Safe Deletion:** Primary title columns must be directly resizable, cell-level vertical gridlines are omitted in favor of clean horizontal dividers, row actions live inside a viewport-safe pure `⋯` overflow menu (never exposed Trash icons next to primary buttons), and deletions use confirmation modals + 7-day Trash retention with exact timestamp/status restore.
- **Evergreen Lowest-Tier Model Policy:** Never hardcode retired Gemini 2.5/2.0 model IDs. Always lead with `gemini-flash-lite-latest`, falling back to `gemini-flash-latest` and Groq.
- **Auth & JWT Hygiene:** Never store unbounded chat histories in Supabase JWT `user_metadata`; persist in dedicated Postgres tables (`studio_ai_threads`) and keep preview Supabase envs inlined in server bundles.
- **Flagship Brand Consolidation Path (Locked Dec 8, 2026):** `doitwithai.tools` is on the consolidation path into **ContentGrit** (`contentgrit.com`) as a unified Content OS & Content Authority (CA) platform.
- **Branch Safety & Documentation Parity:** Work strictly on `codex/infographic-studio-redesign` until formal sign-off for `production-cloudflare`, and publish every major sprint to both `docs/` and `/founder-hub`.

---

## Chronological Sprint Log (Dec 4–11, 2026)

### Sprint 30 (2026-12-11) — Website-Free Custom Workspaces & Linear-Grade Content Writer Table Redesign
- **Commits:** `8ebc17e`, `4af7ff5`, `66f0357`, `a684951`, `1bd49f4`, `c556354`, `0fe147b`, `73dfab2`, `94588c8`, `ac0d1fc`, `0f60369` + Writer table redesign commit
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

### Sprint 27 (2026-12-10) — 51 / 121 Tool Bottom Support Optimization (Batches 1–17), Prompts Hub & Studio Promo Funnel
- **Commits:** `5365f6d`, `7e8b2f8`, `8312c8b`, `7717b84`, `1a94c35`, `8ac4e79` → `9ec2ee3` (Batches 1–17)
- **Summary:** Completed 51 / 121 tool bottom support sections using reusable `ToolSupportSections` benchmark component + 2026 SEO guides, added `PromptAuthorBar` & `PromptStudioPromoCard` across prompt guides, unified `StudioPromoBanner` across tool pages, added Gemini-style wave dots to Site Assistant, and added `/api/sanity-query` browser proxy.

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
