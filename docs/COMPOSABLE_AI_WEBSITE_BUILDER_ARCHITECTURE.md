# Composable Prompt-to-Website Builder & AI Layout Agent — Master Architecture Blueprint (`doitwithai.tools`)

**Target Branch:** `codex/infographic-studio-redesign` (`sufi0900/doitwithai.tools`) — *never touch `production-cloudflare`*  
**Executive Verdict:** Building a true **Prompt-to-Website Builder** where an AI Website Agent composes full multi-page business, SaaS, portfolio, tool, or data-driven sites out of reusable components (heroes, carousels, cards, tables, charts, funnels, heatmaps, dialogs, forms) **and** lets users manually drag, add pages, and customize everything afterward is **100% feasible on your existing Next.js App Router + Tailwind CSS + Cloudflare Workers ($5/mo) stack**—**without touching or breaking a single line of your 16 existing curated & 3D templates**.

The two core engineering rules that make this fast, affordable, and zero-crash:
1. **Use a 100% Permissive (MIT / Apache-2.0 / ISC), Tailwind-Native Component Registry** powered by **`@puckeditor/core` (MIT)** + **`shadcn/ui` (MIT)** + **`Embla Carousel` (MIT)** + **`TanStack Table` (MIT)** + **`Recharts` (MIT) & `Apache ECharts` (Apache-2.0)** + **`Lucide React` (ISC)**—avoiding MUI X Pro/Premium's commercial OEM design-builder restriction ([MUI Pricing FAQ](https://mui.com/pricing/)).
2. **Use a Structured JSON Component-Tree (Block AST) + Section-Scoped AI Tool-Calling** architecture (never raw React/JSX code generation)—delivering near-zero runtime crashes, native Cloudflare Workers SSR, bidirectional AI + manual visual drag-and-drop editing, and **10×–25× lower token cost** (~$0.001–$0.02 per full site, ~$0.00014 per edit).

---

## 1. Zero-Breakage Coexistence: Keeping All 16 Curated & 3D Templates 100% Safe

Run a clean **Dual-Engine Website Builder Architecture** inside `features/website-builder/`:

