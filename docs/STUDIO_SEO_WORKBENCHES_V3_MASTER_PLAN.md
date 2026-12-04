# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** All 3 V3 Pillars Implemented · Ready for Final Antigravity Wiring & Verification  
**Last Updated:** 2026-12-04

---

## 1. Founder Review & Why We Upgraded From V2 to V3

During live preview QA of the initial V2 Studio SEO pages, the founder compared `/studio/on-page` and `/studio/technical` side-by-side against our own flagship public tools (`/tools/on-page-ai-seo-analyzer` and `/tools/core-web-vitals-checker`) and identified four concrete product gaps:

1. **No Watered-Down Clones:** The public On-Page AI SEO Analyzer and Core Web Vitals Checker already deliver rich, visual, actionable UX (left sub-nav sections, Google Desktop/Mobile SERP preview with favicon, full Visual Heading Tree, Whole-Article Readability, Per-Image Alt Editor, CrUX Field Data + 4 Lighthouse rings + exact script/image fix URLs). Studio should **upgrade and wrap those flagship engines** rather than building simplified summary cards.
2. **Strict Separation of Audit vs. Improve:** In V2, the AI Optimization Patch stayed pinned below every category click, making category drill-downs feel repetitive and generic. In V3, `Audit` and `Studio Improve` are cleanly separated.
3. **Auto-Restore + Clickable Audit History (Never Blank!):** Revisiting any Studio SEO workbench must automatically restore the user's most recently audited URL from local + Supabase cloud storage (`<50ms`, `$0` API cost), display clickable History Cards with score deltas, and provide a dedicated **`Re-Audit Live`** button.
4. **Clear Free vs. Paid Monetization Architecture:** Every pillar needs explicit Free vs. Paid boundaries with Warm Amber (`#F59E0B`) `StudioUpgradeBlurOverlay` placements ready for future billing activation (`STUDIO_BILLING_ENFORCEMENT=true`).

---

## 2. Universal Architecture Across All 3 Pillars

| Capability | Implementation |
|---|---|
| **Shared Audit History & Auto-Restore** | `lib/studio/seo-audit-history.ts` — instant `localStorage` restore + async Supabase RLS sync (`/api/studio/cloud/audits` via `await browserAccounts()`), score delta tracking, and `Re-Audit Live`. |
| **Strict Same-Domain Lock** | `lib/studio/domain-lock.ts` (`assertUrlMatchesConnectedSite`) — locks On-Page & Technical audits and Off-Page target pages strictly to the connected website domain. |
| **Free vs. Paid Gating** | `lib/studio/entitlements.ts` (`partitionVisibleAndLocked`) + `features/studio/ui/StudioUpgradeBlurOverlay.tsx` (Warm Amber `#F59E0B`). Stays unlocked in preview until `STUDIO_BILLING_ENFORCEMENT=true`. |
| **Visual System** | Matte charcoal dark (`#14171D` / `#181C24`), crisp light (`#F8FAFC` / `#FFFFFF`), unified blue accent (`#3B5BDB` / `#4F6BFF`), warm Amber (`#F59E0B`) exclusively for upgrade cards. |

---

## 3. Pillar-by-Pillar Blueprint & Free vs. Paid Blur Matrix

### Pillar #1 — On-Page AI SEO V3 (`/studio/on-page`) — **Implemented**
- **Flagship Engine Reused:** Mounts the actual `features/on-page-analyzer/AnalyzerClient.tsx` inside `TransferredToolRuntimeProvider` (`workspaceOnly: true`).
- **Studio-Exclusive Upgrades:**
  - Connected Sitemap URL Dropdown (searchable across 400+ synced URLs) + same-domain lock.
  - Auto-Restore Last Audited URL + Clickable Audit History Cards (`<50ms` restore) + `Re-Audit Live`.
  - Dedicated **`Studio Improve`** tab housing Missing Sitemap Internal Links, Same-Domain Cannibalization Check, Page-Type-Safe AI Rewrites (Title, Meta, H1, 50-word GEO Answer Capsule, Missing Subtopics), and 1-click **Expand in Content Writer**.
