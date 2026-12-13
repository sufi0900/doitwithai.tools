# Multi-Tool Website & Studio Preview — Critical Root-Cause Audit & Fix Blueprint

**Target Branch:** `codex/infographic-studio-redesign` (`sufi0900/doitwithai.tools`) — *never touch `production-cloudflare`*  
**Source of Audit:** 111-second live preview walkthrough (`bandicam 2026-11-30 20-51-22-242.mp4`)  
**Scope:** Fixing the **6 critical Studio & Multi-Tool Website defects** before any further template or landing page work.

---

## 1. Exact Root-Cause Diagnosis (What the Video Proved)

| # | Bug Observed in Video (Timestamps) | Exact Technical Root Cause | Target Fix |
| :--- | :--- | :--- | :--- |
| **1** | **Tablet & Mobile preview (`768px` / `390px`) crushes desktop grids instead of reflowing responsively** (`00:28–00:35`, `00:50–00:58`, `01:41–01:45`) | Tailwind `md:` / `lg:` breakpoints use CSS `@media (min-width: ...)`, which measures the **outer browser window (`1440px`)**, NOT the shrunk preview `<div>` (`390px` / `768px`). As a result, 3-column tool grids and 4-column scorecards stay locked in desktop multi-column layout and get crushed into 50px strips. | **Render Tablet & Mobile previews inside a true isolated `<iframe>` viewport** (using a dedicated lightweight `/ai-website-builder/preview` iframe bridge or `createPortal` into an isolated same-origin iframe copying stylesheets) sized to `768px` / `390px` so every Tailwind `@media` query—including inside all 126+ embedded tools—reflows natively at real Tablet and Mobile widths. |
| **2** | **`Tools` sub-page STILL shows the old V1 AI-slop directory with `Open & Customize Landing Page`, `Theme`, and `EDITABLE PAGE` badges** (`00:00–00:09`, `00:22–00:26`, `01:01–01:03`, `01:19–01:21`) | Phase W3 upgraded `MultiWebsiteSignatureHero.tsx` on **`Home`** (`00:42`), but clicking **`Tools (6)`** (or selecting `Tools` in the page dropdown) renders a **separate legacy Tools Directory component** (`public-projects-index.tsx` / `projects` sub-page) that still contains Studio-only copy (*"Select any tool below to preview its live landing page and customize..."*) and 6 bright blue `Open & Customize Landing Page` + `Theme` buttons. | **Replace the legacy `Tools` sub-page view 100% with `<V2MultiToolDirectoryHub />`** so both `Home` and `/tools` share one clean public-ready directory—zero `Open & Customize Landing Page`, zero `Theme` buttons, zero `EDITABLE PAGE` pills, and zero Studio copy on public cards. |
| **3** | **Clicking any tool while in `Preview` mode kicks you OUT of Preview back into Studio Edit mode, AND Studio edit bars leak into Preview mode** (`00:09–00:10`, `01:03–01:04`, `01:17`, `01:21–01:24`, `01:30`) | `onOpenTool` forcibly exits `isPreviewMode` (or re-opens the left inspector drill-down), AND `tool-page-canvas-editor.tsx` still renders the blue Studio bar (`Select page element · Copy & SEO · Widget · FAQs`) even when `isPreviewMode === true`. | **Enforce Strict Preview Mode Isolation:** When `isPreviewMode === true`, clicking any tool card, navbar link, or `← All Tools` **stays in Preview Mode** (`isPreviewMode` remains `true`), never opens the Left Inspector, and **completely hides** all Studio overlays (`Select page element`, `Customize` hover buttons, dashed outlines). |
| **4** | **Missing `Home` navigation link + weak Multi-Tool Homepage hero + duplicate `Projects` section** (`00:42–00:57`) | The website navbar (`About · Tools (6) · Contact · About Platform · Methodology · Submit A Tool · Blog`) has **no `Home` link and no clickable brand logo**, has duplicate `About` + `About Platform`, AND the homepage renders **both** the V2 tool grid at the top AND a legacy duplicate `SELECTED WORK / Projects` block below (`00:54`) plus giant `64px` H2s that wrap 1 word per line on mobile (`00:55–00:56`). | **Rebuild Multi-Tool Site Header & Homepage Hierarchy:**<br>• **Header:** Clickable Brand Logo + Site Name (links to `Home`) on the left + max 5 clean nav items (`Home`, `Tools`, `Blog`, `About`, `Contact`).<br>• **Hero:** Proper flagship matte charcoal (`#14171D`) hero with brand-anchored H1, clear 2-line value prop, `/` keyboard search bar, single-row category strip, and calm 1-line utility proof strip (`6 Free Browser Tools · Instant Results · Zero Signup`).<br>• **Body:** One clean 4-element tool grid (delete duplicate `SELECTED WORK / Projects`), 3-card `Latest Articles` strip, and clean proportional About/Contact sections using fluid `clamp()` headings. |
| **5** | **Unfriendly embedded tool behavior (auto-running blocking dark modal + redundant inner subtitle/dark-box padding)** (`00:11–00:15`, `01:04`, `01:14`, `01:22–01:25`) | `On-Page AI SEO Analyzer` auto-runs a sample audit on mount, flashing a blocking dark modal (`Running on-page SEO & content audit`) and hijacking scroll; other tools still render redundant intro paragraphs and heavy dark inner frames inside the white overlapping card. | **Clean `workspace-only` Tool Framing (`InteractiveWebsiteToolRunner.tsx`):** Disable auto-run blocking modals on initial mount (trigger sample audits **only** when the user clicks a `Try a sample:` preset or submits input), strip redundant inner tool intro paragraphs, and align inner tool surface tokens with the overlapping card so inputs appear immediately above the fold. |
| **6** | **Stale Top-Bar Project Title (`Executive Editorial 2D`) when viewing `DoItWithAI Flagship Publication`** (`00:00`, `00:18`, `00:42`) | Demo template switching updates the active template ID without syncing the displayed top-bar `projectName`. | Sync the top-bar title in demo mode to the active template's site title (or `siteDocument.brandName`) immediately on template switch. |

