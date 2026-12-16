# Studio Prompt Vault — Master Strategy & 5-Source Curation Playbook

**Status:** Active (Decoupled in commit `3e8a422` on `production-cloudflare`)  
**Owner:** DoItWithAI Studio  
**Applies To:** All AI developers and autonomous curation workflows (`DoIt AI`, Antigravity, Claude, Gemini)

## 1. Strategic Objective & Architectural Decoupling

Previously, `/studio/vault` (`app/api/studio/vault/route.ts`) imported `ALL_SITE_PROMPTS` (`972` public blog prompts from `features/do-it-ai/server-knowledge.ts`) directly into Studio. That leaked **130+ non-executable visual/design prompts** (including all 87 prompts in `infographic-viz-prompts.json`, LinkedIn banner pixel-spec prompts, and video B-roll briefs) into a text-based SEO & Brand Strategy Copilot (`DoIt AI`) that cannot render raw PNG/Midjourney images.

**Locked Architecture (Single Source of Truth):**
- **Public Prompt Blogs (`/prompts/...`):** Continue reading `ALL_SITE_PROMPTS` (`features/prompts/*-prompts.json`) untouched to protect organic SEO traffic.
- **Studio Prompt Vault (`/studio/vault`):** Completely decoupled. Reads exclusively from:
  - `lib/studio/studio-prompts-vault.json` (curated Studio-native prompt dataset)
  - `lib/studio/studio-prompts.ts` (typed loader & 8-pillar taxonomy)
  - `app/api/studio/vault/route.ts` (serves `STUDIO_VAULT_PROMPTS` with Creem tier visibility gating)

## 2. The 8 Studio-Native Pillars & Dual Prompt Modes

Every prompt in `lib/studio/studio-prompts-vault.json` belongs to one of **8 Studio-aligned pillars**:

1. `Keyword Research & Search Intent`
2. `GSC, Traffic & CTR Diagnostics`
3. `On-Page SEO & Content Writing`
4. `Technical SEO & Site Architecture`
5. `Off-Page SEO & Local Authority`
6. `Social Media & Content Repurposing` (platform-specific strategy & copy for LinkedIn, X, Instagram, Pinterest, YouTube)
7. `Email Newsletters & Retention`
8. `Digital Marketing & Brand Strategy`

Every pillar mixes two complementary modes (`mode: "learn" | "execute"`):
- **`learn` (Learn & Diagnose):** Conversational, zero-blank strategic or educational prompts (e.g., *"How do I compare Impressions vs. CTR in Google Search Console?"*, *"What are the biggest digital marketing mistakes hurting website growth?"*, *"How should I choose brand colors and tone of voice for my niche?"*).
- **`execute` (Execute & Optimize):** Tactical, Brand-DNA-aware action prompts that leverage the user's connected website, saved articles, tracked keywords, and open audit issues inside `DoIt AI`.

## 3. The 5 Proprietary Intelligence Sources for Prompt Curation

To ensure Studio Vault prompts are genuinely differentiated (never generic ChatGPT filler), every curation batch draws from **five verified sources**:

1. **Founder Hub Documentation & Engineering/Editorial Learnings (`docs/*.md` + session memories):**
   - Distill real best practices built into our own platform—such as closing-only CTA discipline, 8–10% conclusion budgets, H3 paragraph rhythm, 50-word AEO/GEO direct answers, E-E-A-T proof blocks, Pinterest Utility-Gap strategy, and brand color/theme parity—into **clean, public-facing marketing/SEO prompts** (never exposing internal code names, version tags, or founder-only jargon).
2. **Existing 100+ Live Tools (`ALL_LIVE_TOOLS` / `app/tools/...`):**
   - Mine the built-in rules and scoring thresholds inside our live tools (e.g., Meta Title <= 580px pixel width, Readability Checker, Target Audience Research, Keyword Clustering, Schema Markup Generator, Internal Link Opportunity Finder, Robots.txt & Canonical audits) to create 2–3 razor-sharp prompts per tool family that naturally connect back to the tool.
3. **Published Blog & Guide Playbooks (`ALL_PUBLISHED_ARTICLES`):**
   - Convert high-value educational topics (e.g., *What is AI SEO?*, *Target Audience Research*, *Readability*, *Topical Authority*, *AEO/GEO Citations*) into practical Learn + Execute prompts.
4. **Live Web & Community Research (Quora, Reddit, Pinterest, LinkedIn, X, Google Search Central):**
   - Research real, current practitioner pain points and 2026 platform-specific best practices so every prompt addresses an actual high-demand user question.
5. **Audited Legacy Prompts (`features/prompts/*-prompts.json`):**
   - Rescue and rewrite only the sharpest text-native SEO/marketing prompts into natural, Brand-DNA-aware `DoIt AI` prompts. Strictly exclude all image-generation, HD graphic, Midjourney, Figma/Canva, SVG-layout, and B-roll shot-list prompts.

## 4. `DoIt AI` 4-Layer Natural Response Protocol (`app/api/studio/copilot/route.ts`)

When a user launches any Vault prompt into `DoIt AI`, the Copilot follows a **4-Layer Natural Response Framework**:
1. **Direct Expert Answer First:** Teach or solve the question with concrete frameworks, thresholds, and clear Markdown structure—always genuinely helpful before mentioning any product.
2. **Brand DNA & Workspace Personalization:** Apply the advice naturally to the user's connected website (`siteContext`) and `workspaceSnapshot` (articles, keywords, audit issues) without fabricating missing metrics.
3. **Natural Studio Workflow Guidance:** Surface 1–2 relevant `dashboardActions` cards only where they genuinely continue the workflow (never forced or salesy).
4. **Contextual Guides & Free Tools:** Weave 1–2 inline links from `matchedGuides` and `availableTools` naturally inside prose.
- **Capability Guardrail:** If a user manually requests raw PNG/HD graphic generation, `DoIt AI` delivers a structured creative brief and routes them to `/studio/writer` or `/tools/blog-section-infographic-generator`.

## 5. Prompt Schema & Public SaaS Copywriting Rubric

Every entry in `lib/studio/studio-prompts-vault.json` must satisfy:
```json
{
  "id": "studio-<pillar>-<NNN>",
  "category": "<Exact Pillar Name from STUDIO_PROMPT_PILLARS>",
  "mode": "learn | execute",
  "title": "Clear, outcome-focused title",
  "prompt": "Natural, conversational prompt executable directly inside DoIt AI",
  "hubUrl": "/studio/<matching-route>",
  "toolName": "<Human-readable Studio Workspace or Tool Name>",
  "toolHref": "/studio/<route> or /tools/<slug>"
}
```
- **Zero internal jargon:** Never include `API credits`, `token cost`, `V4`/`V5`, `Standalone`, `Structured Fallback`, `Edge KV`, or raw AI model/provider names.
- **Zero rigid external boilerplate:** Avoid unfilled `[MY INPUT]` / `{{Placeholder}}` walls when a natural Brand-DNA reference works cleaner.
- **Zero duplicates:** Every `id` and `title` must be unique.

## 6. Hourly Autonomous Curation Cadence

- **Batch size:** 15–20 high-craft prompts per hourly run.
- **Balancing rule:** Always prioritize the 1–2 pillars with the lowest prompt count so all 8 pillars grow evenly.
- **Milestone checkpoint:** Target **240+ curated Studio-native prompts** (~30 per pillar across all 8 pillars), reporting updated pillar counts and commit SHA after each batch.
