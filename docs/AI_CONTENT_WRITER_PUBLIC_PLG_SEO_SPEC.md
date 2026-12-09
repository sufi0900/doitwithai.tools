# Public `/ai-content-writer` SEO/PLG Landing Page & `/studio/writer` Dual-Path Contract

**Branch:** `codex/infographic-studio-redesign`  
**Owner Decisions Locked (2026-11-29):**
1. **Route Separation (Google SEO Safe):**
   - `/ai-content-writer`: Public, lightweight, SSR/SSG (`200 OK`, `index, follow`, self-referencing `rel="canonical"`). **Always stays on `/ai-content-writer`** for both logged-out and logged-in visitors (no auto-redirects, zero cloaking). Signed-in users see an **`Open Studio →`** button cleanly in the hero/top bar.
   - `/studio/writer`: Single source of truth for the live redesigned editor (`noindex, nofollow` via meta/`X-Robots-Tag`, never blocked in `robots.txt`). Retire the old legacy duplicate studio UI from `app/ai-content-writer/page.tsx`.
2. **Dual-Path PLG Onboarding:**
   - **Path A — Standalone Quick Article (Anonymous Free Preview):** Hero keyword/topic input on `/ai-content-writer` routes to `/studio/writer?mode=standalone&topic=...` with **"No website (Neutral Brand Voice)"** pre-selected—bypassing mandatory website onboarding. Logged-out users receive a **free SERP Brief + Outline preview** immediately, then see a clean 1-click Google Sign-In modal when clicking **Generate Full Article**, **Export (`PDF/DOCX/HTML/MD`)**, or **Save to Cloud**.
   - **Path B — Connected Website Studio:** Secondary hero CTA (**`Connect Your Website (Full Studio) →`**) routes to `/studio/onboarding`. Standalone writers inside `/studio/writer` see non-blocking contextual nudges in `SEO & Links` (sitemap internal links), `Article AI` (Brand Voice DNA), and `Publishing Kit` (Social/Email repurposing).

## Public `/ai-content-writer` Page Structure (Matte Charcoal `#14171D` + Crisp White `#FFFFFF`)

1. **Above the Fold (Hero + Overlapping Visual Showcase):**
   - Zero workspace/dev pills (`Open Testing Mode`, `IndexedDB`, `Optional Sign In` removed).
   - Solid white `<h1>` (`tracking-[-0.02em]`): `AI Content Writer Built to Rank on Google & AI Search`
   - 2-line subtitle: *"Generate SERP-grounded, E-E-A-T ready long-form articles with live Content Score, NLP term tracking, and inline infographics—standalone or connected to your website."*
   - Dual-Path Action Bar: Inline keyword/topic input + **`Start Writing Free →`** primary CTA (`#4F6BFF`) + quiet secondary link `Connect your website for sitemap internal links & full SEO Studio →` (plus `Open Studio →` when signed in).
   - Overlapping fold preview: Lightweight, interactive 4-tab visual showcase of the redesigned `/studio/writer` (`Live SEO Editor & Score`, `Article AI Co-Pilot`, `Inline Infographics`, `Publishing Kit & Repurpose`) — fast LCP (`<= 2.5s`), no heavy Tiptap/IndexedDB mount on the public URL.
2. **Below the Fold (SEO + AEO):**
   - 50-word Direct Answer / Value Summary.
   - **Two Ways to Write** 2-column comparison (`Quick Standalone Mode` vs. `Connected Website Studio`).
   - **4-Step Editorial Workflow** (`SERP Research → Structured Brief → Live SEO Score & Article AI → Publishing Kit`).
   - **Comparison Table:** `Generic AI Chatbots (ChatGPT / Claude)` vs. `DoItWithAI Content Writer`.
   - **6–8 Direct-Answer FAQs (40–80 words each)** + `SoftwareApplication`, `FAQPage`, and `BreadcrumbList` JSON-LD.
   - Clean closing dual-path CTA band.

## Implementation Phases

1. **Phase 1 — Standalone Mode & Progressive Sign-In Gate in `/studio/writer`:** Support `?mode=standalone&topic=...` without forcing website onboarding, allow free anonymous SERP Brief + Outline preview, gate full article generation/export behind 1-click Google Sign-In, and add contextual "Connect Website" nudges.
2. **Phase 2 — Public `/ai-content-writer` SEO/PLG Landing Page:** Replace the legacy studio mount in `app/ai-content-writer/page.tsx` with the lightweight SSR/SSG matte-charcoal/crisp-white landing page, 4-tab visual showcase, comparison table, and JSON-LD schema.
3. **Phase 3 — Technical SEO & Dual-Path QA:** Verify `200 OK` + `index, follow` on `/ai-content-writer`, `noindex` on `/studio/writer`, `pnpm exec tsc --noEmit` (exit 0), and live Light/Dark + Desktop/Mobile QA across both Incognito (Path A) and Signed-in (Path B) flows.