---

## 2. Architecture Deep Dive: True Responsive Preview (`<iframe>` Viewport Isolation)

Why a shrunk `<div>` (`max-w-[390px]`) can **never** fix responsive preview in Tailwind:
- Every Tailwind utility (`sm:`, `md:`, `lg:`, `xl:`) compiles to `@media (min-width: 640px | 768px | 1024px | 1280px)`.
- The browser evaluates `@media` against **`window.innerWidth`** (`1440px`), ignoring parent `<div>` width.
- Even if we converted our own `V2MultiToolDirectoryHub` to CSS `@container` queries, all **126+ transferred tools** (like `On-Page AI SEO Analyzer`'s 4-column scorecard at `01:44`) still rely on standard Tailwind `md:` / `lg:` classes.

**The Clean Industry-Standard Solution (`StudioResponsiveViewportFrame.tsx`):**
- When `device === "desktop"`, render the canvas directly at `100%` width (zero overhead, full edit interactivity).
- When `device === "tablet"` (`768px`) or `device === "mobile"` (`390px`), mount the preview inside a **same-origin `<iframe>` React Portal** (`width: 768px` or `390px`, `height: 100%`, mirroring document `<link rel="stylesheet">` & `<style>` tags + `dark` class on `iframe.contentDocument.documentElement`).
- **Result:**
  - `window.innerWidth` inside the iframe is genuinely **`390px`** (Mobile) or **`768px`** (Tablet)!
  - Every Tailwind `md:` / `lg:` breakpoint across all 16 templates AND all 126+ embedded tools reflows **identically to a real iPhone / iPad**!
  - Click handlers, React state, and dark-mode toggling continue working seamlessly through React's `createPortal` with zero full-page reloads!

---

## 3. Clean 3-Phase Execution Plan (M1 → M2 → M3)

We will execute strictly **one phase at a time**, verifying each phase in a real browser at Desktop (`1440×900`), Tablet (`768px` switcher), and Mobile (`390px` switcher) before moving to the next:

### Phase M1 — True Responsive Preview (`<iframe>` Portal) + Strict Preview Mode Isolation
- **New Foundation Module (pushed by us):** `features/website-builder/studio/StudioResponsiveViewportFrame.tsx` (same-origin React Portal iframe syncing Tailwind styles & Light/Dark class for `768px` Tablet and `390px` Mobile).
- **Wiring (`portfolio-studio.tsx`, `tool-page-canvas-editor.tsx`):**
  1. Wrap the Studio canvas preview in `<StudioResponsiveViewportFrame device={device} themeMode={themeMode} />` so Tablet (`768px`) and Mobile (`390px`) trigger real responsive breakpoints across templates and embedded tools.
  2. Enforce **Strict Preview Mode Isolation**: clicking any tool card, nav item, or `← All Tools` while `isPreviewMode === true` **stays in Preview Mode**, never re-opens the Left Inspector, and hides `Select page element | Copy & SEO | Widget | FAQs` and `Customize` overlays completely.
  3. Sync top-bar `projectName` with the active template/site name when switching templates in demo mode.

### Phase M2 — Multi-Tool Website Complete Redesign (Site Header, Homepage Hero & Retire Legacy `/tools` V1 Directory)
- **Target Files:** `public-projects-index.tsx`, `MultiWebsiteSignatureHero.tsx`, `portfolio-sections.tsx`, `multi-website-signature-templates.ts`.
- **Changes:**
  1. **Retire Legacy V1 `/tools` Directory:** Replace the old `TOOLS DIRECTORY PREVIEW` / `Open & Customize Landing Page` / `Theme` / `EDITABLE PAGE` view with `<V2MultiToolDirectoryHub />` (100% public-ready copy, zero Studio buttons).
  2. **Fix Site Header Navigation:** Add a clickable Brand Logo + Site Name (links to `Home`) on the left and consolidate the navbar to max 5 clean items (`Home`, `Tools`, `Blog`, `About`, `Contact` — removing duplicate `About` + `About Platform`).
  3. **Upgrade Multi-Tool Homepage:** Clean flagship matte `#14171D` hero (brand H1, sharp 2-line value prop, `/` search, single-row category tabs, quiet 1-line utility proof strip), **single** 4-element tool grid (remove duplicate `SELECTED WORK / Projects` block below), 3-card `Latest Articles` row, and fluid `clamp()` typography on About/Contact sections so mobile headings never break 1 word per line.

### Phase M3 — Embedded Tool UX Polish (`InteractiveWebsiteToolRunner.tsx`)
- **Target Files:** `InteractiveWebsiteToolRunner.tsx`, `V2SingleToolLandingHero.tsx`, `SingleWebsiteSignatureHero.tsx`.
- **Changes:**
  1. Disable auto-running blocking dark modals (`Running on-page SEO & content audit`) on initial mount inside Website Builder tool pages—only run sample audits when the user clicks a `Try a sample:` pill or clicks the tool's primary submit button.
  2. Strip redundant inner intro descriptions and heavy dark-box-in-white-card padding inside `workspace-only` mode so every tool's input form appears immediately above the fold in clean Light & Dark parity.
  3. Verify all 6 pre-loaded Multi-Tool utilities (`AI Meta Title`, `On-Page AI SEO Analyzer`, `JSON-LD Schema`, `Keyword Clustering`, `Readability & E-E-A-T`, `AI FAQ Generator`) open smoothly inside Preview Mode at Desktop, Tablet (`768px`), and Mobile (`390px`) with zero squished columns.
