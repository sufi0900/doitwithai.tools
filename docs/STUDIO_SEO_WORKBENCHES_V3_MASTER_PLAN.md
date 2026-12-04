# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** V3.2 Ahrefs-Grade On-Page Redesign Pushed · Pillars #2 & #3 Implemented  
**Last Updated:** 2026-12-04

---

## 1. Founder Review & V3.2 Ahrefs-Grade Systems Redesign

Following live preview QA and side-by-side comparison with the Ahrefs Dashboard (`image_6dbf3f.jpg`), we elevated `/studio/on-page` to **V3.2**:

1. **Ahrefs-Style Segmented Top Search Bar:** One crisp `h-11` segmented bar (`Locked Domain Pill | Searchable Connected Sitemap Combobox | Optional Target Keyword | Analyze Page CTA`).
2. **Wide Horizontal Data-Dense Project Audit Card:** Replaced cramped square history boxes with a full-width Ahrefs-style horizontal overview card featuring a semicircular SVG **Health Score** arc, 6 hairline-divided metric columns (Health Score + Delta, Audit Signals, Content Depth, Internal Links + Sitemap Gaps, Structured Data Entities, Focus Topic + Cannibalization), contextual **`Re-Audit Live`** button, and sleek full-width clickable rows for other audited URLs.
3. **Zero Double Scrollbars:** Removed nested `overflow-hidden` wrappers around `AnalyzerClient` (`overflow-visible`) so the Studio page scrolls cleanly with a single browser scrollbar.
4. **Clean Underline Tab Separation (`On-Page Audit` | `Sitemap Links & AI Rewrites`):** Missing Sitemap Internal Links & AI Rewrites are no longer pinned underneath every audit category—they live in their own flat, hairline-divided editorial diff table and internal link data table (zero nested dark boxes / zero AI slop).

---

## 2. Implementation Status Tracker

- [x] **Pillar #1 V3.2 (Ahrefs-Grade Unified On-Page AI SEO):** Segmented top bar, wide horizontal Ahrefs project audit card with semicircular Health Score arc, zero double scrollbars, underline tab separation (`On-Page Audit` | `Sitemap Links & AI Rewrites`), flat hairline diff & link tables.
- [x] **Pillar #2 (Technical SEO V3):** `lib/studio/technical-audit.server.ts` (`PAGESPEED_API_KEY` + 4 Lighthouse scores + opportunities), `features/studio/StudioTechnicalV3Workspace.tsx`.
- [x] **Pillar #3 (Off-Page SEO V3):** `features/studio/StudioOffPageV3Workspace.tsx` uniting all 10 Off-Page tools.
- [ ] **Next Roadmap — Interconnected Inline Tools:** Open dedicated backend engines (e.g., `/api/ai-tools/meta-title`, readability, FAQ schema) directly inline from failing On-Page Audit checks.
