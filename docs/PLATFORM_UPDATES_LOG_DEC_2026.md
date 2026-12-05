# DoItWithAI.tools — Platform Updates, Architecture Decisions & Engineering Log (Dec 4–5, 2026)

**Branch:** `codex/infographic-studio-redesign` (Preview — `production-cloudflare` strictly untouched)  
**Preview Environment:** `https://codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`  
**Static Asset CDN:** `https://assets.doitwithai.tools` (Cloudflare R2 bucket: `doitwithai-assets`)  
**Log Window:** December 4, 2026 – December 5, 2026  
**Published to Founder Hub:** `/founder-hub` (`PlatformUpdatesDec2026Section` · Sprints 20–23)

---

## Executive Summary

Between **December 4 and December 5, 2026**, DoItWithAI.tools completed four major engineering milestones across Studio SEO, multi-tenant security, full-catalog engagement analytics, 2D Website Builder template quality, and Cloudflare R2 static asset offloading:

1. **Studio SEO Workbenches V3.3–V3.5 (Dec 4, 2026):** Shipped Ahrefs-style Master-Detail workbenches across On-Page, Technical, and Off-Page SEO, introduced the Page-Specific Backlink Opportunity Engine (`linkabilityScore` + 6+ outreach plays + warm Ego-Bait citations), and locked the permanent `StudioPipelineProgressCard` shimmer loading standard across every Studio action button.
2. **P0 Multi-Tenant Security, Live Supabase Hardening & Content Writer Resilience (Dec 4–5, 2026):** Eliminated cross-account client state leakage by scoping Zustand stores and Writer IndexedDB per `user.id` with sign-out fencing and `Cache-Control: private, no-store`; applied live Postgres migration `harden_security_definer_and_search_path`; locked Content Writer context to the active site with exponential backoff/model fallback; and grounded onboarding profiles in real site content.
3. **125-Tool Public Run Counter & 2D Website Builder Editorial Showcase Upgrades (Dec 5, 2026):** Rolled out live Supabase-backed run tracking (`public.tool_usage_stats` + `record_public_tool_run`) across all 125 live catalog tools (116 via `ToolRunOverlay.tsx` + 3 standalone non-overlay calculators/generators + 6 redirects) and restored publication-grade editorial polish across all 5 2D Website Builder showcase templates.
4. **Cloudflare R2 Static Asset CDN Migration (~250 MB Offloaded from Git) & Hotlink Fix (Dec 5, 2026):** Provisioned `doitwithai-assets` on Cloudflare R2 with custom domain `https://assets.doitwithai.tools`, migrated all 450 static media files (~250 MB) out of Git `public/`, built `lib/asset-url.ts` (`resolveR2AssetUrl` + `rewriteDeepR2AssetUrls`) for SSR and client-side article hydration, switched `next.config.js` to 308 CDN redirects, and resolved the `workers.dev` preview `403 Forbidden` issue caused by zone-level Cloudflare Hotlink Protection.

---

## Chronological Engineering & Decision Log

### 1. Studio SEO Workbenches V3.3–V3.5 & Permanent Shimmer Loading Standard
- **Date:** 2026-12-04
- **Key Commits (`codex/infographic-studio-redesign`):**
  - `1984418` — On-Page SEO V3.3 Ahrefs Master-Detail + native `AnalyzerClient` sidebar injection
  - `dd1732f` & `9a28684` — Technical SEO V3.3–V3.4 Ahrefs Master-Detail + High-Speed Synthetic CWV + Flagship Visual Polish
  - `7e2904b` — Off-Page SEO V3.5 Page-Specific Backlink Opportunity Engine (`linkabilityScore`, 6+ outreach plays, warm Ego-Bait cited sources) + shimmer loading
  - `869726b` — V3.5 `StudioPipelineProgressCard` step-by-step shimmer loading on On-Page & Technical SEO (initial run & `Re-Audit Live`)
- **Architectural Decisions Locked:**
  - **Permanent Loading Standard:** Every async audit, generation, or inspection CTA inside `/studio` must render `StudioPipelineProgressCard` step-by-step shimmer skeletons rather than blank screens or single-line text strips.
  - **Component Reuse Over Duplication:** On-Page SEO reuses `AnalyzerClient.tsx` directly; Technical SEO unifies 7 existing technical tools + Core Web Vitals Checker; Off-Page SEO unifies 10 existing off-page/authority tools under a shared left sub-navigation pattern.

---

### 2. Content Writer Resilience, Multi-Site Isolation, Grounded Onboarding & P0 Security
- **Date:** 2026-12-04 to 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):**
  - `705f38a` — Lock Content Writer context to active workspace site (removed Website Builder draft dropdown leak)
  - `2eea7b6` — Writer resilience: exponential backoff, model fallback, step pacing, error diagnostics, and accurate section progress
  - `8ea8c0d` — Multi-website state isolation & searchable sidebar website switcher
  - `9bc2159` & `df27ff4` — Open gallery templates in dedicated studios & restore template rendering parity
  - `8ed797c` — Ground Studio onboarding profiles & first-attempt keyword ideas in real site content (fixed boilerplate leakage such as `"join our newsletter"` / phone numbers)
  - `a4987d8` & `1008ab3` — P0 cross-account isolation + `docs/SECURITY_AND_PRIVACY_AUDIT_REPORT.md`
