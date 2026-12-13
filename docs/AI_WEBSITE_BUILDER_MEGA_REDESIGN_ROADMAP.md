# AI Website Builder — Mega Redesign Plan & Master Roadmap (`doitwithai.tools`)

**Target Branch:** `codex/infographic-studio-redesign` (`sufi0900/doitwithai.tools`) — *never push directly to `production-cloudflare`*  
**Design Standard:** Aligned 100% with `docs/ANTI_AI_SLOP_SAAS_UX_REDESIGN_PLAYBOOK.md`, `STUDIO_TOKENS`, and the V2 Ahrefs-style `ToolLandingHero` architecture.  
**Scope:** End-to-end redesign of **(1) Public Landing Page (`/ai-website-builder`)**, **(2) Prompt-First Onboarding V2 (`/ai-website-builder/start`)**, **(3) Website Studio Workspace & Left/Right Inspector Panels (`/ai-website-builder/studio/[projectId]`)**, **(4) Optional/Feature-Flagged Voice Agent Architecture**, and **(5) Template-by-Template Upgrades across all 16 Templates** (prioritizing **Multi-Tool Directory** & **Single-Tool Website** templates first).

---

## 1. Primary Reality Audit: 7 Core Flaws Found in Walkthrough & Codebase

Auditing the live 115-second walkthrough (`codex-infographic-studio-redesign`) alongside `features/website-builder/` revealed 7 structural "AI Slop" and hackathon-era bottlenecks that make the product feel cluttered and hard to use:

