# AI Content Writer Optimization Series — Research, Architecture & Founder Log

**Platform:** DoItWithAI.tools Studio (`AI Content Writer`)  
**Series Lead:** Sufian Mustafa (Founder & SEO Architect) + Systems Engineering  
**Status:** Living Technical Whitepaper & Engineering Record (Started December 6, 2026)  
**Active Track:** Module 1 Complete (Universal 2027 Internal Linking) · Module 2 Backend Complete (External Linking, 3-Domain Isolation & QA/Freshness Agent) → Module 3 Next (Semantic Depth & Anti-Fluff)

---

## Abstract

Most commercial AI content writers treat internal and external linking as an afterthought: they either inject flat lists of scraped URLs into a bloated drafting prompt—causing token waste, tools-only or homepage-heavy bias, repetitive anchor lead-ins (*"using this tool..."*), grammatically broken H1 tagline anchors, competitor leaks, and unverified external URLs—or they overload a single LLM call until the prose turns robotic and disconnected.

This living technical paper documents the **DoItWithAI AI Content Writer Optimization Series**, built on Cloudflare Workers + Durable Objects + `STUDIO_CACHE_KV` + Supabase Postgres 17:

1. **Module 1 (Universal 2027 Internal Linking Engine):** Zero-token, sub-30ms site-wide retrieval across **100 to 10,000+ pages** via Postgres GIN FTS (`public.studio_site_pages`), universal 8-role page classification, balanced recursive `<sitemapindex>` quotas, 5-signal diversity reranking, raw homepage tagline stripping, and server-side prose-preserving verification + reverse-link discovery.
2. **Module 2 (Universal 2027 External Linking, 3-Domain Isolation & Multi-Agent QA):** Claim-first external linking unified with single-pass web research, strict 3-domain isolation (`own_site` vs. `declared_competitor` vs. `external_authority`), Relevance/Freshness/Unique-Value competitor gates, SSRF-safe budgeted destination verification (3.5s/64 KB/24h KV cache), Google `rel="sponsored" | "ugc" | "nofollow"` enforcement, and a dedicated **QA & Freshness Agent** so the Prose Drafting Agent stays 90% focused on engaging human flow.

---

## 1. Founder Discussion & Real-World SEO Problem Discovery

### Module 1 Discussion (Internal Linking — Dec 6, 2026)
1. **Broken Grammar from Raw Meta Title / H1 Anchors:** Copying raw marketing H1 slogans (e.g., *"Put AI to work on your SEO and content"*) mid-sentence breaks grammar and intent; homepage links belong naturally in closing CTAs.
2. **Repetitive Lead-In Phrasing:** Identical boilerplate (*"using this tool..."*) across sections exposes mechanical AI writing.
3. **Skewed Site Coverage & Token Ceiling:** Stopping early at 25 URLs starves blog/service/pillar pages behind `/tools/*`, while reading full pages on 1,000–10,000+ page sites explodes API costs.

### Module 2 Discussion (External Linking, Onboarding Competitors & Narrative Flow — Dec 6, 2026)
1. **Unified Research + External Linking + Credit/Abuse Discipline:** Because the writer already runs web research before drafting, external linking must share that exact single-pass search (zero extra search credits or LLM calls), with hard per-article HTTP/timeout/size caps and SSRF protection so multi-user load never abuses or breaks Cloudflare Workers.
2. **Strict 3-Domain Isolation (Zero Confusion):** Users should be able to declare competitor domains during **Onboarding** (and analyze new competitor URLs on-demand in the right panel / Article AI). The AI must never confuse the user's own site, declared competitors, and independent primary authorities—and must automatically ignore irrelevant, redundant, or outdated competitor URLs.
3. **Protecting Engaging Prose via Multi-Agent Separation of Concerns:** Stuffing competitor HTML, internal links, external links, and QA rules into one drafting prompt degrades writing flow and causes disconnected phrasing. Splitting the pipeline into **Research & Intelligence Agent → Prose Drafting Agent → QA & Freshness Agent → Article AI Competitor Copilot** keeps the writer focused on smooth, engaging human prose while guaranteeing up-to-date, verified citations.

