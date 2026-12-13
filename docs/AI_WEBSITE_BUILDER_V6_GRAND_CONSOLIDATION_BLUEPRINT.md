# AI Website Builder V5–V6 Grand Consolidation Blueprint & Founder Decision Record

> **Repository:** `sufi0900/doitwithai.tools`
> **Active Preview Branch:** `codex/infographic-studio-redesign` (`codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`)
> **Production Branch Protection:** `production-cloudflare` is strictly untouched during preview cycles.
> **Last Updated:** December 3, 2026

---

## 1. Executive Summary

Between V5 and V6, the DoItWithAI Website Builder evolved from a fragmented set of disconnected editors and external links into a **single, unified, 2-pathway studio** living directly inside `/studio/website-builder` while keeping the public landing page `/ai-website-builder` clean and focused.

Every major UX friction point surfaced during live Founder walkthroughs has been resolved:
1. **Single-Button `/studio` Card:** Replaced the external-navigating two-button banner (`Open Website Builder Studio` + `Browse 16 Templates`) with a clean, single-CTA card (`Open Website Builder Studio`) that navigates directly inside `/studio/website-builder`.
2. **Two Clear Pathways (Zero 3rd Studio Confusion):**
   - **Pathway 1 — Template Sites (`/studio/website-builder/templates` → `/studio/website-builder/template/[draftId]`):** Browse all **16 default `TEMPLATE_CONTRACTS` + E-Commerce Storefront (17 total)** — including Multiple Tool Website, Single Tool Website, Micro Website, 3D Kinetic Orbital / Editorial Portfolios, SaaS, Directory, Agency, Blog, and Storefront — inspect real live iframe previews, and edit drafts cleanly.
   - **Pathway 2 — Visual Drag-and-Drop Builder (`/studio/website-builder/visual/new` → `/studio/website-builder/visual/[draftId]`):** Full-viewport (`fixed inset-0 z-[100]`) 63-block Puck Composable Engine with collapsible AI Website Agent (`agentOpen` defaulted to `false` so the live canvas owns the screen).
3. **V4 Pro Studio Retired → 4 Power-Tool Drawers Integrated Directly Into Puck:** Instead of maintaining a confusing separate 3rd studio (`V4 Pro Studio` modal operating on a separate `SiteProjectV4` schema), its four highest-value power tools now open as slide-over drawers directly inside the Puck Visual Studio toolbar and operate live on `ComposableSiteDocument`:
   - **Theme & Fonts** (`GlobalThemeFontSwitcherDrawer`)
   - **Page SEO & OpenGraph** (`PageSeoOpenGraphDrawer`)
   - **Pre-Publish Site Auditor** (`PrePublishSiteAuditorDrawer`)
   - **Portable Code Exporter** (`PortableSiteExporterModal`)

---

## 2. Founder Discussion & UX Decision Ledger

| # | Topic / Founder Feedback | Root Cause Identified | Architectural Decision & Fix |
|---|---|---|---|
| 1 | **Dashboard `/studio` banner kicked users out to external routes** | Bottom banner rendered two external links (`Open Website Builder Studio ↗` and `Browse 16 Templates ↗`) navigating outside `/studio`. | Converted into a unified single-button card inside `StudioWorkspaceHubClient.tsx` navigating directly to `/studio/website-builder` (Commit `83d31b3b`). |
| 2 | **Clicking any template opened the same single/e-commerce preview** | `TemplateGalleryV6` and `TemplateLivePreviewV6` only exposed a partial hardcoded subset instead of all production templates. | Wired all **16 `TEMPLATE_CONTRACTS` + `ecommerce-storefront` (17 total)** including 3D Kinetic Orbital, Portfolios, Multi-Tool, Micro-Tool, and real iframe preview rendering (`e4b4162`, `83d31b3b`). |
| 3 | **Visual editor looked cramped inside dashboard chrome** | Outer dashboard top bar + left sidebar + left Puck blocks + right Puck inspector + open AI Agent squeezed the canvas to ~33% auto-zoom. | Mounted `/studio/website-builder/visual/[draftId]` as a full-viewport studio shell (`fixed inset-0 z-[100]`) with `agentOpen` defaulted to `false` (`83d31b3b`). |
| 4 | **"What was V4 Pro Studio? Why was it separate and is it completely gone?"** | V4 Pro Studio was built earlier as a standalone schema (`SiteProjectV4`) alongside Puck (`ComposableSiteDocument`), creating a confusing 3rd studio button. | Retired the separate 3rd studio entry point and preserved its 4 core power tools (**Theme & Fonts**, **Page SEO & OpenGraph**, **Pre-Publish Site Auditor**, **Portable Code Exporter**) as lazy-loaded (`next/dynamic`, `ssr: false`) drawers directly inside `ComposableStudioClient.tsx`. |
| 5 | **Cloudflare Workers Paid ($5/mo) bundle & zero paid UI libraries** | Heavy client bundles risk hitting edge worker limits; paid component kits violate project policy. | Strictly MIT/Apache-2.0/ISC libraries only; all 4 Puck drawers are dynamically imported client-side (`ssr: false`) with zero edge SSR overhead. |
| 6 | **Parallel Workspace Isolation (`features/studio/`)** | Social captions & email studio work runs in parallel on the same preview branch. | Strict directory isolation: Website Builder & Founder Hub updates never modify `features/studio/` or `production-cloudflare`. |

