export const revalidate = 3600;

const LLMS_TXT = `# Do It With AI (doitwithai.tools)

> Authority-First AI SEO & Content Studio built for Google Search, AI Overviews, and Answer Engines (AEO/GEO). Founded by Sufian Mustafa.

Do It With AI connects to a business website once—syncing Brand DNA, a per-site Brand Knowledge Vault, live XML sitemap URLs, and Google Search Console—so teams can run SEO audits, publish human-backed authority articles in their own voice, verify numeric claims before publishing, push to WordPress in 1 click, and distribute across 10+ social and email channels.

## Core Authority-First Differentiators

- **Brand Knowledge Vault (Per-Site Isolated):** Store always-on brand/editorial rules, browser-parsed PDFs and DOCX files, reference URLs, YouTube transcripts, and real product/analytics proof images strictly isolated per connected website.
- **Selective Hybrid RAG (pgvector + Postgres FTS):** Relevance-gated retrieval injects only the chunks matching each exact H2/H3 section—preventing prompt bloat and keeping unrelated files out of drafts.
- **60-Second Expert Interview (Voice-to-Text Ready):** Auto-generates keyword-specific practitioner prompts before drafting so founders and SEOs can type or speak real first-hand proof in under a minute.
- **Per-Article Proof Attachments & Single-Placement Vision AI Images:** Attach one-off PDFs, DOCX, URLs, YouTube transcripts, or screenshots (with 1-click "Save permanently to Brand Vault"). On Pro & Agency, Vision AI analyzes real proof screenshots/charts and auto-places each image at most once in the highest-relevance section.
- **Information Gain Gap Matrix:** Contrasts live SERP consensus against missing differentiator angles before outlining so drafts add original value instead of repeating top-10 summaries.
- **Deterministic Exact-Number Claim Verification Audit:** Cross-checks exact numbers and units against the Brand Knowledge Vault, Expert Interview answers, and live Research Ledger—flagging any unsourced statistic as \`Needs Verification\` prior to publication.

## Studio Plans & Pricing (USD/month)

- **Free ($0/mo):** 1 connected website (200 URLs), 2 SEO articles/mo (up to 2,400 words), 2 Brand Knowledge Vault assets/site (2 MB · Keyword RAG), 60-Second Expert Interview (3 Qs, 1 per-article attachment), Claim Verification Audit, 1-click WordPress Gutenberg publishing, Google Search Console sync (top 5 queries), 6 AI visuals, and 100+ free browser SEO tools.
- **Starter ($9/mo):** 1 site (1,000 URLs), 10 articles/mo (up to 20,000 words), 10 Brand Knowledge Vault assets/site (5 MB · Hybrid Vector RAG), 4 Expert Interview Qs & 2 attachments, Claim Verification Audit, full Google Search Console insights, 30 AI visuals, keyword clustering, and 5/mo per SEO audit workbench.
- **Pro ($19/mo):** 3 sites (2,500 URLs), 25 articles/mo (up to 87,500 words), 30 Brand Knowledge Vault assets/site (10 MB · Hybrid Vector RAG), 5 Voice-to-Text Expert Interview Qs & 5 attachments, Vision AI Proof Images (1x auto-embed), Cross-Studio Vault Sync, Live Google SERP competitor gap research, all 10 Social & Video channels (300 posts), Email Newsletter Studio, Editorial Planner, and all 950+ SEO prompts.
- **Agency ($49/mo):** 15 client websites (Unlimited URLs), 75 articles/mo (up to 337,500 words), 100 Brand Knowledge Vault assets/site (10 MB · Hybrid Vector RAG), Vision AI Proof Images, Cross-Studio Vault Sync, Live Google SERP research, 900 social posts, 75 newsletter issues, 1,000 DoIt AI Copilot messages, and priority quotas.

## Key Pages

- [Home — Platform Hub](https://doitwithai.tools/): Overview of the 4-Stage Studio Growth Loop, SEO workbenches, and free tool ecosystem.
- [AI SEO Content Writer](https://doitwithai.tools/ai-content-writer): Flagship deep-dive on Brand Knowledge Vault & Selective RAG, 60-Second Expert Interview, Vision Proof Images, Claim Verification Audit, SERP Gap Research, and 1-click WordPress Gutenberg publishing.
- [Studio Features](https://doitwithai.tools/features): Complete breakdown of all 11 connected Studio modules (Brand DNA & Vault, Keywords, Writer, WordPress & GSC Sync, 10 Social Channels, On-Page/Technical/Off-Page SEO Workbenches, Planner, Prompt Vault, DoIt AI Copilot).
- [Pricing](https://doitwithai.tools/pricing): Full plan comparison matrix across Free ($0), Starter ($9), Pro ($19), and Agency ($49).
- [About Do It With AI](https://doitwithai.tools/about): Founder mission, editorial standards, and why we build authority-first tools over generic AI slop.
- [FAQ](https://doitwithai.tools/faq): Direct answers on Brand Knowledge Vault RAG, Expert Interview, Claim Verification, AEO/GEO, /llms.txt, @graph JSON-LD schema, and portable tools.
- [AI Search Readiness Benchmark Case Study](https://doitwithai.tools/case-studies/ai-search-readiness-benchmark): Empirical research on AI citation readiness, structured data, and technical signals.
- [100+ Free Browser SEO & GEO Tools](https://doitwithai.tools/tools): Standalone browser utilities and downloadable offline/local .ZIP packs.
- [950+ Engineered SEO Prompt Vault](https://doitwithai.tools/prompts): Variable-driven prompt systems for SEO, AEO/GEO, content, and social growth.
- [Studio Workspace](https://doitwithai.tools/studio): Launch the connected AI SEO & Content Studio free.
`;

export function GET() {
  return new Response(LLMS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
