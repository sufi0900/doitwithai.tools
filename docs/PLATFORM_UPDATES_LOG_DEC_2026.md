# DoItWithAI.tools — Platform Updates, Architecture Decisions & Engineering Log (Dec 4–6, 2026)

**Branch:** `codex/infographic-studio-redesign` (Preview — `production-cloudflare` strictly untouched)  
**Preview Environment:** `https://codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`  
**Static Asset CDN:** `https://assets.doitwithai.tools` (Cloudflare R2 bucket: `doitwithai-assets`)  
**Log Window:** December 4, 2026 – December 6, 2026  
**Published to Founder Hub:** `/founder-hub` (`PlatformUpdatesDec2026Section` · Sprints 20–24)

---

## Permanent Engineering Mandate (Locked Dec 5, 2026)

- **Senior Full-Stack Systems Engineering Standard:** Every feature, bug fix, and infrastructure change on DoItWithAI.tools must be audited end-to-end (frontend + backend + Cloudflare Workers + Supabase) and designed as a **durable, long-term, multi-user scalable system**—never a temporary band-aid workaround.
- **Permanent Studio UX Loading Standard:** Every async CTA in `/studio` must render step-by-step shimmer/scanner progress (`StudioPipelineProgressCard` / `AgentPipelineTheatre`) that honestly reflects real backend checkpoints.
- **Branch Safety & Documentation Parity:** Work strictly on `codex/infographic-studio-redesign` until formal sign-off for `production-cloudflare`, and publish every major sprint to both `docs/` and `/founder-hub`.

---

## Executive Summary

Between **December 4 and December 6, 2026**, DoItWithAI.tools completed five major engineering milestones:

1. **Studio SEO Workbenches V3.3–V3.5 (Dec 4, 2026):** Shipped Ahrefs-style Master-Detail workbenches across On-Page, Technical, and Off-Page SEO, introduced the Page-Specific Backlink Opportunity Engine (`linkabilityScore` + 6+ outreach plays + warm Ego-Bait citations), and locked the permanent `StudioPipelineProgressCard` shimmer loading standard.
2. **P0 Multi-Tenant Security, Live Supabase Hardening & Content Writer Resilience (Dec 4–5, 2026):** Eliminated cross-account client state leakage (`user.id`-scoped stores + Writer IndexedDB + sign-out fencing + `Cache-Control: private, no-store`); applied live Postgres migration `harden_security_definer_and_search_path`; locked Content Writer context to the active site; and grounded onboarding profiles in real site content.
3. **125-Tool Public Run Counter & 2D Website Builder Editorial Showcase Upgrades (Dec 5, 2026):** Rolled out live Supabase-backed run tracking (`public.tool_usage_stats` + `record_public_tool_run`) across all 125 live catalog tools and restored publication-grade editorial polish across all 5 2D Website Builder showcase templates.
4. **Cloudflare R2 Static Asset CDN Migration (~250 MB Offloaded from Git) & Hotlink Fix (Dec 5, 2026):** Provisioned `doitwithai-assets` on Cloudflare R2 (`https://assets.doitwithai.tools`), migrated all 450 static media files (~250 MB) out of Git `public/`, built `lib/asset-url.ts` for SSR and client-side article hydration, switched `next.config.js` to 308 CDN redirects, and resolved the `workers.dev` preview `403 Forbidden` block by disabling zone-level Cloudflare Hotlink Protection.
5. **Writer Engine V4 Full-Stack Overhaul — Atomic Micro-Step State Machine, KV Circuit Breaker & Stage-Aware Live Intelligence Scanner (Dec 5–6, 2026):** Eliminated the `1%` Durable Object eviction failure (`"This step was interrupted repeatedly"`) and Featured Image stalls by decomposing monolithic research/planning into atomic KV-cached micro-steps, adding a shared `STUDIO_CACHE_KV` model circuit breaker + 12s image fallback, and upgrading `AgentPipelineTheatre.tsx` to single-active-card pacing (~3.8s dwell), smooth 1%-by-1% progress, and a dynamic stage-aware scanner preview.

---

## Chronological Engineering & Decision Log

