# AI Content Writer Optimization Series — Research, Architecture & Founder Log

**Platform:** DoItWithAI.tools Studio (`AI Content Writer`)  
**Series Lead:** Sufian Mustafa (Founder & SEO Architect) + Systems Engineering  
**Status:** Living Technical Whitepaper & Engineering Record (Started December 6, 2026)  
**Active Track:** Module 1 Complete (Universal 2027 Internal Linking Engine) → Module 2 Next (External Linking & Grounded Citations)

---

## Abstract

Most commercial AI content writers treat internal linking as an afterthought: they either inject a flat list of scraped URLs into a single prompt—causing massive token waste, tools-only or homepage-heavy bias, repetitive anchor lead-ins (*"using this tool..."*), and grammatically broken meta-title/H1 anchors—or they skip site-wide awareness altogether on sites with hundreds or thousands of pages.

This living technical paper documents the **DoItWithAI AI Content Writer Optimization Series**, beginning with **Module 1: The Universal 2027 Internal Linking Engine**. Grounded in practitioner SEO diagnostics, independent 2027 semantic-linking research, and production systems engineering on Cloudflare Workers + Supabase Postgres 17, our architecture achieves:

1. **Zero-token, sub-30ms site-wide retrieval** across **100 to 10,000+ pages** using a multi-tenant, language-neutral Postgres GIN full-text index (`public.studio_site_pages`).
2. **Universal, industry-agnostic page classification** across 8 canonical web roles (`homepage`, `pillar_hub`, `blog_guide`, `tool_app`, `service_product`, `news_update`, `category_index`, `utility`) with balanced recursive `<sitemapindex>` discovery quotas.
3. **Human-editor-grade natural anchors** via raw homepage marketing-tagline stripping, a 5-signal diversity-aware section reranker, and a strict anti-repetition prompt contract.
4. **Deterministic post-generation verification** that audits and sanitizes hallucinated, broken, self-referential, or utility links while preserving surrounding prose—plus pre-write duplicate-intent preflight and post-publish inbound reverse-link discovery.

---

## 1. Founder Discussion & Real-World SEO Problem Discovery

During live end-to-end testing of Writer Engine V4 on December 6, 2026, founder SEO review surfaced five structural flaws that virtually all competing AI writing platforms overlook:

1. **Broken Grammar from Raw Meta Title / H1 Anchors:**  
   When linking to a site's homepage or landing page, the model copied the raw marketing H1 verbatim into mid-article prose—for example:  
   > *"Practitioners can [Put AI to work on your SEO and content](https://doitwithai.tools) by deploying structured entity extraction workflows..."*  
   **Founder Diagnosis:** Internal anchor text should never blindly copy a raw meta title or H1 slogan. Homepage links belong naturally at the closing CTA (*"visit our platform"* / brand name) rather than injected awkwardly mid-paragraph.

2. **Repetitive, Robotic Lead-In Phrasing:**  
   Multiple sections began internal links with identical boilerplate phrasing (e.g., *"using this tool..."*), creating a mechanical AI footprint detectable by both human readers and search quality evaluators.

3. **Skewed Site Coverage (Tools/Homepage Bias Starving Blogs & Services):**  
   Legacy sitemap discovery stopped early once 25 URLs were collected, causing tool-heavy or directory-heavy sitemaps to crowd out blog guides, pillar hubs, and service pages.

4. **Universal Global Applicability Across Industries & Languages:**  
   Every user's website has a different architecture—SaaS tools, local service businesses, e-commerce catalogs, editorial blogs, pillar hubs, or high-velocity newsrooms—and operates in different languages. Hardcoding rules to one site structure fails globally.

5. **Token Cost & Scale Ceiling (100 vs. 10,000+ Pages):**  
   Reading full HTML pages or dumping thousands of URLs into an LLM prompt explodes API costs and triggers rate-limit/TPM failures. A durable architecture must index large sites once at zero LLM token cost and retrieve only the top relevant candidates per section.

---

## 2. Independent 2027 Research Synthesis

Combining practitioner SEO principles with newsroom-scale information retrieval patterns established five core design invariants:

| Failure Mode in Typical AI Writers | 2027 Best-Practice Standard | DoItWithAI Engineering Solution |
| :--- | :--- | :--- |
| Dumping 50–500 raw URLs into the LLM prompt | Pre-filter to 3–6 high-relevance, diverse candidates per section | Zero-token Postgres GIN FTS + 5-signal diversity reranker |
| Copying page `<title>` / `<h1>` verbatim as anchor text | Context-native 3–6 word natural noun/action phrases | `cleanNaturalTitle()` tagline stripper + Natural Anchor Contract |
| Repeating the same URL or lead-in phrase across sections | Strict URL de-duplication & varied syntactic lead-ins | Cross-section usage penalty + banned boilerplate regex audit |
| Linking to `/login`, `/privacy`, `/tag/*`, or self-URLs | Indexable canonical targets only; homepage reserved for CTA | 8-role `InternalPageType` classifier + utility exclusion filter |
| Unverified LLM-invented URLs shipping to production | Deterministic server-side URL verification + inbound loop | `internal-linking-verify.server.ts` sanitizer + reverse-link RPC |

