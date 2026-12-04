# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** V3.4 Flagship Visual Polish Completed for Technical SEO · On-Page V3.3 & Off-Page V3 Implemented  
**Last Updated:** 2026-12-04

---

## 1. Pillar #1 — On-Page AI SEO V3.3 (Implemented)
- **Ahrefs Master-Detail Flow:** List View displays ALL audited pages as full-width horizontal Ahrefs cards (Health Score SVG arc, Audit Signals, Content Depth, Internal Links + Sitemap Gaps, Structured Data, Focus Topic). Clicking any card opens its unified single-scroll Detail View (`← All Audited Pages` + `Re-Audit Live`).
- **Native Sidebar Integration:** `Sitemap & AI Rewrites` is injected natively into `AnalyzerClient`'s left sidebar via `studioControl.studioSidebarItem`.

## 2. Pillar #2 — Technical SEO & AI Crawlability V3.4 (Flagship Visual Craft Edition)
- **1:1 Visual Parity With Public Core Web Vitals Checker:**
  - **Semantic Color-Tinted Core Web Vitals Trio:** Emerald / Amber / Rose tinted cards for `Loading (LCP)`, `Responsiveness (INP)`, and `Visual stability (CLS)` with threshold badges and plain-English explanations.
  - **Full Color-Coded Mobile vs. Desktop Comparison Table:** 8-row matrix (`Diagnostic source`, `Performance score`, `LCP`, `INP`, `CLS`, `TBT`, `FCP`, `Speed Index`) with 1-click `View desktop / View mobile` toggle.
  - **Elevated "What to improve next" Action Cards:** Numbered priority cards with `PERFORMANCE` pills, dedicated `Suggested next step` callout bars, and `Affected resources (N)` URL lists.
  - **4 Semantically-Tinted Lighthouse Category Cards + Lab Data Breakdown Table** + `Export JSON` button.
- **Executive 6-Pillar Overview + Polished Code-Editor Generators:**
  - Overview renders a 6-pillar technical breakdown grid with 1-click jumps to each section.
  - Crawlability & AI Bots renders a 4-column structured table (`User-Agent | Vendor | Purpose | Status`) + code-editor style `robots.txt` & `sitemap.xml` generators with Copy and `.txt`/`.xml` download buttons.
  - Structured Data pre-populates the validator with the page's generated `@graph` JSON-LD (never an empty box).

## 3. Pillar #3 — Off-Page SEO & Digital PR V3 (Implemented)
- Unifies all 10 Off-Page tools into a 6-view Left Sub-Nav workspace (`features/studio/StudioOffPageV3Workspace.tsx`) with Auto-Restore & Outreach CRM.
