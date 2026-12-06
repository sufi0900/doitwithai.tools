# Universal 2027 External Linking, Unified Web Research, Competitor Intelligence & Multi-Agent QA Architecture

**Series:** DoItWithAI AI Content Writer Optimization Series — **Module 2**  
**Authors:** Sufian Mustafa (Founder & SEO Architect) + Systems Engineering  
**Date:** December 6, 2026  
**Parent Series Document:** `docs/AI_CONTENT_WRITER_OPTIMIZATION_SERIES.md`  
**Target Environment:** Next.js 14 · TypeScript · Cloudflare Workers + Durable Objects + `STUDIO_CACHE_KV` · Supabase Postgres 17

---

## Abstract

Commercial AI content writers routinely fail at three interconnected editorial tasks: **web research**, **competitor analysis**, and **external linking**. When treated as separate ad-hoc prompts—or crammed together into a single monolithic drafting call—systems suffer from four systemic failures:

1. **Competitor Leakage & Policy Blindness:** Competing blogs discovered during SERP research are accidentally linked inside tutorials, giving backlinks to direct rivals while failing to cite official documentation or primary studies.
2. **Broken Citations, Stale Sources & Missing Link Qualification:** LLMs invent or mutate URLs, link to 404s or deprecated pages, omit `rel="sponsored"` on affiliate/commercial links, and cite random agency blogs for high-stakes regulatory/YMYL rules.
3. **Prompt Overload Destroying Narrative Flow:** Stuffing raw competitor HTML, dozens of search snippets, internal links, external links, and SEO checklists into one drafting call causes disconnected sections, grammatical friction, and robotic prose.
4. **Unbounded Cost & Multi-User Abuse Risk:** Running separate web searches and uncached HTTP fetches for research, competitors, and external links multiplies search API credits, exhausts Cloudflare Worker subrequest budgets, and opens SSRF attack surfaces.

This technical paper specifies the **DoItWithAI Module 2 Architecture**, which unifies **Web Research**, **Onboarding & On-Demand Competitor Intelligence**, **Claim-First External Linking**, and a **Quality Assurance (QA) & Freshness Agent** into one bounded, zero-confusion, multi-agent pipeline.

---

## 1. Founder Discussion & Real-World Problem Analysis