- **Free vs. Paid + Amber Blur Placement:**
  - **Free:** 10 fresh deterministic `Audit` crawls/day, unlimited cached reloads, 5 visible History Cards, 2 lifetime `Studio Improve` AI previews, top 1 missing sitemap internal link.
  - **Amber Blur (`Pro Creator`+):** `Studio Improve` AI Patch on URL #3+, missing sitemap internal links #2+, and History Cards #6+.

### Pillar #2 — Technical SEO & AI Crawlability V3 (`/studio/technical`) — **Implemented**
- **Flagship Engines Unified (7 Existing Tools → 6 Left Sub-Nav Views):**
  1. Overview & History (Auto-Restore + History Cards + Security Headers + Prioritized Issues)
  2. Core Web Vitals & Speed (`PAGESPEED_API_KEY` fixed, CrUX p75 + 4 Lighthouse rings + Mobile/Desktop + exact prioritized script/image fix URLs)
  3. Crawlability & AI Bots (Live `robots.txt` AI Bot Policy Matrix + Robots.txt Generator + Sitemap XML Generator)
  4. HTTP, Redirects & Indexability (Redirect Chain + Canonical + Redirect Rule Generator for Cloudflare/Nginx/Apache/Vercel)
  5. Structured Data & Schema (Structured Data Validator + `@graph` Schema Markup Generator)
  6. Links & International Hreflang (Live Broken Link Verifier + Hreflang Generator)
- **Free vs. Paid + Amber Blur Placement:**
  - **Free:** 10 fresh URL inspections/day, Mobile CWV + top 2 opportunities, 10 sampled links, 1 free code generator preview, 5 History Cards.
  - **Amber Blur (`Pro Creator`+):** Desktop CWV tab, opportunities #3+, links #11–25, code generators after #1, History Cards #6+.

### Pillar #3 — Off-Page SEO & Digital PR V3 (`/studio/off-page`) — **Implemented**
- **Flagship Engines Unified (10 Existing Tools → 6 Left Sub-Nav Views):**
  1. Authority Overview & Competitor Gap (`Open PageRank` + `Competitor Backlink Gap Analyzer`)
  2. Backlink, Anchor & Disavow Audit (`Backlink Verification Tool` + GSC CSV + `Anchor Text Analyzer & Ratio Calculator` + `Google Disavow File Generator & Validator`)
  3. Mentions & Broken Links (`Unlinked Brand Mention Checker` + `Broken Link Opportunity Finder`)
  4. Guest Post & Placement Quality (`Guest Post & Link Placement Quality Checker`)
  5. Digital PR, HARO & Outreach (`Digital PR and Linkable Asset Planner` + `HARO & Journalist Pitch Response Builder` + `Personalized Outreach Email Builder`)
  6. Outreach CRM & History (paginated `50/page` + Auto-Restore & Clickable History Cards)
- **Free vs. Paid + Amber Blur Placement:**
  - **Free:** Own-site Open PageRank, 5 live backlink checks/day, prospecting queries, 2 Guest Post Quality checks/day, 1 free AI Outreach/HARO preview, 5 CRM rows.
  - **Amber Blur (`Pro Creator`+):** 3-competitor gap, GSC CSV bulk import (25/batch), Disavow generator, AI PR/HARO/Outreach packs after #1, CRM rows #6+.

---

## 4. Implementation Status Tracker

- [x] **Pillar #1 (On-Page AI SEO V3):** `lib/studio/seo-audit-history.ts`, `features/studio/StudioOnPageV3Workspace.tsx`, `tests/studio-phase-v3-onpage-analyzer.test.mjs`, and this master plan.
- [x] **Pillar #2 (Technical SEO V3):** `lib/studio/technical-audit.server.ts` (`PAGESPEED_API_KEY` + 4 Lighthouse scores + opportunities), `features/studio/StudioTechnicalV3Workspace.tsx`, `tests/studio-phase-v3-technical-seo.test.mjs`.
- [x] **Pillar #3 (Off-Page SEO V3):** `features/studio/StudioOffPageV3Workspace.tsx`, `tests/studio-phase-v3-offpage-seo.test.mjs`.
- [ ] **Final Antigravity Wiring & Verification Pass:** Wire all 3 V3 workspaces into `/studio/on-page`, `/studio/technical`, `/studio/off-page`, run `pnpm exec tsc --noEmit`, and run all Node tests.