---

## 2. Independent 2027 Research Synthesis

| Failure Mode in Typical AI Writers | 2027 SEO & GEO Best Practice | DoItWithAI Engineering Solution |
| :--- | :--- | :--- |
| Dumping 50–500 raw internal URLs into prompts | Pre-filter to 3–6 diverse candidates per section | Zero-token Postgres GIN FTS + 5-signal diversity reranker |
| Copying `<title>`/`<h1>` verbatim as anchor text | Context-native 3–6 word natural descriptive anchors | `cleanNaturalTitle()` + Natural Anchor & Anti-Repetition Contract |
| Linking competing blogs or decorative authority domains | Claim-first primary sources; separate discovery from policy | Dual-Bucket single-pass partitioner + 4-mode `WorkspaceExternalLinkPolicy` |
| Missing `rel="sponsored"` on paid/affiliate links | Qualify paid/affiliate as `sponsored`, UGC as `ugc`, editorial as normal | `resolveExternalRelQualifier()` + server-side HTML `rel` enforcer |
| Stale stats, retired tools, or unverified YMYL rules | Verify live redirects/dates; gate consequential claims to official authorities | SSRF-safe 24h KV verifier + **QA & Freshness Agent** |

---

## 3. Module 1: Universal 2027 Internal Linking Engine (Completed & Live)

- **Phase 1 (`features/writer-workspace/internal-linking-engine.ts`):** Universal 8-role page classifier (`homepage`, `pillar_hub`, `blog_guide`, `tool_app`, `service_product`, `news_update`, `category_index`, `utility`), balanced recursive `<sitemapindex>` discovery (45% blogs / 25% tools / 15% hubs / 10% services), `cleanNaturalTitle()`, 5-signal diversity reranker, and anti-repetition contract.
- **Phase 2 (`supabase/migrations/20261206_studio_site_pages_inventory.sql`, `lib/studio/site-inventory.server.ts`, `app/api/studio/site-inventory/route.ts`):** Multi-tenant `public.studio_site_pages` table with language-neutral `'simple'` weighted GIN `tsvector` FTS (`< 30ms`, `0` LLM tokens across 10,000+ pages), `(select auth.uid())` RLS InitPlan optimization (verified 0 security & 0 performance warnings), and rate-limited 250-row batch upserts.
- **Phase 3 & 4 (`features/writer-workspace/internal-linking-verify.server.ts`, `app/api/studio/internal-links/route.ts`):** Pre-write duplicate-intent preflight, server-side prose-preserving link sanitizer, post-publish inbound reverse-link discovery, and automated test suites (`internal-linking-v1.test.ts`, `internal-linking-verify.test.ts`).

---

## 4. Module 2: Universal 2027 External Linking, Competitor Intelligence & QA Agent

### Phase 1 — Universal 6-Role Classifier, 3-Domain Isolation & Low-Noise Drafting Contract
**Files:** `features/writer-workspace/external-linking-engine.ts`, `features/writer-workspace/generation.server.ts`, `tests/ai-tools/external-linking-v1.test.ts`

- **3-Domain Isolation:** Strictly partitions `own_site` (Module 1 internal links only), `declared_competitor` (read-only Competitor Intel Bucket A; blocked from external linking in guides), and `external_authority` (publishable Evidence Bucket B).
- **6 Universal Source Roles:** `official_authority` (`.gov`, `.edu`, Google Search Central, Schema.org, W3C, Home Affairs, CRICOS, etc.), `primary_study_dataset`, `first_party_vendor`, `independent_review`, `original_reporting`, and `secondary_blog`.
- **4 Workspace Policies:** `guide_tutorial`, `comparison_review` (official product pages allowed on merit + `rel="sponsored"` when compensated), `news_commentary` (fixed legacy `!isNewsUpdate` bug so news articles cite originating publishers), and `consequential_ymyl` (holds non-official agency blogs for editorial review).
- **Low-Noise Drafting Prompt:** Passes at most 2 non-repeating approved evidence cards per section so the Drafting Agent stays focused on narrative flow and readability.