---

## 3. Completed Phase Tracker (V5 & V6)

### AI Website Builder V5 (Phases 1–5)
- **Phase 1–2 (`f061beb` → `8c845e2`):** Container-query responsive navigation, `--cw-*` Light/Dark design tokens, calm studio shell, and Smart Prompt Architect.
- **Phase 3–4:** `MediaSlotField` WebP image upload pipeline, 4 E-Commerce blocks, and 4-page storefront blueprint.
- **Phase 5:** Cloudflare Workers edge bundle audit & zero-SSR-bloat verification.

### AI Website Builder V6 Grand Consolidation (Phases 1–7)
- **Phase 1 (`9c85910`):** Restored `/ai-website-builder` public landing page and route boundaries.
- **Phase 2 (`9fe7eee`):** Unified `/studio/website-builder` 2-pathway hub inside the authenticated workspace.
- **Phase 3 (`c2612fb`):** Template Gallery & Read-Only Live Preview architecture.
- **Phase 4 (`83c8435`):** Template Draft Studio with custom pages, cards, and image uploads.
- **Phase 5 (`fde459a`):** Pathway 2 Visual Onboarding & `/studio/website-builder/visual/[draftId]` draft route.
- **Phase 6 (`bedc565`):** Public `/sites/[publicSlug]` edge renderer.
- **Phase 6.5 (`e4b4162`):** Real production template preview iframe + real 63-block Puck `ComposableStudioLoader` wiring.
- **Phase 6.8 (`83d31b3b`):** Single-button `/studio` Website Builder card, all 16 `TEMPLATE_CONTRACTS` + E-Commerce (17 total), full-viewport Puck canvas, `agentOpen: false`, and V4 Pro Studio 3rd-studio removal.
- **Phase 7 (Current Push):** Integrated all 4 V4 power-tool drawers (**Theme**, **SEO**, **Audit**, **Export**) directly into Puck `ComposableStudioClient.tsx` + published this V5–V6 Grand Consolidation Blueprint into `/founder-hub`.

---

## 4. Two-Pathway & 4-Drawer Puck Architecture

```text
/studio (Workspace Hub)
 └── Single Card: "AI Website & Blog Builder Studio" → [Open Website Builder Studio]
      └── /studio/website-builder (2-Pathway Unified Hub)
           ├── Pathway 1: Template Sites
           │    ├── /studio/website-builder/templates (All 16 TEMPLATE_CONTRACTS + E-Commerce = 17)
           │    ├── Live Read-Only Preview Iframe (real production template rendering)
           │    └── /studio/website-builder/template/[draftId] (Structured Draft Editor)
           └── Pathway 2: Visual Drag & Drop Studio (Puck Composable Engine — 63 Blocks)
                ├── /studio/website-builder/visual/new (Visual Onboarding)
                └── /studio/website-builder/visual/[draftId] (Full-Viewport fixed inset-0 z-[100])
                     ├── Live Canvas + Blocks + Outline + Page Inspector (AI Agent collapsed by default)
                     └── Integrated V4 Power-Tool Drawers (lazy-loaded on ComposableSiteDocument):
                          ├── [Theme]  → GlobalThemeFontSwitcherDrawer
                          ├── [SEO]    → PageSeoOpenGraphDrawer
                          ├── [Audit]  → PrePublishSiteAuditorDrawer
                          └── [Export] → PortableSiteExporterModal
```

---

## 5. Key Files & Test Coverage

- `features/studio/StudioWorkspaceHubClient.tsx` — Single-button Website Builder Studio card inside `/studio`.
- `features/website-builder/dashboard/TemplateGalleryV6.tsx` & `TemplateLivePreviewV6.tsx` — Full 17-template gallery (16 `TEMPLATE_CONTRACTS` + E-Commerce) and live iframe preview.
- `app/studio/website-builder/visual/[draftId]/page.tsx` — Full-viewport Puck studio shell (`fixed inset-0 z-[100]`).
- `features/website-builder/composable/ComposableStudioClient.tsx` — 63-block Puck studio with all 4 lazy-loaded V4 drawers (`Theme`, `SEO`, `Audit`, `Export`) wired to live `ComposableSiteDocument`.
- `docs/AI_WEBSITE_BUILDER_V6_GRAND_CONSOLIDATION_BLUEPRINT.md` — Canonical Markdown blueprint.
- `lib/founder-hub/website-builder-v6-blueprint.ts` & `features/founder-hub/WebsiteBuilderV6BlueprintSection.tsx` — Interactive `/founder-hub` blueprint section mounted behind `FounderLoginGate` in `app/founder-hub/page.tsx`.
- `tests/v5-*.test.mjs` & `tests/v6-phase3-template-preview.test.mjs` — Automated Node test suite validating template coverage, single-button card, full-viewport Puck, 4 integrated drawers, and Founder Hub blueprint wiring.