| Mode | Engine | Best For | Editing Experience | Impact on Existing 16 Templates |
| :--- | :--- | :--- | :--- | :--- |
| **Mode A: Signature Templates** *(Already Built)* | Existing `site-document.ts` + 16 curated/3D renderers (`MultiWebsiteSignatureHero`, `SingleWebsiteSignatureHero`, `section-cinema.tsx`, etc.) | Instant 1-click Multi-Tool Directories, Single-Tool Micro-SaaS, 3D Cinematic Portfolios, Authority Editorial Journals | Locked single-template Studio (`Hero`, `About`, `Tools/Projects`, `Blog`, `Contact`, `Theme`) | **Zero changes — 100% untouched & protected** |
| **Mode B: Composable Custom Site** *(New Engine)* | **Block AST JSON Tree** rendered via MIT `@puckeditor/core` (`<Puck>` client editor + `<Render>` RSC public renderer) ([Puck RSC Docs](https://puckeditor.com/docs/editor/data-and-rendering/server-components)) | Unique prompt-built Multi-Tool & Single-Tool websites, business/agency/SaaS sites, custom carousels, data grids, charts/funnels/heatmaps | Full visual drag-and-drop canvas + multi-page manager (`+ Add Page`) + **Subscription-Gated Right-Panel AI Website Agent** | Completely isolated project type (`engine: "composable"` vs `engine: "signature"`). |

---

## 2. Visual Page-Builder Engine Comparison (Why `@puckeditor/core` Wins)

| Dimension | **Puck (`@puckeditor/core` v0.24.2)** *(Recommended)* | Craft.js (`@craftjs/core`) | GrapesJS / Studio SDK |
| :--- | :--- | :--- | :--- |
| **License** | **MIT** for core editor & renderer ([GitHub `puckeditor/puck`](https://github.com/puckeditor/puck)); skip paid Puck Cloud AI and wire your own LLM for $0 markup ([Puck Pricing](https://puckeditor.com/pricing)) | **MIT** ([npm `@craftjs/core`](https://www.npmjs.com/package/@craftjs/core)) | Core `grapesjs` is BSD-3-Clause; **Studio SDK is proprietary commercial ($200–$2,000/mo)** gated by domain & sessions ([GrapesJS SDK Pricing](https://grapesjs.com/sdk/pricing)) |
| **Bundle Weight (min+gzip)** | **90.4 kB** (includes full editor UI; public visitor pages ship only lightweight `<Render>`) ([EditorStack 2026](https://www.editorstack.cc/research/bundle-size-benchmark-2026)) | 29.2 kB (node tree only; you must code the entire editor UI from scratch) ([EditorStack 2026](https://www.editorstack.cc/research/bundle-size-benchmark-2026)) | 294.6 kB core (HTML/CSS iframe engine, heavy) ([EditorStack 2026](https://www.editorstack.cc/research/bundle-size-benchmark-2026)) |
| **Next.js App Router + React 19** | **Native RSC split**: `<Puck>` runs in `"use client"`, `<Render>` runs as a React Server Component ([Puck RSC Docs](https://puckeditor.com/docs/editor/data-and-rendering/server-components)) | Client-only; open React 19 `element.ref` crash in dynamic `.map()` loops ([Craft.js #744](https://github.com/prevwong/craft.js/issues/744)) | Client-only (`ssr: false`); iframe isolates Tailwind styles requiring awkward CDN injection ([GJS.Market Next.js](https://gjs.market/blogs/integrating-grapesjs-into-a-nextjs-13-app-with-the-grapesjsr)) |
| **AI-Generated JSON Page Trees** | **Purpose-built:** Declarative `{ content, root, zones }` JSON AST + built-in `PuckApi.history` undo/redo ([Puck API](https://puckeditor.com/docs/editor/api-reference/puck-api)) | DIY JSON serialization; no AI schema conventions | HTML/CSS-centric; AI credits locked behind paid SDK ([GrapesJS Pricing](https://grapesjs.com/pricing)) |

---

## 3. Permissive Tailwind-Native Component Stack (Inspired by MUI X Breadth, Zero OEM Restrictions)

MUI X **Pro ($299/yr/dev)** and **Premium ($599/yr/dev)** lock >100-row Data Grids, List View, Funnels, Heatmaps, and AI Assistant behind commercial licenses that explicitly exclude exposing components inside a CMS or website builder without an OEM reseller agreement ([MUI X Licensing](https://mui.com/x/introduction/licensing/), [MUI Pricing FAQ](https://mui.com/pricing/)). Our Tailwind-native permissive stack delivers the exact same component richness legally and with zero Emotion CSS-in-JS bloat:

| Component Category | Recommended Library | License | Bundle / Tech Fit |
| :--- | :--- | :--- | :--- |
| **Core UI Primitives** *(buttons, badges, chips, avatars, tabs, dialogs, tooltips, accordions, switches, forms)* | **shadcn/ui + Radix UI** *(or Base UI — standardize on one)* | **MIT** ([shadcn/ui LICENSE](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md)) | Copy-and-own source in your repo; native Tailwind v4; zero runtime CSS-in-JS ([themes.dev 2026](https://www.themes.dev/blog/shadcn-ui/)) |
| **Sliders & Carousels** | **Embla Carousel** (`embla-carousel-react`) | **MIT** ([PkgPulse 2026](https://www.pkgpulse.com/guides/embla-carousel-vs-swiper-vs-splide-2026)) | **~5–7 kB min+gzip** (10× lighter than Swiper); SSR-safe; powers shadcn Carousel |
| **Data Grids & Responsive List View** | **TanStack Table** (`@tanstack/react-table`) | **MIT** ([Simple Table Benchmarks](https://www.simple-table.com/benchmarks)) | **~14.6–36.3 kB min+gzip**; unlimited rows, sorting, filtering, grouping, pinning, and custom mobile List View with Tailwind |
| **Standard Charts** *(Line, Bar, Area, Pie, Radar)* | **Recharts v3** + **shadcn/ui Charts** | **MIT** ([Recharts LICENSE](https://github.com/recharts/recharts.org/blob/master/LICENSE)) | **~61 kB min+gzip** ([Bundlephobia](https://bundlephobia.com/package/recharts@3.10.0)); native CSS-variable theming |
| **Advanced Charts** *(Funnels, Heatmaps, Sankey, 100k+ pts)* | **Apache ECharts** (`echarts` tree-shaken + `shadcn-echarts`) | **Apache-2.0** *(permissive, commercial-safe)* ([LogRocket 2026](https://blog.logrocket.com/best-react-chart-libraries-2026/)) | Full Funnel, Heatmap, and Sankey support without OEM fees ([Medium 2026](https://medium.com/@abhimanyoe17/best-shadcn-chart-components-and-collections-compared-honestly-0a9f9448b092)) |
| **KPI & Dashboard Blocks** | **Tremor** *(copy-in Tailwind v4 blocks, not legacy npm)* | **Apache-2.0 / MIT** ([wpDataTables 2026](https://wpdatatables.com/react-chart-libraries/)) | Instant sparklines, bar lists, KPI trackers, and status callouts |
| **Icons** | **Lucide React** (`lucide-react`) | **ISC** *(MIT-equivalent)* ([npm `lucide-react`](https://www.npmjs.com/package/lucide-react)) | Already installed in `doitwithai.tools`; 1,776+ tree-shakable SVGs ([CodeWorlds 2026](https://www.codeworlds.com/en/collections/lucide)) |

---

## 4. Architecture Verdict: Block AST vs. Raw Code Generation (Cloudflare Workers Reality)

| Factor | **Structured JSON Block AST (`@puckeditor/core` + Zod)** *(Recommended)* | Raw React/TSX Code Gen (v0 / Bolt / Lovable) |
| :--- | :--- | :--- |
| **Cloudflare Workers Fit** | **Native & zero-build at runtime.** Renders via Next.js App Router on `@opennextjs/cloudflare` ([OpenNext](https://opennext.js.org/cloudflare/get-started)). Fits inside Workers' 128 MB isolate RAM and 64 MiB uncompressed size limits ([Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)). | **Needs external/heavy sandboxes.** Standard Workers cannot run `npm install`/`vite`/`next build`. Requires WebContainers (1–2 GB browser heap, `COOP`/`COEP` headers) ([Fastio](https://fast.io/resources/bolt-new-file-limit/)), E2B microVMs ([Amux 2026](https://amux.io/guides/ai-agent-sandboxing/)), or beta Dynamic Workers ([Cloudflare Dynamic Workers](https://blog.cloudflare.com/dynamic-workers/)). |
| **Pixel-Perfection & Crash Rate** | **Near-zero crashes.** Every block is pre-compiled, responsive, WCAG-checked, and Anti-AI-Slop audited. AI only chooses registered block types and Zod-validated props. | **21%–41% raw failure rate** on frontier models without a massive RAG + Quick Edit + custom RFT AutoFixer pipeline (`vercel-autofixer-01`) ([Vercel v0 Composite Model](https://vercel.com/blog/v0-composite-model-family)). |
| **AI + Manual Visual Editing** | **100% bidirectional & lossless.** AI edits and user drag-and-drop read/write the exact same JSON tree and share one `PuckApi.history` undo/redo stack ([Puck API](https://puckeditor.com/docs/editor/api-reference/puck-api)). | **Fragile one-way round-tripping.** Manual visual edits break when raw JSX structure diverges ([Builder.io vs Figma Make](https://www.builder.io/compare/builder-vs-figma-make)). |
| **SEO & AI Crawlers** | **Full SSR HTML** via Next.js App Router on Cloudflare Workers ([Postdigitalist Nov 2026](https://postdigitalist.xyz/best-ai-website-builder/)). | Client-side SPA bundles risk serving blank HTML to search/AI crawlers. |
| **Token Cost per Edit** | **Ultra-low.** Small JSON tool calls (tens to hundreds of tokens) + **95% prompt-caching discount** on static component schemas ([Anthropic Prompt Caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)). | High & grows with file count on every prompt ([AI Business Weekly](https://aibusinessweekly.net/p/v0-vs-bolt-vs-lovable)). |

### 3 Critical Cloudflare Workers & Tailwind v4 Gotchas
1. **Pin `@puckeditor/core >= v0.24.2`:** Fixes the March 2026 Cloudflare Workers global-scope `crypto.getRandomValues()` crash (PR #1759, Aug 3, 2026) ([Puck Issue #1602](https://github.com/puckeditor/puck/issues/1602)).
2. **Use `Zod >= 4.5.0` & Lazy Schema Construction:** Zod `< 4.5.0` consumes substantially more memory per schema inside the 128 MB Worker isolate, and top-level schema builds trigger `Error 10021` (1-second startup CPU limit) ([Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)). Always build/cache Zod schemas lazily inside request handlers.
3. **Tailwind v4 Dynamic Class Safelisting:** Restrict every block's styling props to **discrete semantic enums** (`variant: "matte-dark" | "crisp-light" | "warm-paper"`, `columns: 2 | 3 | 4`, `border: "none" | "hairline" | "solid"`, `shadow: "none" | "soft" | "elevated"`) so Tailwind v4 never purges unseen classes ([Puck + Tailwind v4](https://puckeditor.com/blog/how-to-build-a-react-page-builder-puck-and-tailwind-4)).

---

## 5. Complete 44-Block Composable Registry (Including First-Class Multi-Tool & Single-Tool Blocks)

Instead of 200+ bloated widgets, **44 high-craft, responsive, Anti-AI-Slop blocks** across 7 categories cover **95%+ of all Tool Websites, SaaS, Business, Portfolio, and Analytics sites**:

| Category | Composable Blocks to Register (with Customizable Variants) | Underlying Engine |
| :--- | :--- | :--- |
| **1. Layout & Navigation (6)** | `SiteHeader` (logo + 5 links + CTA), `SiteFooter` (multi-column), `ContainerSection`, `TwoColumnSplit`, `GridColumns` (2/3/4 col), `SpacerDivider` | Native Tailwind v4 Grid/Flex |
| **2. Heroes (5)** | `HeroSplitMedia` (left text / right image or SVG), `HeroCenteredEditorial`, `HeroMatteDarkPrompt`, `HeroProductShowcase`, `HeroMinimalTypographic` | Tailwind v4 + `shadcn/ui` |
| **3. Content & Marketing (10)** | `FeatureBentoGrid`, `IconCardGrid`, `PricingTierTable`, `TestimonialCarousel`, `LogoCloud`, `ComparisonTable`, `TimelineSteps`, `FaqAccordion`, `RichTextArticle`, `CtaBanner` | `shadcn/ui` + `Embla Carousel` + `Lucide` |
| **4. Media & Interactive (6)** | `ImageGalleryCarousel`, `BeforeAfterSlider`, `VideoEmbedCard`, `TabsShowcase`, `ModalDialogTrigger`, `InteractiveStatsRow` | `Embla Carousel` + `shadcn/ui` |
| **5. Data, Grids & Charts (6)** | `SortableDataGrid` (with auto mobile List View), `BarLineAreaChart`, `PieDonutChart`, `FunnelChartBlock`, `HeatmapChartBlock`, `KpiMetricStrip` | `TanStack Table` + `Recharts` + lazy `Apache ECharts` + `Tremor` |
| **6. Forms & Conversion (5)** | `ContactLeadForm`, `NewsletterSubscribeBar`, `WaitlistCaptureCard`, `BookingLinkBanner`, `CustomHtmlEmbed` *(sanitized)* | `shadcn/ui` Form Primitives |
| **7. Interactive Tool Website Blocks (6 — Flagship Wedge)** | **`ToolHubHeroBlock`** (5 hero variants: matte search-first, split live mini-tool, centered editorial, bento quick-launch, minimal typographic)<br>**`ToolDirectoryGridBlock`** (5 card/grid variants: clean 4-element, compact Raycast icon-row, Ahrefs category buckets, bento featured, searchable table — customizable columns `2|3|4`, borders, shadows, filter styles)<br>**`SingleToolHeroWorkspaceBlock`** (3 layouts: overlapping card, split input-preview, full-bleed)<br>**`ToolCategorySpotlightBlock`**<br>**`ToolComparisonMatrixBlock`**<br>**`SyncedWriterBlogGridBlock`** (3 variants synced to AI Content Writer 1-click publish) | Connects to **126+ Built-In Catalog** + authentic `/tools/[slug]` landing pages (`InteractiveWebsiteToolRunner`, `AuthenticToolKpiStrip`, `ToolApiKeyStatusBadge` with Platform Default API key + optional BYOK) |

### Clean Page-to-Tool Handoff
- **Homepage (`/`), `/tools`, `/about`, `/blog`, `/contact`, and custom pages:** 100% composed from the **44-block Composable Registry**—users and the AI Agent can build a completely unique Multi-Tool or Single-Tool website with custom heroes, tool card styles, testimonials, carousels, charts, and unlimited pages.
- **Individual Tool Landing Pages (`/tools/[slug]`):** Clicking any tool card opens the **exact authentic transferred `/tools/[slug]` interactive landing page** (preserving KPI strip, URL importer, Live SERP Lab, Platform Default API key + optional BYOK, and customizable H1/SEO/FAQs).

---

## 6. Right-Panel AI Website Agent, Token Economics & Subscription Gating

### Incremental Editing Tools (Zero Full-Site Regens)
Expose 7 deterministic tools keyed by stable block `id` (avoiding RFC 6902 array-index collisions and prototype pollution per [Safeguard.sh](https://safeguard.sh/resources/blog/json-patch) and [AG-UI Protocol](https://rajatpandit.com/agentic-ai/ag-ui-protocol-streaming-agent-state-frontends/)):
`create_site_blueprint`, `add_section`, `update_section_props`, `remove_section`, `reorder_sections`, `add_page`, `update_theme_tokens` — every mutation pushes onto `PuckApi.history` for 1-click Undo ([PuckApi History](https://puckeditor.com/docs/editor/api-reference/puck-api)).

### Real 2026 Token Cost Math (2-Tier Routing + 95% Prompt Caching)
Using **Claude Haiku 5.5** (`$0.10/MTok` input, `$0.01/MTok` cached read, `$0.50/MTok` output) / **GPT-5 Nano** (from `$0.05/MTok`) for 90% of edits, and **Claude Sonnet 5.5** (`$2.00/MTok` input, `$0.10/MTok` cached read, `$10.00/MTok` output) for complex initial site generation ([Anthropic Prompt Caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [OpenAI Pricing 2026](https://agentping.io/llm-api-pricing/openai)):

| Action | Typical Tokens (Cached Prefix + Output) | Fast Tier (`Haiku 5.5` / `Nano`) | Smart Tier (`Sonnet 5.5`) |
| :--- | :--- | :--- | :--- |
| **Initial Full 4-Page Website Generation** | ~6,000 cached schema input + ~2,000 JSON output | **~$0.0011** (~0.1¢ / site) | **~$0.0206** (~2¢ / site) |
| **Single Follow-Up Edit** *(border, shadow, card variant, headline, or add 1 section)* | ~6,000 cached schema input + ~150 JSON output | **~$0.00014** (~7,000 edits / $1) | **~$0.0021** (~475 edits / $1) |
| **Manual Visual Edits** *(drag-and-drop, sliders, text, colors, pages)* | **0 tokens** | **$0.00** | **$0.00** |

**Subscription Packaging** (aligned with `/pricing` & 2026 SaaS norms per [Framer](https://www.framer.com/pricing) & [Lovable](https://docs.lovable.dev/introduction/credits-and-usage)):
- **Free ($0):** 1st initial Prompt-to-Website prototype + **unlimited manual visual editing** ($0 marginal cost).
- **Pro Creator ($12/mo):** Unlocks Right-Panel AI Website Agent (**100 monthly agent credits**; LLM cost ~$0.03–$0.25/user/mo → **>97% gross margin**), plus Data Grids & Standard Charts.
- **Pro Plus ($29/mo):** **400 monthly agent credits**, ECharts Funnels/Heatmaps/Sankey, priority model routing, and multi-site export.

---

## 7. Cloudflare Workers $5/mo Audit & Production Safety Rules

- **Live Dashboard Audit (`Nov 23 – Dec 23`):** `42.36K / 10M` requests (`0.4%`), `5.17M / 30M` CPU-ms (`17.2%`), `$0.00` overage (`+$0.30/M` extra requests, `+$0.02/M` extra CPU-ms, **$0.00 egress** per [Cloudflare Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/)).
- **Key Catch (`122 ms/req` average CPU):** Some existing routes currently run uncached SSR on every hit. Adding **Phase C0** site-wide caching drops public page hits to `< 2–5 ms` CPU so your **$5/mo plan handles 5M–10M+ monthly pageviews**.
- **5 Production Safety Guardrails:**
  1. Set a **$10 billing email alert** in Cloudflare (`No limit set +`).
  2. **100% client-side `<Puck>` Studio (0 ms Worker CPU)** + **edge-cached published sites** (`s-maxage=3600, stale-while-revalidate=86400` via OpenNext R2/KV) + LLM `fetch()` wait excluded from CPU-ms ([Cloudflare Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)).
  3. **Per-block `<BlockErrorBoundary>` + strict `Zod >= 4.5.0` pre-save validation** (bad AI JSON falls back safely—never white-screens a site).
  4. **Zero arbitrary user JS / zero `eval()`** (eliminates XSS and multi-tenant crashes).
  5. **Dynamic import (`ssr: false`)** for `Apache ECharts` and `TanStack Table` only on pages that use them.

---

## 8. Master 7-Phase Implementation Roadmap (Phase C0 → Phase C6)

Execute strictly **one phase at a time** in **Antigravity** (pausing after each phase for `tsc --noEmit`, real browser QA at `1440×900` / `768px` / `390px`, and an exact diff summary):

| Phase | Scope & Deliverables | Est. Effort | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Phase C0** | **Site-Wide Cloudflare Workers CPU & Edge-Caching Audit:** Audit existing public routes (`/`, `/tools`, `/tools/[slug]`, `/ai-website-builder`, `/ai-content-writer`, blog pages) for accidental `cookies()`/`headers()` dynamic opt-ins; configure `revalidate` + `Cache-Control` (`s-maxage=3600, stale-while-revalidate=86400`) via OpenNext KV/R2 cache so public hits drop from ~122 ms to `<5 ms` CPU. | 1–2 days | `tsc --noEmit` exit `0`; `curl -I` / browser network confirms edge cache `HIT` on public routes; zero auth/session leaks. |
| **Phase C1** | **Engine Isolation & Puck Core Setup:** Install `@puckeditor/core >= v0.24.2`, ensure `zod >= 4.5.0`, add `engine: "signature" \| "composable"` to project schema, create `/ai-website-builder/custom/[projectId]` client Studio route + edge-cached RSC `<Render>` public route (leaving all 16 signature/3D templates 100% untouched) + `<BlockErrorBoundary>`. | 3–4 days | `wrangler dev` + `tsc --noEmit` exit `0`; existing 16 templates 100% unaffected; edge cache headers active on `<Render>`. |
| **Phase C2** | **Core 26 Marketing, Layout & Interactive Tool Website Blocks:** Build & register Layout (6), Heroes (5), Content/Marketing (9), AND **Category 7: Interactive Tool Website Blocks (6 — `ToolHubHeroBlock`, `ToolDirectoryGridBlock`, `SingleToolHeroWorkspaceBlock`, `ToolCategorySpotlightBlock`, `ToolComparisonMatrixBlock`, `SyncedWriterBlogGridBlock`)** using `shadcn/ui` + `Embla Carousel` + `Lucide` with discrete Anti-AI-Slop enums. | 1.5 weeks | All 26 blocks drag-and-drop cleanly in Light & Dark modes at `1440px`, `768px`, and `390px`; clicking a tool card routes to the authentic `/tools/[slug]` page. |
| **Phase C3** | **Data Grids, Charts, Funnels, Heatmaps & Forms (18 Blocks):** Build `SortableDataGrid` (`TanStack Table` + auto mobile List View), `Recharts` standard charts, lazy-loaded tree-shaken `Apache ECharts` (Funnels & Heatmaps), `Tremor` KPIs, and `shadcn/ui` forms. | 1 week | Zero bundle bloat on non-chart pages (`next/dynamic` verified); mobile List View & charts render cleanly at `390px`. |
| **Phase C4** | **Prompt-to-Site Initial Generator API:** Build `/api/website-builder/composable/generate` using Vercel AI SDK v6 + lazy Zod v4.5+ schema + 2-tier model routing to generate complete multi-page Puck JSON ASTs (including unique Multi-Tool & Single-Tool websites) from plain English. | 4–5 days | End-to-end prompt -> multi-page site renders with 0 invalid blocks, 0 console errors, and safe fallback on malformed props. |
| **Phase C5** | **Right-Panel AI Website Agent (Incremental Tool-Calling):** Implement the 7 section-scoped tools (`add_section`, `update_section_props`, `remove_section`, `reorder_sections`, `add_page`, `update_theme_tokens`, `create_site_blueprint`) + `PuckApi.history` 1-click Undo + static-prefix prompt caching + zero-LLM deterministic shortcuts. | 1 week | Follow-up edits mutate only the targeted block in <2–3s without touching other sections; 1-click Undo restores prior state cleanly. |
| **Phase C6** | **Subscription Metering, Credit Gating & Load Safety:** Connect Right-Panel AI Agent credits to `/api/billing` + Supabase usage ledger (`Free`: initial draft + unlimited manual editing; `Pro Creator` 100 credits / `Pro Plus` 400 credits) + per-user rate limits + pause-and-confirm safeguard. | 3–4 days | Free users manually edit endlessly at $0 cost; agent prompts upgrade cleanly at 0 credits; `tsc --noEmit` + full E2E QA green. |