---

## 3. Module 1: Universal 2027 Internal Linking Engine (Architecture)

Implemented across four production phases on `codex/infographic-studio-redesign` and live on Supabase Postgres 17.

### Phase 1 — Universal Classifier, Balanced Discovery & 5-Signal Reranker
**Primary Module:** `features/writer-workspace/internal-linking-engine.ts` (wired into `research-atomic.server.ts` and `background-writer-do.ts`).

- **Universal 8-Role Page-Type Classifier (`classifyInternalPageType`):**  
  Classifies any URL on any website into:
  - `homepage` — Root domain (`/`)
  - `pillar_hub` — Core topical hubs, guides, playbooks, resources, docs
  - `blog_guide` — Editorial articles, tutorials, case studies, comparisons
  - `tool_app` — Interactive tools, calculators, generators, templates
  - `service_product` — Commercial services, pricing, product pages, solutions
  - `news_update` — Press, changelog, newsroom updates
  - `category_index` — Taxonomy/archive hubs
  - `utility` — Excluded non-editorial routes (`/login`, `/signup`, `/privacy`, `/terms`, `/cart`, `/checkout`, `/wp-admin`, `/search`, `/author`, `/tag`)
- **Balanced Recursive Sitemap Discovery (`discoverBalancedSitemapLinks`):**  
  Recursively parses `<sitemapindex>` child sitemaps and fills balanced candidate quotas (**45% `blog_guide`**, **25% `tool_app`**, **15% `pillar_hub`**, **10% `service_product`**, plus capped `homepage`/`news_update`), ensuring editorial guides and service pages are never starved by directory URLs.
- **Raw Marketing Tagline Sanitizer (`cleanNaturalTitle`):**  
  Detects and strips imperative marketing slogans on homepages (e.g., *"Put AI to work on your SEO and content"*) and long SEO title separators (`|`, `—`, `–`), returning clean brand or topic names.
- **5-Signal Diversity-Aware Section Reranker (`rankUniversalSectionLinks`):**  
  Scores candidates per section using:
  1. **Lexical & entity overlap** against the section heading, brief, and target terms.
  2. **Page-type editorial priority** (favoring deep guides, hubs, and relevant tools/services over generic homepages).
  3. **Cross-section URL diversity penalty** (prevents repeating the same URL across multiple sections).
  4. **Homepage mid-article suppression** (reserves homepage links for closing CTA sections).
  5. **Freshness & orphan-page boost** (prioritizes under-linked pages with low `inbound_count`).
- **2027 Natural Anchor & Anti-Repetition Contract:**  
  Injected into section generation payloads, explicitly banning repetitive *"using this tool..."* / *"check out this..."* lead-ins, banning raw H1/title pastes, and enforcing natural 3–6 word contextual anchors.

### Phase 2 — Newsroom-Scale Postgres Site Inventory (100 to 10,000+ Pages)
**Primary Modules:**
- `supabase/migrations/20261206_studio_site_pages_inventory.sql`
- Live follow-up optimization migration: `studio_site_pages_rls_initplan`
- `lib/studio/site-inventory.server.ts`
- `app/api/studio/site-inventory/route.ts`

- **Schema (`public.studio_site_pages`):**  
  Multi-tenant table scoped by `(user_id, site_id, canonical_url)` storing `site_origin`, `path`, `page_type`, `title`, `clean_title`, `excerpt`, `top_headings`, `locale`, `eligibility_status`, `inbound_count`, `lastmod`, `content_hash`, and `synced_at`.
- **Language-Neutral Weighted GIN Full-Text Search:**  
  Generated stored `tsvector` column (`search_vector`) using Postgres `'simple'` dictionary (safe across English, Urdu, Arabic, Spanish, German, and global scripts):
  - Weight `A`: `clean_title`
  - Weight `B`: URL `path` tokens
  - Weight `C`: `excerpt`
- **Zero-Token Retrieval RPC (`public.search_studio_site_pages`):**  
  `SECURITY INVOKER` + `SET search_path = ''`, granted exclusively to `authenticated`, returning ranked eligible non-utility candidates in **< 30ms** with **zero live publisher HTTP crawls** and **zero LLM token spend** during article generation.