### Phase 2 — Budgeted SSRF-Safe Destination Verifier, 24h KV Cache & Competitor Gates
**File:** `features/writer-workspace/external-evidence.server.ts`

- **Hard Worker & Anti-Abuse Budgets:** Max **4** live uncached HTTP checks/article, **3.5s** hard timeout/URL, **64 KB** max body cap, SSRF private-IP blocking via `publicUrl()`, and **24h `STUDIO_CACHE_KV`** + L1 isolate public URL health cache (zero PII).
- **Redirect-Trap & Deprecation Detection:** Resolves final redirect destinations, rejects redirects landing on declared competitors, and detects explicit deprecation/superseded notices.
- **Competitor Relevance, Freshness & Unique-Value Gates (`evaluateDeclaredCompetitors`):** Automatically filters out irrelevant (`< 15%` overlap), stale (`> 3 years` or deprecated), or redundant competitor pages, surfacing only genuinely net-new subtopics.

### Phase 3 — Server-Side Link Verifier, `rel` Enforcer, QA/Freshness Agent & API
**Files:** `features/writer-workspace/external-linking-verify.server.ts`, `app/api/studio/external-links/route.ts`, `tests/ai-tools/external-linking-verify.test.ts`

- **Prose-Preserving External Sanitizer (`auditAndSanitizeExternalLinks`):** Unwraps hallucinated, broken, or policy-blocked competitor links while preserving surrounding sentence grammar, and enforces `rel="noopener noreferrer sponsored"` / `ugc` / `nofollow` on HTML anchors.
- **Agent 3 — QA & Freshness Agent (`runEditorialQaAndFreshnessAudit`):** Zero-token post-draft check flagging retired tech/models, stale "current year" claims, and unsupported consequential/YMYL claims (`review_required`).
- **Selection & Whole-Article Competitor Placement (`mapCompetitorGapsToArticlePlacements`):** Maps net-new competitor subtopics either to a user's selected section or to the exact best-fitting H2 section across the full article.
- **Authenticated Rate-Limited API (`/api/studio/external-links`):** Exposes `verify_destinations`, `audit_draft`, and `evaluate_competitors` behind `getAuthenticatedStudioSupabase`, `checkStudioRateLimit`, and `Cache-Control: private, no-store`.

---

## 5. Verification & Production Commit Ledger (`codex/infographic-studio-redesign`)

- **Module 1 (Internal Linking):** `ca0d183`, `a9a338d`, `1dcf1af`, `e76073c` + live Supabase migrations `studio_site_pages_inventory` & `studio_site_pages_rls_initplan`.
- **Evergreen Model Cleanup:** `0c5a6e6`, `3592881`, `50f5f77`, `4bba6f1` (removed retired `gemini-2.5-*` / `gemini-2.0-*` fallbacks across 7 core gateways & routes).
- **Module 2 (External Linking & QA Agent):** `57ff54c`, `cb678b4`, `14b17cd`, `ed6b6f2`.

---

## 6. Living Roadmap — AI Content Writer Optimization Series

| Module | Focus Area | Status |
| :--- | :--- | :--- |
| **Module 1** | **Universal 2027 Internal Linking Engine** (8-role taxonomy, 10k-page Postgres GIN FTS, natural anchors, server verifier, reverse links) | **Completed & Live** |
| **Module 2** | **Universal 2027 External Linking, Competitor Intelligence & QA/Freshness Agent** (3-domain isolation, 6-role classifier, 24h KV verifier, `rel` qualification, QA agent, right-panel competitor copilot) | **Backend Complete · UI Wiring Ready** |
| **Module 3** | **Semantic Depth, Entity Coverage & Anti-Fluff Editorial Engine** (information-gain scoring, practitioner specificity, structural variety) | **Queued** |
| **Module 4** | **Visual/Media Grounding & SERP/GEO Snippet Optimization** (answer-first formatting, schema parity, custom visual grounding) | **Queued** |