| # | Surface & Repo Files | Current Defect Observed | Target Fix |
| :--- | :--- | :--- | :--- |
| **1** | **Public Landing Page** (`app/ai-website-builder/page.tsx`, `features/website-builder/start/WebsiteBuilderShowcase.tsx`) | Giant eyebrow pill, blue-gradient H1 pitching expired **live voice interview** tokens, 3 competing hero CTAs, 4 dense feature boxes, and **text-only 16-template cards** packed with 32 competing buttons (`Use Template` + `Live Demo`). | Matte `#14171D` hero with **inline Prompt-First PLG input + 4 starter chips** ([Lovable](https://lovable.dev/), [Dorik AI](https://dorik.com/ai-website-builder)), visual mini-preview template cards ([Studio 5 Creative / NN/g](https://studio5creative.com/top-ux-ui-trends-for-2026/)), honest Writer-to-Website & Tool-Builder positioning, and 6–8 SEO FAQs. |
| **2** | **Onboarding Flow** (`app/ai-website-builder/start/page.tsx`, `creation-flow.tsx`, `vox-guided-interview.tsx`) | Hackathon-era 3-card chooser (`01 · RECOMMENDED: Start voice creation →`, `02 · ACCESSIBLE ALTERNATIVE`, `03 · 16 CURATED TEMPLATES`) with dead voice entry and awkward vertical gap. | **2-Step Prompt-First Onboarding**: Pick Website Type/Template → Write plain-English brief → **Animated AI Research, Thinking & Schema Slot-Mapping** → Hydrate clean first prototype (with unsupported/irrelevant inputs safely held or ignored). |
| **3** | **Studio Top & Bottom Chrome** (`features/website-builder/studio/portfolio-studio.tsx`, `website-studio.module.css`) | Duplicate browser/preview bar inside the canvas (`LIVE CANVAS`, `Back to homepage preview`, `Click any tool card...`) + noisy bottom debug strip (`ONE-SENTENCE COMMAND PIPELINE` with truncated section pills). | **One slim `52px` Studio Top Bar** with single `Preview` toggle, device switcher, and page switcher ([Framer](https://www.framer.com/), [Webflow](https://studionamma.com/news/webflow-the-ultimate-guide-to-building-websites-in-2025)). Delete the bottom command-pipeline bar and duplicate inner canvas bar. |
| **4** | **Right AI Director & Broken Voice Agent** (`features/website-builder/voice/voice-panel.tsx`, `use-assemblyai-agent.ts`, `visitor-vox.tsx`) | Permanent 3rd column cramping the live canvas, repeating `SYSTEM: Project not found.` / `SYSTEM: Portfolio not found.` errors, and a broken `Start voice` button (expired hackathon tokens). | **Collapse Right AI Director by default** (toggleable like `Article AI`). Fix hydration boot errors. Preserve 100% of voice code behind `NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT=false` so it stays clean now and re-enables with 1 env flag later. |
| **5** | **Left Inspector Form Walls & V1 Tool Fields** (`manual-controls.tsx`, `tool-page-canvas-editor.tsx`, `tool-page-property-control.tsx`) | Giant `Shape the experience` header, nested blue template boxes, endlessly scrolling form fields, and **outdated V1 AI-slop tool fields** (`Hero Eyebrow / Kicker`, `Feature Badges`, `Right Hero Card Highlights`, `Theme & Gradient`). | Clean section-by-section Left Inspector (`Hero`, `About`, `Tools/Projects`, `Blog`, `Contact`, `Theme`) with Gestalt spacing (`4px` label-input, `24px` group gap) ([Blake Crosley](https://blakecrosley.com/guides/design)) and **V2 Ahrefs-style tool customizer fields** (retiring V1 slop fields). |
| **6** | **Multi-Tool & Single-Tool Templates** (`MultiWebsiteSignatureHero.tsx`, `SingleWebsiteSignatureHero.tsx`, `multi-website-signature-templates.ts`, `single-website-signature-templates.ts`) | Multi-Tool grid blasts **6 solid blue `Open & Customize Landing Page` buttons + `Theme` buttons** with neon pills; Single-Tool hero uses a cluttered 2-column split with a noisy right-side feature box. | Upgrade Multi-Tool to **V2 Ahrefs / Raycast / TinyWow Hub** (`/` search, 5–8 clean buckets, 4-element quiet cards, V2 `ToolLandingHero` per tool) and Single-Tool to **V2 Ahrefs / Squoosh Zero-Click Utility** (overlapping interactive card + clickable samples). |
| **7** | **Copy-Paste Editorial/Brand Templates** (`editorial-flagship-hero.tsx`, `editorial-flagship-templates.tsx`, `collection-templates.tsx`) | `Creator Newsletter`, `Founder Authority`, and `Consultant & Agency` share the exact same dark-blue gradient split hero + `FEATURED DISPATCH` layout, looking like clones. | Differentiate each template with distinct 2026 editorial architectures (monochrome hairline, crisp light editorial, split-screen newsletter) without generic dark-blue gradients ([925Studios](https://www.925studios.co/blog/ai-slop-web-design-guide), [Fireart Studio](https://fireart.studio/blog/the-best-web-design-trends/)). |

---

## 2. Pillar 1 — Public Landing Page (`/ai-website-builder`) Overhaul

**Files:** `app/ai-website-builder/page.tsx`, `features/website-builder/start/WebsiteBuilderShowcase.tsx`

### Core Positioning & Above-the-Fold Architecture
Research shows users form visual trust judgments in **50 milliseconds** ([Studio 5 Creative / NN/g](https://studio5creative.com/top-ux-ui-trends-for-2026/)), and delivering first value within **60 seconds** drives roughly **2x higher Day-7 retention** ([Fora Soft 2026](https://www.forasoft.com/blog/article/mobile-app-ux-design-best-practices)). To balance prompt speed against blank-box paralysis ([Appcues](https://www.appcues.com/blog/best-user-onboarding-examples), [Gleam Studio](https://www.gleamstudio.design/blog-post/ui-design-trends-2026)), use a **Hybrid Prompt-First Hero + Visual Template Showcase**:

1. **Matte Charcoal Hero (`#14171D`, zero neon orbs, zero eyebrow pill stacks):**
   - **Breadcrumb:** `Home / AI Website Builder`
   - **Single-String Solid White H1 (`-0.02em`):** `AI Website Builder for Tool Hubs, Blogs & Portfolios`
   - **Concise Subtitle (2 lines max):** `Describe your site in plain English or pick a template. Launch a fast, SEO-ready multi-tool hub, single-tool site, or editorial publication—connected directly to AI Content Writer.`
   - **Inline Prompt-First PLG Box:** Single clean textarea (`"Describe the website you want to build..."`) + **1 solid primary CTA (`Generate Website Free →`)** + secondary text link (`Browse 16 Templates ↓`).
   - **4 Clickable Starter Prompt Chips (Prevents Blank-Box Paralysis):**
     - `Multi-Tool SEO Directory (6+ live tools)`
     - `Single-Tool Micro-SaaS Website`
     - `Developer & Consultant Portfolio`
     - `Authority Niche Blog & Newsletter`
2. **Interactive 3-Step Visual Pipeline Strip (Matching `/ai-content-writer` Visual Standard):**
   - `01 Describe in Plain English` → `02 AI Maps Sections & Theme` → `03 Customize & Publish + Sync Blog Posts`
3. **Visual Template Gallery (Replace Text-Only Cards!):**
   - Clean 1-row category filter bar (`All 16`, `Tool Websites`, `Blogs & SEO`, `Portfolios`, `SaaS`, `3D`).
   - Every card shows a **real 16:10 visual mini-preview** (lightweight scaled SVG/HTML preview or static WebP screenshot of the actual template), Template Name, 1-line outcome summary, and **1 quiet hover action (`Preview` / `Use`)** — cutting visual button noise by >60% ([Durable](https://durable.com/), [Dorik AI](https://dorik.com/ai-website-builder)).
4. **Honest Ecosystem Bridge Section:**
   - Showcase the real **AI Content Writer → Website Builder 1-Click Publish** loop and the **126+ Built-In Interactive Tools Catalog** (zero fake G2/Trustpilot badges, zero broken voice-interview promises).
5. **SEO & FAQ Section (`SoftwareApplication` + `FAQPage` JSON-LD):**
   - 6–8 direct-answer FAQs covering free usage, custom tool installation, Writer-to-Website publishing, SEO/indexing, and manual control. Keep `/ai-website-builder` `200 OK`, `index, follow`, and `LCP <= 2.5s` ([Pragma-Code 2026](https://www.pragma-code.de/en/blog-seo-landing-pages)).

---

## 3. Pillar 2 — Prompt-First Onboarding V2 & Schema-Aware LLM Pipeline

**Files:** `app/ai-website-builder/start/page.tsx`, `features/website-builder/start/creation-flow.tsx`, `features/website-builder/domain/project-creation.ts`, `features/website-builder/domain/template-contracts.ts`, **New API:** `app/api/website-builder/generate-from-prompt/route.ts`

### Replacing the 3 Hackathon Cards with a Clean 3-Stage Flow

```text
[Stage 1: Type & Template]  ──▶  [Stage 2: Natural-Language Brief]  ──▶  [Stage 3: Animated AI Thinking & Slot Mapping]  ──▶  [Live Studio]
```

#### Stage 1 — Choose Website Type & Template
- Present **5 crisp Website Type cards**:
  1. **Multi-Tool Directory** *(1 flagship template — auto-selected)*
  2. **Single-Tool Website** *(1 flagship template — auto-selected)*
  3. **Portfolio & Personal Brand** *(4 templates — pick one or select `"Auto-pick best match"`)*
  4. **Authority Blog & Newsletter** *(3 templates — pick one or `"Auto-pick best match"`)*
  5. **Startup, SaaS & 3D** *(2 SaaS + 5 3D templates — pick one or `"Auto-pick best match"`)*
- If the user arrived from the landing page prompt box with text already typed, pre-fill Stage 2 and auto-highlight the matched Website Type.

#### Stage 2 — Plain-English Website Brief
- One clean, generous textarea (`field-sizing: content`, `min-height: 140px`) where the user writes naturally in English:
  - *Example:* `"I'm Bilal, a technical SEO consultant based in Islamabad. I have 6 years of experience auditing SaaS sites, built 3 open-source scripts, and want a clean portfolio. Here's my LinkedIn, GitHub, and also my Reddit and Quora profiles..."`
- Optional quick-fill sample chips (tailored to the selected Website Type) + optional Website Name / Brand Color override (collapsed under `"Optional preferences ▾"` so the screen stays calm).
- Primary CTA: **`Build My First Prototype →`**

#### Stage 3 — Animated AI Research, Thinking & Slot-Mapping Screen
Matching the satisfying live progress experience of AI Content Writer (and 2026 streaming UX standards per [Blake Crosley](https://blakecrosley.com/guides/design) and [Groovy Web](https://www.groovyweb.co/blog/ui-ux-design-trends-ai-apps-2026)):
- Display discrete, real-time **Streaming Phase Pills** (`aria-live="polite"`, `role="status"`, `150–250ms` `transform`/`opacity` transitions, wrapped in `prefers-reduced-motion`):
  1. **Analyzing brief & intent** *(extracting name, niche, audience, tools/projects, links)*
  2. **Selecting layout & theme tokens** *(matching template variant + contrast-safe palette)*
  3. **Mapping content into template schema** *(filling `Hero`, `About`, `Tools/Projects`, `Blog`, `Contact`)*
  4. **Validating slot bounds & holding unsupported items** *(enforcing headline/card length limits)*
  5. **Hydrating Live Studio Prototype** *(auto-transitions into `/ai-website-builder/studio/[projectId]`)*

#### Strict Schema-Aware Slot-Mapping & Graceful Hold/Ignore Contract
Inspired by [Webflow Flowkit](https://webflow.com/blog/ai-site-builder) and strict proposal-vs-execution JSON validation ([Jun-Kim, Sept 2026](https://dev.jun-kim.net/2026/09/22/structured-ai-outputs-validate-model-data-before-your-application-uses-it/)):
- The LLM **never outputs raw HTML/CSS**. It outputs a strict Zod-validated JSON payload bound to the selected template's `template-contracts.ts` schema:
  ```ts
  type PromptHydrationResult = {
    selectedTemplateId: string;
    themeTokens: { mode: "dark" | "light"; accent: string; fontPair: string };
    mappedSlots: {
      hero: { title: string; subtitle: string; primaryCtaLabel: string };
      about?: { heading: string; bio: string; location?: string };
      toolsOrProjects?: Array<{ title: string; summary: string; slug?: string }>;
      contact?: { email?: string; socialLinks: Array<{ platform: string; url: string }> };
      faqs?: Array<{ q: string; a: string }>;
    };
    // Relevant user facts that don't have a slot in this template (e.g., Reddit/Quora link or custom section request)
    heldItems: Array<{ label: string; value: string; reason: string }>;
    // Off-topic chatter or nonsensical prompt fragments cleanly skipped
    ignoredSummary?: string;
  };
  ```
- **Why this solves the exact Reddit/Quora example:** If the user includes a Reddit or Quora URL and the template's Contact schema supports custom social links, it maps cleanly into `contact.socialLinks`. If the user asks for something with **no section in the template** (e.g., *"add a booking calendar"* or *"add a crypto price ticker"*), it does **not** break the layout or hallucinate ugly blocks—it is placed cleanly in `heldItems` (visible in a quiet, dismissible `"Held Notes"` badge inside Studio so the user knows why it was skipped and keeps full transparency per [Userpilot 2026](https://userpilot.com/blog/onboarding-ux-examples/)).

---

## 4. Pillar 3 — Website Studio Shell, Left Inspector Panels & Voice Agent Strategy

**Files:** `features/website-builder/studio/portfolio-studio.tsx`, `manual-controls.tsx`, `website-studio.module.css`, `tool-page-canvas-editor.tsx`, `tool-page-property-control.tsx`, `CatalogToolInstaller.tsx`, `features/website-builder/voice/voice-panel.tsx`, `use-assemblyai-agent.ts`, `features/website-builder/public/visitor-vox.tsx`

### A. Clean Full-Viewport App Shell (`h-dvh overflow-hidden`)
Modeled on [Framer](https://www.framer.com/), [Webflow Designer](https://studionamma.com/news/webflow-the-ultimate-guide-to-building-websites-in-2025), and our newly shipped `/studio/writer`:
- **Single Slim `52px` Top Bar:**
  - **Left:** `← My Websites` + Inline Editable Project Name + Subtle `Saved · Rev N` status text (no pulsing dot).
  - **Center:** Device Switcher (`Desktop | Tablet | Mobile`) + Active Page Switcher (`Home | Tools | Blog | About`).
  - **Right:** `Undo / Redo`, **ONE** `Preview` toggle (eye icon), `Write Blog Post ↗`, `AI Director` toggle button, and **ONE** primary `Publish` CTA.
- **Delete Redundant Chrome Completely:**
  - Remove the secondary inner `LIVE CANVAS` / `Back to homepage preview` dark strip inside the canvas frame.
  - Remove the bottom `ONE-SENTENCE COMMAND PIPELINE` pill bar completely.
- **Default 2-Pane Layout (Left Inspector `320px` + Full-Width Live Canvas):**
  - Right AI Director is **collapsed by default**, freeing ~300px of horizontal space so the live website preview renders at realistic desktop proportions instead of a squished tablet column!

### B. Voice Agent Preservation & Optional Feature Flag
- **Do NOT delete** `features/website-builder/voice/*` or `visitor-vox.tsx`.
- Introduce a single environment flag: `NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT` (default `false`).
- **When `false` (Current Production/Preview Mode):**
  - Hide `Start voice`, voice-interview badges, and `Visitor AI Agent` voice prompts across `/ai-website-builder`, `/start`, and `/studio`.
  - Keep **text-based AI Studio Director** inside the collapsible Right Panel (allowing section edits via text chat + `@section` context chips, modeled on [Framer 3.0 Agents](https://www.framer.com/agents/)).
  - Fix the `SYSTEM: Project not found. / Portfolio not found.` boot error in `voice-panel.tsx` by gating context fetches until `projectId` and `siteDocument` are hydrated.
  - Add a quiet toggle note in Website Settings: *"Voice Director is currently disabled (enable via API configuration when ready)."*
- **When `true` (Future Re-Activation):** Flipping the env var + adding valid voice API tokens immediately restores the Voice Director button without rewriting a single line of voice pipeline code.

### C. Section-by-Section Left Inspector Redesign (`manual-controls.tsx`)
Eliminate the bloated `WEBSITE STUDIO · LIVE CUSTOMIZER / Shape the experience` header, giant blue template info box, and endless vertical scrolling walls. Adopt a **Compact Section Icon Rail (`48px`) + Context-Aware Inspector (`280–300px`)** using Gestalt Proximity (`4px` label-to-input, `24px` group gap, zero nested cards per [Blake Crosley](https://blakecrosley.com/guides/design) and [Carrd Section View](https://carrd.com/docs/building/using-section-view)):

| Inspector Section | Old Clutter (Remove) | New Clean Controls (Keep & Refine) |
| :--- | :--- | :--- |
| **1. `Hero`** | Giant template explainer box, eyebrow pill inputs, gradient pickers, multiple competing CTA boxes. | Single-string `Headline`, 2-line `Subtitle`, `Primary CTA` (Label + Link), optional `Hero Layout Variant` (`Matte Dark` / `Crisp Light`). |
| **2. `About`** | Cramped portrait uploader + inline helper walls. | Compact Avatar row (`Upload / Remove`), `Section Heading`, `Bio` (`field-sizing: content`), `Key Highlights` (max 3 clean bullets), `Edit Full About Page →` button. |
| **3. `Tools / Projects`** *(Biggest Win!)* | Stacked `PATH A` + `PATH B` + nested `View/Theme/Inputs` + `Inspector Property` + `TOOL LANDING PAGE STUDIO CUSTOMIZER` + **V1 slop fields** (`Hero Eyebrow`, `Feature Badges`, `Right Hero Card Highlights`, `Theme & Gradient`). | **Clean 2-View Drill-Down:**<br>• **List View:** Compact list of installed tools/projects (toggle visibility, reorder, `Edit →`) + 2 clean triggers at bottom: `+ Add from 126+ Catalog` (opens searchable drawer) & `+ Custom Tool`.<br>• **Focused Tool Page View (Back `← Tools`):** Clean 3-tab sub-inspector (`Copy & SEO` · `Widget Inputs` · `FAQs`) mapped **strictly to V2 `ToolLandingHero` fields** (`H1 Title`, `Subtitle`, `Slug`, `SEO Meta Title/Desc`, `Default Input Placeholder`, `Sample Presets`, `FAQs`). **Retire all V1 slop fields.** |
| **4. `Blog Posts`** | Sparse box with confusing auto-sync text. | Clean list of published/draft posts (title + date + `Hide/Show`), **`+ Write New Post in Content Writer ↗`** bridge button, and `Blog Listing Settings`. |
| **5. `Contact`** | Unstyled raw inputs + inconsistent social link adder. | `Contact Heading`, `Email`, `Location`, `Button Label`, clean `Social Links` list (GitHub, LinkedIn, X, YouTube, Reddit, Quora, Custom URL), plus **`Held Notes` banner** if onboarding held any extra links. |
| **6. `Design & Theme`** | Endless vertical list of 16 text-heavy template cards. | **3 Clean Sub-Tabs:** `Palette & Mode` (Matte Charcoal / Editorial Light / Single Brand Accent), `Typography` (3 curated editorial pairs), and `Templates` (visual mini-preview grid grouped by category with `Preview` & `Switch`). |

---

## 5. Pillar 4 — Template-by-Template Upgrade Roadmap (All 16 Templates)

### Tier 1 — Highest Priority: Tool Website Templates (Align with V2 Ahrefs / Raycast / Squoosh Standard)

#### 1. Multi-Tool Directory (`DoItWithAI Flagship Publication` — `MultiWebsiteSignatureHero.tsx` + `multi-website-signature-templates.ts`)
- **What's Broken Today:** Neon pill header (`MULTI-TOOL DIRECTORY & PUBLICATION · 6 LIVE TOOLS`), 2-row filter pills, **6 giant bright blue `Open & Customize Landing Page` buttons + 6 `Theme` buttons** creating a wall of visual noise, and V1 individual tool landing pages with right-side clutter cards.
- **V2 Target Architecture** (benchmarked against [Ahrefs Free SEO Tools](https://ahrefs.com/free-seo-tools), [TinyWow](https://tinywow.com/), and [Raycast Store](https://www.raycast.com/store)):
  - **Compact Matte Charcoal (`#14171D`) Hub Hero:** Clean H1 + 1-line subtitle + full-width keyboard-accessible search bar (`/` shortcut) + 1 single-row horizontal category strip (`All`, `On-Page & Meta`, `Technical`, `Schema`, `Content`, `Readability` — max 5–8 clean buckets).
  - **Clean 4-Element Tool Cards:** Monochrome icon + Tool Title + 2-line outcome description + subtle `Open Tool →` hover cue (zero solid blue buttons on every card; edit/customize triggers appear **only** inside Studio hover overlay, never polluting the public visitor view).
  - **Dedicated V2 Tool Landing Pages:** Clicking any tool opens a clean **Ahrefs-style V2 `ToolLandingHero`** (matte `#14171D` top band, single-string solid white H1, crisp overlapping interactive tool widget with clickable sample inputs, and clean below-the-fold methodology + FAQs).
  - **Editorial Blog Strip Below:** 3-card clean publication row synced from AI Content Writer.

#### 2. Single-Tool Website (`Micro-SaaS & AI Tool Launchpad` — `SingleWebsiteSignatureHero.tsx` + `single-website-signature-templates.ts`)
- **What's Broken Today:** `FLAGSHIP STANDALONE AI TOOL WEBSITE` pill, cluttered 2-column split hero with a noisy right-side dark box (`V2.4 · LIVE · FREE BROWSER UTILITY` + 3 bullets + giant blue `Launch` button), pushing the actual interactive tool down the page.
- **V2 Target Architecture** (benchmarked against [Ahrefs Keyword Generator](https://ahrefs.com/keyword-generator), [Squoosh](https://squoosh.app/), and [Excalidraw](https://excalidraw.com/) — *note: Remove.bg's standalone site sunsets Dec 1, 2026 into Canva, so Ahrefs + Squoosh are the active benchmarks*):
  - **Zero-Click Overlapping Interactive Hero:** Matte `#14171D` compact header (minimal nav + tight single-string H1 + 1-line subtitle) with the **live interactive tool widget (`bg-white dark:bg-[#181C24]`) overlapping the fold immediately** (zero extra clicks to start).
  - **Instant Sample Presets (0-Second TTFV):** Include 2–3 clickable realistic sample pills right inside the widget (`"Try sample: SaaS Pricing Page"`, `"Try sample: Technical Blog"`) so cold visitors see live output in 1 click ([Squoosh](https://squoosh.app/)).
  - **Privacy Reassurance Inline:** Place a calm 1-line trust cue right beside the primary action (`"Runs instantly in your browser · No signup required"` per [Moda 2026](https://moda.app/blog/saas-landing-page)).
  - **Below-the-Fold SEO Sequence (`Promise → Mechanism → Proof → FAQ`):** Clean 3-step visual workflow, real output breakdown, persona use cases, and `FAQPage` accordion with semantic HTML5 & JSON-LD ([Pragma-Code 2026](https://www.pragma-code.de/en/blog-seo-landing-pages)).

---

### Tier 2 — Portfolio & Personal Brand Templates (4 Templates)

| Template | Current State | Specific Upgrade Plan |
| :--- | :--- | :--- |
| **`Founder Authority & Advisory Hub`** | Identical dark-blue gradient split hero cloned from Newsletter/Consultant. | Rebuild with a **Linear / Folioss-inspired monochrome dark editorial** layout (`#0F1116` canvas, `1px` hairlines, tight sans + monospace metadata, structured career/work timeline, zero blue-purple gradients) ([Moda 2026](https://moda.app/blog/saas-landing-page), [Folioss](https://folioss.com/en/read-cv-alternative)). |
| **`Consultant & Agency Lead Engine`** | Same dark-blue gradient clone as Founder Authority. | Convert to a **high-trust Crisp Light Editorial (`#FFFFFF` / `#F8FAFC`)** layout with quantified case-study rows, clear service scope cards, and 1 calm booking/contact CTA ([Omakase 2026](https://www.oma-kase.com/blog/best-framer-portfolio-templates)). |
| **`Rose Creative Studio`** | Strong editorial serif + warm paper identity already working well. | Refine mobile typography scale (`clamp()`), `text-wrap: balance` on display serif headings, and clean 2-column project gallery spacing. |
| **`Executive Editorial 2D`** | Strong minimal print-style serif + monogram layout already working well. | Polish section dividers (`1px` hairlines), responsive monogram scaling on `<768px`, and clean bio/advisory metadata alignment. |

---

### Tier 3 — Blogging, Newsletter & SaaS Templates (5 Templates)

| Template | Current State | Specific Upgrade Plan |
| :--- | :--- | :--- |
| **`Authority Niche Blog & Review Hub`** | Clean light editorial base; needs sharper review/comparison hierarchy. | Standardize compact comparison tables, verdict callouts, and author E-E-A-T byline strip. |
| **`Olive Editorial Journal`** | Strong warm-paper print magazine feel. | Preserve paper typography; refine monograph card aspect ratios and mobile reading width (`65–72ch`). |
| **`Creator Newsletter & Knowledge Hub`** | Uses the generic dark-blue gradient split hero clone. | Rebuild as a **Ghost *Thoughts* / Substack-inspired** split editorial newsletter layout with prominent email subscribe card, latest issue highlight, and clean chronological archive ([Priority Vision 2026](https://www.priority.vision/best-ghost-themes/)). |
| **`Midnight Bento Product Hub`** | Good dark bento concept; check mobile grid reflow and card padding. | Enforce native CSS Grid responsive reflow (zero duplicated desktop/mobile DOM per [Fireart Studio 2026](https://fireart.studio/blog/the-best-web-design-trends/)) and single-accent button discipline. |
| **`Small Business & Service Startup`** | Standard service layout; needs sharper above-the-fold trust & CTA clarity. | Tighten hero height, replace generic icon boxes with structured service + pricing/process rows, and add local/service FAQ schema. |

---

### Tier 4 — Interactive 3D Cinemas (5 WebGL Templates)

- **Templates:** `Cinematic Orbit (3D)`, `Architectural Grid (3D)`, `Editorial Depth (3D)`, `Kinetic Gallery (3D)`, (+ 5th cinema variant in `section-cinema.tsx`).
- **Upgrade Plan:** Keep as an optional showcase category (never the default for SEO/tool sites); lazy-load Three.js scenes after initial paint (`LCP <= 2.5s`), enforce `prefers-reduced-motion` automatic 2D editorial fallback, and apply the same anti-AI-slop typography & contrast rules to floating overlay cards.

---

## 6. Master 6-Phase Implementation Schedule (Ready for Execution)

Execute strictly **one phase at a time**, pausing after each phase for visual verification (Light & Dark modes at `1440×900` & `390×844`) and an exact Antigravity-style diff summary (`X files changed +N -M`):

| Phase | Focus Area | Key Target Files | Definition of Done (Verification Gate) |
| :--- | :--- | :--- | :--- |
| **Phase W1** | **Studio Shell Cleanup + Voice Feature Flag + Collapsible AI Director** | `portfolio-studio.tsx`, `website-studio.module.css`, `voice-panel.tsx`, `use-assemblyai-agent.ts`, `visitor-vox.tsx` | Single `52px` top bar, zero bottom command strip, zero duplicate `LIVE CANVAS` bar, Right AI Director collapsed by default, zero `Project/Portfolio not found` logs, Voice cleanly gated behind `NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT=false`. |
| **Phase W2** | **Section-by-Section Left Inspector Overhaul + Retire V1 Tool Fields** | `manual-controls.tsx`, `tool-page-canvas-editor.tsx`, `tool-page-property-control.tsx`, `tool-page-properties.ts`, `CatalogToolInstaller.tsx` | Compact section rail + clean context-aware panels (`Hero`, `About`, `Tools/Projects`, `Blog`, `Contact`, `Design & Theme`), `4px`/`24px` spacing, zero nested boxes, and V2 `ToolLandingHero` tool customizer fields. |
| **Phase W3** | **Tier 1 Templates: Multi-Tool Directory & Single-Tool Website V2** | `MultiWebsiteSignatureHero.tsx`, `SingleWebsiteSignatureHero.tsx`, `multi-website-signature-templates.ts`, `single-website-signature-templates.ts` | Multi-Tool upgraded to V2 Ahrefs/Raycast hub (4-element quiet cards, `/` search, zero 6-blue-button grid, V2 tool landing pages); Single-Tool upgraded to zero-click overlapping widget + clickable sample presets. |
| **Phase W4** | **Prompt-First Onboarding V2 + Animated LLM Thinking & Hold/Ignore Pipeline** | `app/ai-website-builder/start/page.tsx`, `creation-flow.tsx`, `project-creation.ts`, `template-contracts.ts`, `app/api/website-builder/generate-from-prompt/route.ts` | 3 hackathon cards removed; clean Type/Template picker + plain-English prompt box + animated streaming phase pills + Zod-validated schema slot-mapping + `heldItems` drawer in Studio. |
| **Phase W5** | **Public `/ai-website-builder` Flagship SEO + PLG Landing Page** | `app/ai-website-builder/page.tsx`, `WebsiteBuilderShowcase.tsx` | Matte `#14171D` hero with inline prompt box + 4 starter chips, visual mini-preview template gallery (replacing text-only cards), zero voice-first claims, Writer-to-Website bridge, 6–8 FAQs + JSON-LD (`LCP <= 2.5s`). |
| **Phase W6** | **Tier 2–4 Template-by-Template Polish & Full 16-Template QA Sweep** | `editorial-flagship-hero.tsx`, `editorial-flagship-templates.tsx`, `collection-templates.tsx`, `section-cinema.tsx` | Eliminate dark-blue gradient clones across Founder/Consultant/Newsletter, enforce native CSS Grid reflow on Bento/SaaS, add `prefers-reduced-motion` 2D fallback on 3D, pass `tsc --noEmit` + 16-template Light/Dark/Mobile QA. |