- **RLS InitPlan Performance Hardening:**  
  All four RLS policies (`select`, `insert`, `update`, `delete`) and the FTS RPC use `(select auth.uid()) = user_id` so Postgres evaluates the session identity once per query rather than per row across 10,000-row inventories. Verified with **0 security warnings** and **0 performance warnings** via Supabase linter.
- **Batch Sitemap-Index Sync (`syncSiteInventoryToSupabase`):**  
  Reads up to 12 child sitemaps in rate-limited waves of 4 (up to 10,000 pages), classifies URLs deterministically with zero LLM tokens, and batch-upserts in 250-row chunks.

### Phase 3 & 4 — Server-Side Verification, Duplicate-Intent Preflight & Inbound Reverse-Links
**Primary Modules:**
- `features/writer-workspace/internal-linking-verify.server.ts`
- `app/api/studio/internal-links/route.ts` (`action: "preflight" | "verify" | "inbound"`)

- **Pre-Write Duplicate-Intent Preflight (`action: "preflight"`):**  
  Checks the target topic/keyword against the synced site inventory before writing to warn about cannibalization or existing pillar overlap.
- **Server-Side Link Audit & Prose-Preserving Sanitizer (`action: "verify"`):**  
  Audits every generated `<a href>` / Markdown link against the verified site inventory, flagging and cleanly sanitizing:
  - Hallucinated or off-inventory internal URLs
  - Self-links (pointing to the article's own target slug)
  - Duplicate target URLs across sections
  - Utility URLs (`/login`, `/privacy`, etc.)
  - Raw homepage tagline anchors & repetitive lead-in clichés  
  When stripping an invalid link, the sanitizer unwraps the anchor tag while preserving the natural sentence text so prose never breaks.
- **Post-Publish Inbound Reverse-Link Discovery (`action: "inbound"`):**  
  Queries existing site pages topically relevant to the newly written article so the user gets an immediate checklist of older posts that should link *back* to the new article—closing the two-way topical authority loop.

---

## 4. Verification, Tests & Production Commits

### Automated Test Coverage
- `tests/ai-tools/internal-linking-v1.test.ts` — Verifies 8-role universal classification, balanced sitemap quota enforcement, tagline stripping, and 5-signal section reranking.
- `tests/ai-tools/internal-linking-verify.test.ts` — Verifies duplicate-intent preflight, prose-preserving link sanitization, anti-repetition checks, and inbound reverse-link discovery.
- `tests/ai-tools/writer-v4-atomic-resilience.test.ts` — Verifies Durable Object micro-step isolation, KV circuit breaking, and evergreen model routing.

### Live Infrastructure & Commit Ledger (`codex/infographic-studio-redesign`)
- `ca0d183` — Phase 1 universal page-type classifier, balanced sitemap discovery, 5-signal reranker & anti-repetition contract.
- `a9a338d` — Wired balanced discovery & section link reranker into Writer V4 (`research-atomic.server.ts` & `background-writer-do.ts`).
- `1dcf1af` — Phase 2 Postgres `studio_site_pages` migration, GIN FTS RPC, recursive sitemap-index sync & `/api/studio/site-inventory`.
- `e76073c` — Phase 3 & 4 server-side verifier, preflight cannibalization check, inbound reverse-link API & benchmark tests.
- **Live Supabase Migrations Applied:** `studio_site_pages_inventory` + `studio_site_pages_rls_initplan` (verified 0 security/performance linter issues).
- `0c5a6e6`, `3592881`, `50f5f77`, `4bba6f1` — Platform-wide evergreen Gemini alias cleanup (`gemini-flash-lite-latest` → `gemini-flash-latest`).

---

## 5. Living Roadmap — AI Content Writer Optimization Series

This document is the permanent home for our ongoing AI Content Writer optimization modules:

| Module | Focus Area | Status |
| :--- | :--- | :--- |
| **Module 1** | **Universal 2027 Internal Linking Engine** (8-role taxonomy, 10k-page Postgres GIN FTS, natural anchors, server verifier, reverse links) | **Completed & Live** |
| **Module 2** | **Authoritative External Linking & Grounded Citation Engine** (primary-source prioritization, competitor-avoidance rules, live URL verification, zero-hallucination attribution) | **Next Up** |
| **Module 3** | **Semantic Depth, Entity Coverage & Anti-Fluff Editorial Engine** (information-gain scoring, practitioner specificity, structural variety) | **Queued** |
| **Module 4** | **Visual/Media Grounding & SERP/GEO Snippet Optimization** (answer-first formatting, schema parity, custom visual grounding) | **Queued** |