During our December 6, 2026 engineering and SEO design sessions (building directly on Module 1's Universal Internal Linking Engine), we identified seven non-negotiable requirements:

1. **Single-Pass Connection Between Web Research and External Linking:**  
   Every article already requires web research. Rather than paying for a second search pass for external links, both systems must operate off **one shared discovery pass**, deterministically routing URLs into separate intelligence vs. citation buckets at **zero extra LLM token cost**.
2. **Strict 3-Domain Isolation (Zero AI Confusion):**  
   Users need the ability to declare known competitor domains during **Studio Onboarding** (and manage them in workspace settings). The writer must never confuse:
   - The user's **own website** (Internal Linking only — Module 1),
   - **Declared competitors** (Competitor Intelligence only; blocked from external linking in guides), and
   - **Independent external authorities** (Publishable External Citations).
3. **Handling Irrelevant, Redundant, or Outdated Competitor URLs:**  
   Real users will occasionally enter a non-competitor domain, an off-topic page, a competitor with zero new ideas, or an outdated 2019 article. The system must automatically filter these out before the drafting model ever sees them.
4. **Protecting Engaging, Natural Human Prose (Anti-Overload Engineering):**  
   Previously, overloading a single LLM prompt with too many simultaneous constraints produced non-engaging, grammatically awkward, and disconnected sections. Our architecture solves this through **4 Specialized Micro-Agents (Separation of Concerns)** so the Prose Drafting Agent receives only a clean, distilled section brief.
5. **Dedicated Editorial Quality Assurance (QA) & Freshness Agent:**  
   An automated post-draft QA layer must verify that published content contains no outdated "current year" claims, retired tools/models, broken/competitor links, or unsupported regulatory/YMYL assertions.
6. **Right-Panel Competitor Analysis & Article AI Competitor Copilot:**  
   Inside the Studio Editor, users must be able to paste *any* new competitor URL—even one never seen during onboarding or initial writing—and analyze it in two modes:
   - **Selection Mode:** Surgical, natural-flow gap updates strictly for a highlighted section.
   - **Whole-Article Mode:** Ranked net-new insights mapped to the **exact best H2 section** (or suggested new H2) across the full article.
7. **Strict Credit, HTTP, Token & Anti-Abuse Engineering:**  
   Every search call, HTTP verification, and API route must enforce hard per-article budgets, 24h KV caching, 64 KB body caps, SSRF private-IP blocking, and per-user rate limits so the platform stays fast and abuse-resistant under multi-user load.

---

## 2. Independent 2027 Research Synthesis (Google Search Central + GEO)

Our architecture synthesizes Google's official outbound linking documentation, review/helpful-content guidance, and 2026–2027 Generative Engine Optimization (GEO) citation research:

| Principle | Google & 2027 GEO Standard | Implementation in DoItWithAI |
| :--- | :--- | :--- |
| **Claim-First Citations** | External links do not grant an automatic ranking bonus for citing famous domains; link only where a reader needs to verify a claim, rule, study, or take action. | `buildExternalCitationDirective()` restricts citations to specific factual claims (max 1 per section; zero decorative links). |
| **Ownership vs. Commercial Independence** | A site can be both a competitor and the first-party source for its own product; evaluate source ownership and payment status independently. | Separate fields: `isolationRole`, `sourceRole`, `competitorStatus`, and `commercialRelation`. |
| **Google `rel` Qualification** | Ordinary unpaid editorial links need **no** `rel` qualifier; use `rel="sponsored"` for paid/affiliate links, `rel="ugc"` for user-generated links, and `rel="nofollow"` only when unendorsed. | `resolveExternalRelQualifier()` + `buildHtmlRelAttribute()` + server-side HTML enforcer. |
| **Real Verified Destinations** | Link to the exact verified page, check redirect final destinations, and reject broken or deprecated pages. | `verifyExternalDestination()` resolves redirects, enforces HTTP `200 OK`, and detects deprecation notices. |
| **Consequential / YMYL Integrity** | Official rules (visas, tax, legal, medical, financial) require the responsible authority; if only an agency blog exists, narrow the claim or flag for review. | `consequential_ymyl` policy holds non-official sources (`hold_for_review`) and QA Agent raises `review_required`. |

---

## 3. Core Architecture: Unified Single-Pass Research & 3-Domain Isolation

### 3.1 The 3-Domain Isolation Contract
Implemented in `features/writer-workspace/external-linking-engine.ts`:

1. **`own_site`** — Matches the active connected workspace domain. Automatically suppressed from external linking (`suppressed_own_site`) and handled exclusively by Module 1's Internal Linking Engine.
2. **`declared_competitor`** — Matches domains added by the user during Studio Onboarding or workspace settings. Routed strictly to **Bucket A (Read-Only Competitor Intelligence)** and blocked from external linking in guides/tutorials (`suppressed_competitor`), while permitted only as an official product page on editorial merit inside `comparison_review` articles.
3. **`external_authority`** — All other public domains discovered during Pass 1 web research, classified into 6 universal source roles.

### 3.2 Universal 6-Role Source Taxonomy
Works globally across any industry, country, or language:

| `ExternalSourceRole` | Detection Signals | Typical Use |
| :--- | :--- | :--- |
| `official_authority` | `.gov`, `.gov.*`, `.edu`, `.ac.*`, `.int`, Google Search Central, Schema.org, W3C, MDN, Home Affairs, CRICOS, FTC, NIST, WHO | Canonical rules, regulations, technical specifications, YMYL authority |
| `primary_study_dataset` | `arxiv.org`, `doi.org`, `nature.com`, `pubmed`, `pewresearch.org`, `ourworldindata.org`, `/research/`, `/study/`, `/dataset/` | Empirical statistics, benchmarks, peer-reviewed findings |
| `original_reporting` | Primary journalism outlets (`reuters.com`, `apnews.com`, `bloomberg.com`, `techcrunch.com`, etc.), `/press-release/`, `/newsroom/` | News attribution, official announcements, industry reporting |
| `first_party_vendor` | `docs.*`, `help.*`, `support.*`, `/pricing`, `/features`, `/docs`, root product pages | Official product specs/pricing in comparisons or workflow steps |
| `independent_review` | Hands-on testing labs, explicit methodology benchmarks | Comparative product performance evidence |
| `secondary_blog` | General commentary, agency blogs, affiliate listicles | Read-only SERP gap intel (suppressed from external links in guides & YMYL) |

### 3.3 The 4 Workspace External Link Policies
Inferred automatically via `inferWorkspaceExternalPolicy()` from article archetype + topic (or set explicitly by the workspace):

1. **`guide_tutorial`:** Suppresses declared competitors and secondary blogs by default; approves official authorities, primary studies, and necessary non-competing first-party docs.
2. **`comparison_review`:** Permits official product pages (`first_party_vendor`) of included competitors on editorial merit while enforcing `rel="sponsored"` on any affiliate/compensated relationship.
3. **`news_commentary`:** Approves originating publishers (`original_reporting`) and official statements—fixing the legacy `!isNewsUpdate` bug in `generation.server.ts` that previously stripped external links from news updates.
4. **`consequential_ymyl`:** Triggered automatically for visa, immigration, tax, legal, compliance, medical, and financial eligibility topics; approves **only** `official_authority` or `primary_study_dataset` and holds secondary/agency blogs for editorial review (`hold_for_review`).

### 3.4 Single-Pass Dual-Bucket Partitioning (`partitionResearchSources`)
During the single `web_research` pass, every discovered URL is evaluated once at **0 LLM token cost**:

- **Bucket A (`competitorIntelBucket`):** Competing blogs and declared competitors used strictly for SERP gap analysis, outline depth, and differentiation angles—never passed as outbound link targets in guides.
- **Bucket B (`approvedExternalBucket`):** Policy-approved external evidence sorted by authority role + lexical relevance, verified within the HTTP budget, and mapped into compact per-section evidence cards (`selectSectionExternalEvidence`, max 2 per section, zero cross-section URL repeats).
- **Audit Trail (`suppressedOrHeld`):** Records exact machine-readable reasons (`suppressed_own_site`, `suppressed_competitor`, `ignored_irrelevant`, `ignored_stale`, `hold_for_review`) for transparency in Studio's review panel.

---

## 4. Handling Bad, Irrelevant, Redundant, or Outdated Competitor URLs

Implemented in `evaluateDeclaredCompetitors()` (`features/writer-workspace/external-evidence.server.ts`), every declared onboarding competitor or on-demand pasted URL passes through **three deterministic gates** before influencing an outline or article:

1. **Freshness Gate (`ignored_stale`):** Rejects pages carrying explicit deprecation/out-of-date notices or content years older than `currentYear - 4` so outdated advice never contaminates a 2026–2027 article.
2. **Relevance Gate (`ignored_irrelevant`):** Computes lexical/entity overlap against the article's target keyword and topic. Unrelated websites (e.g., wrong industry with `< 15%` overlap) are discarded immediately.
3. **Unique-Value Gate (`ignored_redundant`):** Extracts H2/H3 structure from the bounded 64 KB HTML slice and compares each heading against the article's existing outline. Only headings with `< 55%` overlap (genuinely net-new subtopics) survive; competitors adding zero unique insights are ignored.

---

## 5. Multi-Agent Separation of Concerns (Protecting Natural, Engaging Prose)

To eliminate the prompt overload that causes robotic, grammatically awkward, or disconnected AI drafts, the Content Writer pipeline is cleanly separated into **4 specialized agents**:

| Agent | Execution Stage | Responsibility & Context Scope |
| :--- | :--- | :--- |
| **Agent 1: Research & Intelligence Agent** | Pre-Drafting (`research-atomic.server.ts`, `external-evidence.server.ts`) | Runs 1 bounded web search + Dual-Bucket partition + Competitor Relevance/Freshness/Unique-Value gates + 24h KV URL verification. Outputs a compact structured brief. |
| **Agent 2: Prose Drafting Agent** | Section Writing (`generation.server.ts`) | Focused 90% on human-quality storytelling, varied sentence rhythm, and smooth transitions from `previousEnding`. Receives **zero raw competitor HTML** and at most 2 concise approved external evidence cards. |
| **Agent 3: QA & Freshness Agent** | Post-Drafting (`external-linking-verify.server.ts`) | Deterministic zero-token audit checking: (1) retired tools/models (`gemini-2.5-flash`, `Universal Analytics`, `GPT-3.5`), (2) stale "current year" claims, (3) unsupported consequential/YMYL claims (`review_required`), (4) prose-preserving sanitization of unverified/competitor links, and (5) automatic `rel="sponsored" | "ugc" | "nofollow"` enforcement. |
| **Agent 4: Article AI Competitor Copilot** | Editor Right Panel & Inline Chat (`article-assistant.ts`, `/api/studio/external-links`) | On-demand competitor URL analysis supporting **Selection Mode** (surgical updates for a highlighted section) and **Whole-Article Mode** (maps each net-new subtopic to the exact best-fitting H2 or suggests a new H2 via `mapCompetitorGapsToArticlePlacements()`). |

---

## 6. Cost, Credit, HTTP & Anti-Abuse Engineering

Designed specifically for multi-user scale on Cloudflare Workers + free/low-tier LLM budgets:

| Resource | Hard Production Budget / Guardrail | Implementation |
| :--- | :--- | :--- |
| **Extra LLM Tokens** | **0 extra LLM calls** for classification, competitor gating, or link/QA verification | 100% deterministic TypeScript in `external-linking-engine.ts` & `external-linking-verify.server.ts` |
| **Web Search Credits** | **1 primary search/article** (shared via 12h `STUDIO_CACHE_KV` topic cache) | Reuses existing `web_research` micro-step |
| **Live HTTP Subrequests** | Max **4** uncached destination checks + max **2** competitor checks per article | `maxLiveChecks` caps in `verifyExternalEvidenceBatch()` & `evaluateDeclaredCompetitors()` |
| **Per-URL Latency & Size** | **3.5s** hard timeout, **64 KB** body cap (title/canonical/dates/H2–H3 only) | `PER_URL_TIMEOUT_MS = 3500`, `MAX_URL_BODY_BYTES = 65536` |
| **Cross-User Caching** | **24h `STUDIO_CACHE_KV`** + L1 isolate cache for public URL verification (zero PII) | `getCachedUrlVerification()` / `setCachedUrlVerification()` |
| **SSRF & API Abuse Protection** | Blocks private/loopback IPs (`127.*`, `10.*`, `192.168.*`, `169.254.*`, `localhost`); requires authenticated session + rate limits | `publicUrl()`, `getAuthenticatedStudioSupabase()`, `checkStudioRateLimit()` (`120/day`, `15/min`), `Cache-Control: private, no-store` |

---

## 7. Production Files, APIs, Tests & Commit Ledger

### Backend Modules & API (Completed & Live on `codex/infographic-studio-redesign`)
- `features/writer-workspace/external-linking-engine.ts` (`57ff54c`) — 3-domain isolation, 6-role classifier, 4-mode policy engine, Relevance/Freshness gates, dual-bucket partitioner, Google `rel` resolver, low-noise section citation directive.
- `features/writer-workspace/generation.server.ts` (`cb678b4`) — Wired Phase 1 engine into Drafting Agent, added `declaredCompetitorDomains`, fixed `!isNewsUpdate` attribution bug, enforced cross-section URL deduplication.
- `features/writer-workspace/external-evidence.server.ts` (`14b17cd`) — SSRF-safe budgeted destination verifier (3.5s / 64 KB / max 4 live checks), 24h `STUDIO_CACHE_KV` cache, competitor redirect-trap & deprecation detection, and 3-gate competitor evaluator.
- `features/writer-workspace/external-linking-verify.server.ts` (`ed6b6f2`) — Prose-preserving external link sanitizer, `rel="sponsored" | "ugc" | "nofollow"` enforcer, QA & Freshness Agent, and Selection/Whole-Article H2 placement mapper.
- `app/api/studio/external-links/route.ts` (`ed6b6f2`) — Authenticated, rate-limited API (`verify_destinations`, `audit_draft`, `evaluate_competitors`).

### Automated Verification Suites
- `tests/ai-tools/external-linking-v1.test.ts` (`57ff54c`) — Verifies 6-role classification, 3-domain isolation, all 4 policies (SEO guide, Australian student visa YMYL, comparison + affiliate `rel="sponsored"`, news commentary), and Relevance/Freshness gates.
- `tests/ai-tools/external-linking-verify.test.ts` (`ed6b6f2`) — Verifies SSRF blocking, redirect-trap rejection, deprecation notices, prose-preserving link unwrapping, `rel="sponsored"` enforcement, QA/Freshness retired-model & YMYL detection, and Selection vs. Whole-Article H2 gap mapping.
