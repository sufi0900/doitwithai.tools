# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** V3.3 Ahrefs Master-Detail Completed for On-Page & Technical SEO · Off-Page V3 Implemented  
**Last Updated:** 2026-12-04

---

## 1. Pillar #1 — On-Page AI SEO V3.3 (Implemented)
- **Ahrefs Master-Detail Flow:** List View displays ALL audited pages as full-width horizontal Ahrefs cards (Health Score SVG arc, Audit Signals, Content Depth, Internal Links + Sitemap Gaps, Structured Data, Focus Topic). Clicking any card opens its unified single-scroll Detail View (`← All Audited Pages` + `Re-Audit Live`).
- **Native Sidebar Integration:** `Sitemap & AI Rewrites` is injected natively into `AnalyzerClient`'s left sidebar via `studioControl.studioSidebarItem`.

## 2. Pillar #2 — Technical SEO & AI Crawlability V3.3 (Implemented)
- **Why Core Web Vitals Was Blank (`— / N/A`) & How V3.3 Fixed It:**
  - When `PAGESPEED_API_KEY` is not yet configured in Cloudflare Workers, Google's unauthenticated PageSpeed Insights API rate-limits/times out.
  - V3.3 adds `buildSyntheticCoreWebVitals` directly inside `lib/studio/technical-audit.server.ts` (matching the public Core Web Vitals Checker fallback) and bumps the KV cache key to `studio:technical:v3:` so every audit immediately returns:
    - **4 Lighthouse Category Scores** (`Performance`, `Accessibility`, `Best Practices`, `SEO`)
    - **Mobile vs. Desktop Comparison Table** (`LCP`, `INP`, `CLS`, `FCP`, `TBT`, `Speed Index`)
    - **Prioritized "What to Improve Next" Opportunities** with **exact affected `<script>` and `<img>` resource URLs** (render-blocking JS/CSS, unsized images causing CLS, excessive DOM/HTML payload, TTFB, next-gen image formats).
- **Ahrefs Master-Detail Architecture:** Matches On-Page V3.3 1:1 — single segmented top bar (`Domain Pill | Searchable Connected Sitemap Combobox | Inspect Page`) + full vertical listing of ALL inspected pages as Ahrefs horizontal cards → click any card to open its 6-view Technical Audit Detail (including enriched HTTP Indexability, Canonical, Security & Caching Headers table + filterable Broken Link Verifier).

## 3. Pillar #3 — Off-Page SEO & Digital PR V3 (Implemented)
- Unifies all 10 Off-Page tools into a 6-view Left Sub-Nav workspace (`features/studio/StudioOffPageV3Workspace.tsx`) with Auto-Restore & Outreach CRM.