### 1. Studio SEO Workbenches V3.3–V3.5 & Permanent Shimmer Loading Standard
- **Date:** 2026-12-04
- **Key Commits (`codex/infographic-studio-redesign`):** `1984418`, `dd1732f`, `9a28684`, `7e2904b`, `869726b`
- **Summary:** Ahrefs Master-Detail UI across On-Page (`AnalyzerClient` reuse), Technical (7 tools + Synthetic CWV), and Off-Page (10 tools + Page-Specific Backlink Opportunity Engine with Ego-Bait outreach plays) + `StudioPipelineProgressCard` shimmer loading.

### 2. Content Writer Resilience, Multi-Site Isolation, Grounded Onboarding & P0 Security
- **Date:** 2026-12-04 to 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):** `705f38a`, `2eea7b6`, `8ea8c0d`, `9bc2159`, `df27ff4`, `8ed797c`, `a4987d8`, `1008ab3`
- **Live Supabase Hardening (`harden_security_definer_and_search_path`):** Locked `search_path = ''` on `public.agency_bump_brand_revision()` (Linter `0011`: `1 -> 0`), revoked `PUBLIC`/`anon`/`authenticated` `EXECUTE` on trigger functions, and revoked `PUBLIC`/`anon` `EXECUTE` on `consume_studio_entitlement` (Linter `0028`: `6 -> 2`; `0029`: `15 -> 12`) while preserving public guest RPCs.

### 3. Full-Catalog 125-Tool Public Run Counter & 2D Website Builder Showcase Restoration
- **Date:** 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):** `1b679b0`, `7f71373`, `9bd6883`, `9f955f3`
- **Summary:** Expanded `measuredToolIds` to all 125 live tools (116 auto-tracked via `ToolRunOverlay.tsx` + 3 standalone calculators/generators + 6 redirects) and restored 2-zone headers, brand monograms, inline newsletter forms, and E-E-A-T trust strips across all 5 2D Website Builder showcase templates.

### 4. Cloudflare R2 Static Asset CDN Migration (~250 MB Removed from Git) & Hotlink Fix
- **Date:** 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):** `b498d63`, `fd5f859`, `bd6fb0a`, `6672435`, `ed416a4`
- **Summary:** Provisioned `doitwithai-assets` R2 bucket + `https://assets.doitwithai.tools` + CORS, migrated 450 files (~250 MB) out of Git `public/`, wired `lib/asset-url.ts` across SSR and client-side `ArticleChildComp.jsx`, and fixed preview `403 Forbidden` images by setting Cloudflare zone `hotlink_protection` to `"off"`.

### 5. Writer Engine V4 Full-Stack Overhaul (Atomic Micro-Steps, KV Circuit Breaker & Live Stage Scanner)
- **Date:** 2026-12-05 to 2026-12-06
- **Key Commits (`codex/infographic-studio-redesign`):**
  - `d9a57f3` — `lib/studio/writer-kv-resilience.server.ts` (L1 + `STUDIO_CACHE_KV` model health circuit breaker, 6h domain cache, 12h topic search cache, `withHardTimeout`, `wrapResilientGatewayClient`), `app/api/writer-workspace/generate-image/route.ts` (12s deadline + `vector-brand-surface` fallback), `features/writer-workspace/background-writer.ts` (`WriterSubStep` + `WriterStepTelemetry` + backward-compatible granular progress).
  - `3939f27` — `features/writer-workspace/research-atomic.server.ts` (4 bounded KV-cached atomic research stages with strict `deadline: req.signal` and deterministic fallback), `features/writer-workspace/writer-atomic-runner.ts` (strict single-active-card execution + isolated `runFeaturedImageStep`), `features/writer-workspace/background-writer-do.ts` (atomic micro-step Durable Object state machine with 65s watchdog and direct `STUDIO_CACHE_KV` binding).
  - `a161f22` — `features/writer-workspace/AgentPipelineTheatre.tsx` & `writing-progress.module.css` (single-active-card ~3.8s pacing queue, smooth 1%-by-1% honest progress counter, and dynamic Stage-Aware Live Intelligence Scanner with progressive blurred 16:9 featured banner preview).
- **Root Causes Eliminated:**
  - Monolithic 3-wave `/research` blowing past the 42s abort / 95s DO watchdog and discarding all intermediate work on retry.
  - Missing `deadline` propagation allowing dead/429 model loops to outlive outer step budgets.
  - Shared free-tier API retry storms under multi-user concurrency.
  - Synchronous Workers AI image stalls without timeout fallback.
  - Simultaneous 4-card highlighting, `1% -> 15% -> 30% -> 92%` progress jumps, and empty preview box during research/planning.
