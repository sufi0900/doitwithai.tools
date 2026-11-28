# DoItWithAI Studio Ecosystem — Unified UX/UI Redesign Blueprint (All Remaining Panels)

**Target Scope:** Every non-editor view inside `/studio/*` on `codex/infographic-studio-redesign`:
1. Global Studio Design System & Shared Table/Header Primitives
2. Content Writer Listing (`/studio/writer` index)
3. Overview & Brand DNA (`/studio/overview`)
4. Social & Video Studio — Listing, Workbench & Sidebar Fix (`/studio/social`)
5. Email & Newsletter Studio (`/studio/email`)
6. Keyword Research & Topic Clusters (`/studio/keywords`)
7. SEO & Growth Workbenches (`/studio/on-page`, `/studio/technical`, `/studio/off-page`, `/studio/planner`)
8. Prompts, Tools & Playbooks Vault (`/studio/vault`)
9. Workspace Hub Root (`/studio`)

**Design Standard:** Match the exact industrial, matte-charcoal (`#14171D`) / crisp-editorial-light (`#FFFFFF`) craft standard already achieved in the redesigned `/studio/writer` editor and the 119 Ahrefs-style `/tools/[slug]` pages.

## 1. Universal Studio Design System (Apply Identically Across Every Panel)

1. **One Unified Accent Color (`#4F6BFF` dark / `#3B5BDB` light) — Zero Per-Platform Theme Hijacking:** Never recolor headers, card borders, badges, or primary buttons crimson/red/pink when switching to Instagram, Pinterest, or YouTube. Keep platform color exclusively inside `SocialBrandIcon`.
2. **Frameless Canvas-First Page Layout:** Render page headers, filter toolbars, and KPI strips directly on the clean Studio canvas (`#14171D` dark / `#F8FAFC` light) separated by generous spacing (`space-y-6`) and crisp `1px` hairlines (`rgba(255,255,255,0.08)` dark / `#E2E8F0` light). Reserve elevated cards (`#181C24` dark / `#FFFFFF` light, `rounded-xl border`) strictly for data tables, KPI tiles, and preview cards.
3. **Strict Button Hierarchy:** Maximum 1 primary solid-accent button per screen. All repeated table row actions (`Open`, `Resume`, `Write`, `Audit`, `Copy`) use clean secondary/ghost buttons.
4. **Unified Typography & Spacing Scale:** Page H1 `text-xl sm:text-2xl font-semibold tracking-[-0.02em]`; Subtitle `text-sm`; `tabular-nums` for KPIs/counts; `rounded-lg` buttons/inputs and `rounded-xl` cards/tables (zero `rounded-3xl` boxes, zero eyebrow pills, zero gradient text).
5. **Single Slim Top Bar (`52px`) + Unified Theme Toggle:** Shared across all `/studio/*` routes.
6. **Consistent Responsive Rules:** `240px` left sidebar (collapsible to `56px` rail) on `>=1280px`; slide-over drawer on `<1024px`; `overflow-x-auto` data tables and `44px` touch targets on `<768px`.

## 2. Panel-by-Panel Redesign Specification

- **Panel A — Content Writer Listing (`/studio/writer` index):** Frameless top header + single-row segmented status/search bar + spacious `<StudioTableShell>` with quiet icon repurpose triggers and secondary `Open →` / `Resume →` row buttons.
- **Panel B — Overview & Brand DNA (`/studio/overview`):** Frameless compact site header + flat 4-column `<StudioKpiStrip>` + clean `divide-y` diagnostics checklist (replacing 6 heavy cards) + compact Sitemap table.
- **Panel C — Social & Video Studio (`/studio/social`):** Add missing `Threads`, `Reddit`, and `Quora` to `StudioShell.tsx` left sidebar; remove all red/pink/crimson per-platform recoloring; hide duplicate 9-platform horizontal tabs on desktop (`lg:hidden`); unify listing table + 2-column workbench with `<StudioExportMenu>`.
- **Panel D — Email & Newsletter Studio (`/studio/email`):** Replace featured 16:9 banner graphics in top `Recent Newsletter Editions` with Email-First Preview Cards (Subject Line, Preview Text/Snippet, word count, `Open Studio` + `Copy HTML`).
- **Panel E — Keyword Research (`/studio/keywords`):** Frameless header + single compact toolbar (`New Ideas | Page Gaps`, search, `Cluster ▾` dropdown replacing 14 wrapped pills, `Status ▾` dropdown) + secondary `Write →` row buttons.
- **Panel F — SEO & Growth Workbenches (`/studio/on-page`, `/technical`, `/off-page`, `/planner`):** Frameless header + `<StudioQuickToolsDropdown>` (replacing 5–6 header shortcut pills) + clean Ahrefs-style URL input bar + crisp 50/50 Scorecard & Optimization Patch split.
- **Panel G — Prompts, Tools & Playbooks Vault (`/studio/vault`):** Replace giant 3-card switcher with compact segmented tabs (`Prompts | Tools | Playbooks`) + search + `Category ▾` dropdown; remove repetitive `Pre-filled` pills; use clean 4-element flat cards.
- **Panel H — Workspace Hub Root (`/studio`):** Remove uppercase eyebrow pills and align cards/borders/typography to the exact Studio tokens.

## 3. Phased Implementation Plan

1. **Phase 1 — Shared Studio Primitives (`features/studio/ui/`) & Blueprint Doc** *(Shipped in this commit)* + add `Threads`, `Reddit`, `Quora` to `StudioShell.tsx` & align `/studio` root.
2. **Phase 2 — Content Writer Listing (`/studio/writer` index) & Overview (`/studio/overview`).**
3. **Phase 3 — Social & Video Studio (`/studio/social`) & Email Studio (`/studio/email`).**
4. **Phase 4 — Keyword Research (`/studio/keywords`) & SEO Workbenches (`/studio/on-page`, `/technical`, `/off-page`, `/planner`).**
5. **Phase 5 — Prompts, Tools & Playbooks Vault (`/studio/vault`) + Full Light/Dark & Desktop/Mobile QA.**
