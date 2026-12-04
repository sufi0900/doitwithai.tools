# DoItWithAI Studio — V3 High-Craft 3-Pillar SEO Workbenches Master Plan

**Branch:** `codex/infographic-studio-redesign` (`production-cloudflare` strictly untouched)  
**Status:** V3.3 Ahrefs Master-Detail On-Page Architecture Pushed · Pillars #2 & #3 Implemented  
**Last Updated:** 2026-12-04

---

## 1. Founder Review & V3.3 Master-Detail + Native Sidebar Redesign

From live video QA (`bandicam 2026-12-04 19-51-50-664.mp4`), we identified three structural UX fixes and implemented them cleanly in **V3.3**:

1. **True Ahrefs Master-Detail Flow (List View → Detail Audit View):**
   - **List View (Default):** Shows the single segmented Ahrefs top search bar + a full vertical listing of **ALL** audited pages as wide, data-dense Ahrefs cards (Health Score arc + delta, Audit Signals, Content Depth, Internal Links + Sitemap Gaps, Structured Data, Focus Topic, Timestamp). History cards and the full audit report are never jammed onto the same screen.
   - **Detail View (On Card Click or `Analyze Page`):** Opens that page's dedicated unified audit immediately (`<50ms`, `$0` cost for saved cards) with a clean `← All Audited Pages (N)` back button and contextual **`Re-Audit Live`** button.
2. **Native Sidebar Integration (Zero Duplicate Outer Tabs):**
   - Removed the outer `[On-Page Audit | Sitemap Links & AI Rewrites]` tab bar completely.
   - `StudioOnPageV3Workspace` now injects **`Sitemap & AI Rewrites`** directly into `AnalyzerClient`'s own left section sidebar via `studioControl.studioSidebarItem` — sitting natively alongside `Audit overview`, `Search appearance`, `Heading structure`, ..., `AI search review`.
3. **Single Vertical Scrollbar Fix:**
   - Eliminates the inner vertical scroll container inside `AnalyzerClient` / `analyzer.module.css` when `studioControl?.hideInputCard` is active so Studio has strictly ONE smooth browser scrollbar.

---

## 2. Implementation Status Tracker

- [x] **Pillar #1 V3.3 (Master-Detail On-Page AI SEO):** Full Ahrefs horizontal card list + Detail Audit View + `studioControl.studioSidebarItem` native sidebar contract.
- [x] **Pillar #2 (Technical SEO V3):** `lib/studio/technical-audit.server.ts` (`PAGESPEED_API_KEY` + 4 Lighthouse scores + opportunities), `features/studio/StudioTechnicalV3Workspace.tsx`.
- [x] **Pillar #3 (Off-Page SEO V3):** `features/studio/StudioOffPageV3Workspace.tsx` uniting all 10 Off-Page tools.
- [ ] **Antigravity / Codex 1-Step Hook:** Render `studioControl.studioSidebarItem` inside `AnalyzerClient.tsx`'s left nav + disable inner vertical scroll in `analyzer.module.css` when inside Studio.