- **Security & Database Hardening (Live Supabase `Do It With AI`):**
  - **Client & API Isolation:** Scoped client stores and Content Writer IndexedDB by authenticated `user.id`, enforced sign-out state fencing, verified server-side ownership checks, and set `Cache-Control: private, no-store` on authenticated API responses.
  - **Postgres Migration (`harden_security_definer_and_search_path`):**
    - Locked `search_path = ''` on `public.agency_bump_brand_revision()` (Supabase Advisor Linter `0011`: `1 -> 0`).
    - Revoked `PUBLIC`, `anon`, and `authenticated` `EXECUTE` privileges on trigger/event-trigger functions (`agency_bump_brand_revision`, `agency_enforce_asset_limit`, `guard_website_visitor_document_insert`, `rls_auto_enable`).
    - Revoked `PUBLIC` and `anon` `EXECUTE` privileges on `consume_studio_entitlement` (Linter `0028`: `6 -> 2`; Linter `0029`: `15 -> 12`).
    - Intentionally preserved `anon` execution on public guest-flow RPCs (`claim_website_visitor_use`, `read_website_opportunity_share`).

---

### 3. Full-Catalog 125-Tool Public Run Counter & 2D Website Builder Showcase Restoration
- **Date:** 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):**
  - `1b679b0` & `7f71373` — Public tool likes & recorded runs (`public.tool_usage_stats` + `record_public_tool_run` RPC) + Cloudflare Preview rate limiting
  - `9bd6883` — Full-catalog 125-tool public run counter rollout (`6 files +95 -20`)
  - `9f955f3` — 2D Website Builder editorial showcase upgrades (`3 files +285 -25`)
- **What Shipped:**
  - **125-Tool Run Counter Coverage:**
    - Expanded `measuredToolIds` in `lib/tool-usage.ts` to all 125 live catalog tools with a 3-second deduplication window.
    - Wired automatic completion tracking into `features/tool-ui/ToolRunOverlay.tsx` (instantly covering **116 tools** in one shared boundary while cleanly skipping cancelled runs, embedded previews, and visible error alerts).
    - Wired explicit completion hooks into the **3 standalone non-overlay tools** (`SeoContentPricingCalculatorClient.tsx`, `AiAutomationRoiCalculatorClient.tsx`, `AiWorkflowBlueprintGeneratorClient.tsx`); the remaining 6 catalog entries are 301 redirects.
    - Updated unit tests in `tests/public-tool-engagement.test.ts`.
  - **2D Website Builder Editorial Showcase Restoration:**
    - Upgraded `portfolio-sections.tsx`, `editorial-showcase.tsx`, and `editorial-showcase.css` across all **5 2D showcase templates**: `authority-niche-blog`, `creator-newsletter-hub`, `founder-authority-brand`, `consultant-lead-engine`, and `startup-service-agency`.
    - Restored 2-zone publication headers with brand monograms, deduplicated navigation links, hid `Projects` tabs on blog-first templates, added interactive inline newsletter subscribe forms, introduced an E-E-A-T trust strip + `Editor's Pick · 9.6 / 10` badge, and refined card elevation and visual hierarchy.

---

### 4. Cloudflare R2 Static Asset CDN Migration (~250 MB Removed from Git) & Hotlink Fix
- **Date:** 2026-12-05
- **Key Commits (`codex/infographic-studio-redesign`):**
  - `b498d63` — Added `assets.doitwithai.tools` to `next.config.js` `remotePatterns` + `.gitignore` rules for the 5 migrated media folders (`2 files +28 -0`)
  - `fd5f859` — Removed `public/images`, `public/hero`, `public/prompts`, `public/downloads`, and `public/visual-studio` from Git (`~250 MB` / 450 files freed)
  - `bd6fb0a` — Switched R2 routes in `next.config.js` from external `rewrites()` to direct `308` CDN redirects (`1 file +15 -16`)
  - `6672435` — Added `lib/asset-url.ts` (`resolveR2AssetUrl` + `rewriteDeepR2AssetUrls`) and wired direct R2 URLs in `articleData.js`, `BlogHeader.jsx`, `RelatedPostsSection.jsx`, `components/Card/Page.jsx`, and `components/Hero/index.tsx` (`6 files +86 -20`)
  - `ed416a4` — Wired `rewriteDeepR2AssetUrls` into client-side `features/articles/legacy/ArticleChildComp.jsx` for client hydration & related posts (`1 file +10 -7`)
- **Infrastructure Provisioning & Live Incident Resolution:**
  - Provisioned Cloudflare R2 bucket **`doitwithai-assets`** with custom domain **`https://assets.doitwithai.tools`** (`SSL: active`, `Ownership: active`, TLS 1.2+) and CORS (`GET`/`HEAD`) for production, preview (`workers.dev`), and `localhost`.
  - Uploaded all **450 media files (`~250 MB`)** across the 5 migrated folders with `0` failures.
  - **Root Cause & Fix for Preview Broken Images:** After migrating URLs, images loaded when opened directly in a browser tab (`https://assets.doitwithai.tools/images/sanity-archive/h1-heading-hero.png`) but broke inside `<img>` tags on the `workers.dev` preview domain. Investigation confirmed Cloudflare zone-level **`hotlink_protection: "on"`** on `doitwithai.tools` was returning `403 Forbidden` whenever `Referer` was `*.workers.dev`. Disabling `hotlink_protection` (`"off"`) via Cloudflare API immediately restored 100% of blog, article, card, and hero images across preview and production.

---

## Operational Guardrails Going Forward

- **Adding New Static Media:** Do **not** commit large images or downloads into `public/images`, `public/hero`, `public/prompts`, `public/downloads`, or `public/visual-studio` (all 5 are `.gitignore`d). Upload new assets to R2 bucket `doitwithai-assets` and reference them via `resolveR2AssetUrl()` or `https://assets.doitwithai.tools/...`.
- **Branch Discipline:** Continue all active development and preview verification strictly on `codex/infographic-studio-redesign` until formal promotion to `production-cloudflare`.
- **Documentation Parity:** Keep both `docs/` and `/founder-hub` updated at the close of every major sprint or architecture decision.
