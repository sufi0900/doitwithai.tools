# DoItWithAI.tools — Platform Updates, Architecture Decisions & Engineering Log (Dec 4–6, 2026)

**Branch:** `codex/infographic-studio-redesign` (Preview — `production-cloudflare` strictly untouched)  
**Preview Environment:** `https://codex-infographic-studio-redesign-doitwithai-tools.doitwithaitools.workers.dev`  
**Static Asset CDN:** `https://assets.doitwithai.tools` (Cloudflare R2 bucket: `doitwithai-assets`)  
**Log Window:** December 4, 2026 – December 6, 2026  
**Published to Founder Hub:** `/founder-hub` (`PlatformUpdatesDec2026Section` · Sprints 20–25)

---

## Permanent Engineering Mandates

- **Senior Full-Stack Systems Engineering Standard:** Every feature, bug fix, and infrastructure change must be audited end-to-end (frontend + backend + Cloudflare Workers + Supabase) and built as a **durable, multi-user scalable architecture**—never a temporary band-aid workaround.
- **Evergreen Lowest-Tier Model Policy:** Never hardcode retired Gemini 2.5/2.0 model IDs. Always lead with Google's auto-updating lowest-cost evergreen alias (`gemini-flash-lite-latest`, currently `gemini-3.5-flash-lite`), falling back to `gemini-flash-latest` (currently `gemini-3.8-flash`) and Groq.
- **Permanent Studio UX Loading Standard:** Every async CTA in `/studio` must render step-by-step shimmer/scanner progress (`StudioPipelineProgressCard` / `AgentPipelineTheatre`) that honestly reflects real backend checkpoints.
- **Branch Safety & Documentation Parity:** Work strictly on `codex/infographic-studio-redesign` until formal sign-off for `production-cloudflare`, and publish every major sprint to both `docs/` and `/founder-hub`.

---

## Chronological Sprint Log (Dec 4–6, 2026)

### Sprint 25 (2026-12-06) — Universal 2027 Internal Linking Engine (Phases 1–4 Complete)
- **Commits:** `ca0d183`, `a9a338d`, `1dcf1af`, `e76073c`
- **Phase 1 — Universal Page-Type Classifier, Balanced Discovery & Anti-Repetition Engine:**
  - Built `features/writer-workspace/internal-linking-engine.ts` classifying any website URL into universal page types (`homepage`, `pillar_hub`, `blog_guide`, `tool_app`, `service_product`, `news_update`, `category_index`, `utility`).
  - Replaced legacy `>= 25` sitemap-skip behavior with `discoverBalancedSitemapLinks()` (recursive `<sitemapindex>`, balanced quotas: 45% blogs/guides, 25% tools, 15% hubs, 10% services) so blogs are never starved behind `/tools/*` URLs.
  - Built 5-signal diversity-aware `rankUniversalSectionLinks()`, `cleanNaturalTitle()` (strips raw homepage H1 marketing taglines like `"Put AI to work on your SEO and content"`), and the 2027 Natural Anchor & Anti-Repetition Contract banning `"using this tool"` repetition and mid-article homepage links.
- **Phase 2 — Scalable Postgres Site Inventory (`public.studio_site_pages` + GIN FTS):**
  - Added RLS-protected SQL migration `supabase/migrations/20261206_studio_site_pages_inventory.sql` with `tsvector` GIN full-text index and `security invoker` + `search_path = ''` locked `search_studio_site_pages` RPC.
  - Built `lib/studio/site-inventory.server.ts` and `/api/studio/site-inventory` supporting 100 to 10,000+ pages via rate-limited `<sitemapindex>` batch upserts (250-row chunks) and `< 30ms` zero-token section retrieval.
- **Phase 3 & 4 — Server-Side Link Verification, Duplicate-Intent Preflight & Inbound Link Discovery:**
  - Built `features/writer-workspace/internal-linking-verify.server.ts` and `/api/studio/internal-links` (`action: "preflight" | "verify" | "inbound"`) catching self-links, duplicates, utility URLs, hallucinated URLs, raw homepage taglines, and repetitive lead-ins, plus prose-preserving sanitization and post-publish reverse-link suggestions.
  - Added benchmark test suites `tests/ai-tools/internal-linking-v1.test.ts` and `tests/ai-tools/internal-linking-verify.test.ts`.

### Sprint 24 (2026-12-05 to 2026-12-06) — Writer Engine V4 Full-Stack Overhaul & Preview Quota Fix
- **Commits:** `d9a57f3`, `3939f27`, `a161f22`, `2477884`, `a0575e7`, `17f4054`, `44fc5ae`, `bece498`, `9bdbf9a`, `b2e7077`, `9f05be0`, `4744926`, `6aa8ecf`
- **Summary:** Atomic micro-step Durable Object state machine, shared L1 + `STUDIO_CACHE_KV` model circuit breaker, 6h/12h domain/topic caching, 12s Workers AI featured-image fallback, evergreen lowest-tier alias routing (`gemini-flash-lite-latest`), 80% payload compaction eliminating free-tier TPM 429s, guaranteed `100%` completion at `editorial_review`, Frame-0 elimination of the "New article" onboarding flash (`recentJobSummaries`), preview unlimited testing unlock (`*.workers.dev` + Cloudflare runtime env), and `AgentPipelineTheatre.tsx` single-active-card pacing + Live Stage Scanner.

### Sprint 23 (2026-12-05) — Cloudflare R2 Static Asset CDN Migration (~250 MB) & Hotlink Fix
- **Commits:** `b498d63`, `fd5f859`, `bd6fb0a`, `6672435`, `ed416a4`
- **Summary:** Provisioned `doitwithai-assets` R2 bucket + `https://assets.doitwithai.tools`, migrated 450 files (~250 MB) out of Git `public/`, wired `lib/asset-url.ts` across SSR & client hydration, and resolved preview 403s by disabling zone-level Cloudflare Hotlink Protection.

### Sprint 22 (2026-12-05) — 125-Tool Public Run Counter & 2D Website Builder Showcase Restoration
- **Commits:** `1b679b0`, `7f71373`, `9bd6883`, `9f955f3`

### Sprint 21 (2026-12-04 to 2026-12-05) — P0 Cross-Account Isolation, Live Supabase Hardening & Grounded Onboarding
- **Commits:** `705f38a`, `2eea7b6`, `8ea8c0d`, `9bc2159`, `df27ff4`, `8ed797c`, `a4987d8`, `1008ab3`

### Sprint 20 (2026-12-04) — Studio SEO Workbenches V3.3–V3.5 & Permanent Shimmer Loading Standard
- **Commits:** `1984418`, `dd1732f`, `9a28684`, `7e2904b`, `869726b`
