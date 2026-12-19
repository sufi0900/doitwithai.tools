# 7-Day GSC Master SEO Execution Plan (`doitwithai.tools`)

**Baseline Window:** December 11–17, 2026 (Web Search)  
**Baseline Totals:** 18 Clicks | 2,981 Impressions | 0.60% CTR | 33.9 Weighted Avg Position | 124 URLs  
**Execution Branch:** `production-cloudflare`  
**Migration Alignment:** All off-page pitches target individual `/tools/*` and `/prompts/*` URLs with descriptive tool/topic anchors so every backlink passes cleanly through the upcoming 1-to-1 `301` redirect to `contentgrit.com`.

---

## 1. Strategic Decision: Optimize Existing Page vs. Create New Page

### Case Study: *"How can I automate product descriptions and meta titles using AI?"* (13 imps, Pos 7.2)
Related 7-day queries in this exact cluster:
- `how can i automate product descriptions and meta titles using ai?` — 13 imps, Pos 7.2
- `which ai tools automatically update meta descriptions and page titles?` — 4 imps, Pos 6.8
- `ai tools for automatic meta description and page title updates` — 3 imps, Pos 8.0

**Decision: Two-Step Hybrid (Optimize Existing First, Then Add Focused E-Commerce Automation Guide)**
1. **Immediate (Sprint 1):** Optimize `/prompts/chatgpt-prompts-for-meta-title-and-meta-description` (currently Pos 7.6, 17 imps, 0 clicks) and `/tools/meta-title-generator` (Pos 12.1, 11 imps, 0 clicks). Google already trusts these URLs on Page 1–2; updating their title/meta and adding a crisp FAQ + workflow block on bulk AI product descriptions & meta title automation captures clicks immediately without waiting for a new URL to index.
2. **Follow-Up (Sprint 4):** Publish one dedicated tutorial guide (`/ai-seo/automate-product-descriptions-meta-titles-ai`) targeting bulk Shopify/WooCommerce CSV & CMS automation workflows, internally linking into `/tools/meta-title-generator`, `/tools/meta-description-generator`, and `/prompts/chatgpt-prompts-for-meta-title-and-meta-description` so the prompt page owns copy-paste prompts while the guide owns CMS bulk automation.

---

## 2. Prioritized On-Page SEO Sprint Queue (GitHub `production-cloudflare`)

| Sprint | Target Pages / Files | Primary GSC Queries & Baseline | Planned Optimization | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 1** | `features/prompts/details.ts` (`/prompts/youtube-shorts-video-script-prompts`, `/prompts/chatgpt-prompts-for-meta-title-and-meta-description`, `/prompts/chatgpt-prompts-for-search-intent`) | YouTube Shorts prompts (153 imps, Pos 8.0, 0 clicks); AI product description & meta title automation (20 imps, Pos 6.8–8.0); ChatGPT search intent (39 imps, Pos 11.7–29.7) | Front-load primary query phrases in titles, tighten CTR-focused meta descriptions, add clear differentiation from interactive tools. | **Queued (Next Hourly Run)** |
| **Sprint 2** | `features/articles/legacy/seoArticleOverrides.js` + `app/tools/h1-heading-generator/page.tsx` | `h1 length` (61 imps, Pos 15.6), `h1 tag length` (17 imps, Pos 11.5), `h1 character limit` (12 imps, Pos 4.9), `h1 tag example` (11 imps, Pos 91.9) | Strengthen H1 Length quick-answer box, add "Good vs. Bad H1 Tag Examples" table, tighten bi-directional internal links between `/ai-seo/h1-heading` and `/tools/h1-heading-generator`. | Pending |
| **Sprint 3** | `app/tools/blog-section-infographic-generator/page.tsx` + `app/tools/featured-snippet-optimizer/page.tsx` | Infographic generator (21 imps, Pos 5.0, 0 clicks); `featured snippet optimization tool` (5 imps, Pos 11.8) + `tools for analyzing featured snippet performance in ai-generated answers` (4 imps, Pos 8.0) | Refine SERP titles/descriptions for zero-click Page-1 CTR recovery; add AEO/AI-answer snippet FAQ and link from winning `/prompts/infographic-data-visualization-prompts` (7 clicks). | Pending |
| **Sprint 4** | `app/tools/search-intent-checker/page.tsx` + `app/tools/meta-title-generator/page.tsx` | `keyword intent checker` (7 imps, Pos 5.7), `/tools/search-intent-checker` (194 imps, Pos 25.5); `which ai tools automatically update meta descriptions and page titles?` (4 imps, Pos 6.8) | Add intent-classification FAQ & example matrix; add bulk product-description + meta-title workflow FAQ on `/tools/meta-title-generator`. | Pending |
| **Sprint 5** | `features/articles/legacy/seoArticleOverrides.js` (`/ai-seo/what-is-ai-seo`, `/ai-seo/check-google-keyword-rankings`, `/ai-tools/ai-keyword-research-tools`) | `what is ai seo` (158 imps, Pos 70.7–75.8); `how to find google keyword ranking` / rank-check cluster (160+ imps, Pos 59–83); `ai keyword research tool` cluster (250+ imps, Pos 44–53) | Add high-value FAQ blocks answering exact GSC question queries (`is data from keyword research tools accurate`, `why use ai for keyword research`, `what to do after keyword research`, `how to check keyword ranking in google analytics`) + internal links to `/tools/*`. | Pending |
| **Sprint 6** | `/prompts/ai-search-aeo-geo-visibility-prompts` + `/tools/ai-citation-readiness-checker` | `geo prompts high quality` (4 imps, Pos 8.2), `what prompts to track for aeo` (3 imps, Pos 28.0), `how to choose prompts to track for aeo` (3 imps, Pos 41.3), `aeo prompts long form` (3 imps, Pos 7.0) | Add dedicated AEO/GEO Prompt Selection & Full-Funnel Tracking FAQ block; interlink prompt pack directly into `/tools/ai-citation-readiness-checker` and `/tools/llms-txt-generator`. | Pending |
| **Sprint 7** | `next.config.js` + `/tools` hub internal linking | `/p/demo-portfolio` (1 imp, Pos 8.0); ~50 zero-impression `/tools/*` pages; `/ai-seo/write-slug-urls` (42 imps, Pos 45.8); `/ai-seo/schema-markup-optimization` (33 imps, Pos 57.5) | Verify clean `301`/`410` on `/p/demo-portfolio` and `/ai-website-builder`; add hub internal links to zero-impression tools; optimize slug & schema guide FAQs. | Pending |
| **Sprint 8** | New Strategic Content (Uncovered GSC Questions) | `how can i automate product descriptions and meta titles using ai?` + `what prompts to track for aeo` + `what to do after keyword research` | Create focused, intent-matched `/ai-seo/` or `/guides/` tutorials where existing pages cannot fully satisfy multi-step workflows, linking directly to matching free tools. | Pending |

---

## 3. White-Hat Off-Page SEO & Outreach Tracker (Gmail Drafts Only)

**Permanent Rules:**
- White-hat only: editorial resource additions, roundup gap fills, and broken-link replacements. No paid link farms, PBNs, or bulk reciprocal link exchanges.
- Always pitch individual `/tools/*` or `/prompts/*` URLs with descriptive tool/topic anchors (migration-safe for `contentgrit.com`).
- Only draft to verified public emails found on live pages; save to Gmail Drafts (never auto-send).
- Sign off as: `Sufian Mustafa, Founder & AI SEO Engineer`.

### Completed Outreach Drafts
- **2026-12-20:** `devtrios.com` (`info@devtrios.com`) — Pitched `https://doitwithai.tools/tools/h1-heading-generator` for `https://devtrios.com/blog/h1-tag-best-practices` (gap: guide only listed basic title-case converters).

### Priority Off-Page Target Clusters (Next Hourly Sprints)
1. **H1 & On-Page Guides** -> Pitch `/tools/h1-heading-generator` & `/tools/heading-structure-analyzer`
2. **Search Intent & Keyword Clustering Guides** -> Pitch `/tools/search-intent-checker` & `/tools/keyword-clustering-tool`
3. **Blog Visuals & Napkin.ai Alternative Roundups** -> Pitch `/tools/blog-section-infographic-generator`
4. **Featured Snippets & AEO/GEO Roundups** -> Pitch `/tools/featured-snippet-optimizer` & `/tools/ai-citation-readiness-checker`
5. **Schema Markup & Technical SEO Resource Pages** -> Pitch `/tools/schema-markup-generator` & `/tools/structured-data-validator`
