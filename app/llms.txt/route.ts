export const revalidate = 3600;

const LLMS_TXT = `# Do It With AI (doitwithai.tools)

> Authority-First AI SEO & Content Studio built for Google Search, AI Overviews, and Answer Engines (AEO/GEO). Founded by Sufian Mustafa.

Do It With AI connects to a business website once—syncing Brand DNA, a per-site Brand Knowledge Vault, live XML sitemap URLs, and Google Search Console—so teams can run SEO audits, publish human-backed authority articles in their own voice, verify numeric claims before publishing, push to WordPress in 1 click, and publish directly across 8 live social channels.

## Core Authority-First Differentiators

- **Brand Knowledge Vault (Per-Site Isolated):** Store always-on brand/editorial rules, browser-parsed PDFs and DOCX files, reference URLs, YouTube transcripts, and real product/analytics proof images strictly isolated per connected website.
- **Selective Hybrid RAG (pgvector + Postgres FTS):** Relevance-gated retrieval injects only the chunks matching each exact H2/H3 section—preventing prompt bloat and keeping unrelated files out of drafts.
- **60-Second Expert Interview (Voice-to-Text Ready):** Auto-generates keyword-specific practitioner prompts before drafting so founders and SEOs can type or speak real first-hand proof in under a minute.
- **Per-Article Proof Attachments & Single-Placement Vision AI Images:** Attach one-off PDFs, DOCX, URLs, YouTube transcripts, or screenshots (with 1-click "Save permanently to Brand Vault"). On Pro & Agency, Vision AI analyzes real proof screenshots/charts and auto-places each image at most once in the highest-relevance section.
- **Information Gain Gap Matrix:** Contrasts live SERP consensus against missing differentiator angles before outlining so drafts add original value instead of repeating top-10 summaries.
- **Deterministic Exact-Number Claim Verification Audit:** Cross-checks exact numbers and units against the Brand Knowledge Vault, Expert Interview answers, and live Research Ledger—flagging any unsourced statistic as \`Needs Verification\` prior to publication.
- **Direct 1-Click Social Publishing (8 Live Platforms + Pro/Agency Vertical Video):** Connect Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok once inside Studio Integrations to publish posts, infographics, and vertical MP4 Shorts/TikToks directly—without needing a separate social scheduler.
- **Unified Growth & Authority Tracker (Google Search Console + 14 Social Platforms):** Built natively inside Studio (/studio/growth) with dedicated tabs for Google Search Console progress (clicks, impressions, CTR, positions, striking-distance wins, Day-0 archiving), combined multi-platform social authority (Dual-Axis log10 Authority Level + Fair Growth Momentum), per-platform 5-KPI rubrics, and SHA-256 hash-chained verifiable public profiles (/social-tracker/<handle>).

## Studio Plans & Pricing (USD/month)

- **Free ($0/mo):** 1 connected website (200 URLs), 2 SEO articles/mo (up to 2,400 words), 2 Brand Knowledge Vault assets/site (2 MB · Keyword RAG), 60-Second Expert Interview (3 Qs, 1 per-article attachment), Claim Verification Audit, 1-click WordPress Gutenberg publishing, 1 connected direct social channel (4 live publishes/mo), Google Search Console sync (top 5 queries), 6 AI visuals, and 100+ free browser SEO tools.
- **Starter ($9/mo):** 1 site (1,000 URLs), 10 articles/mo (up to 20,000 words), 10 Brand Knowledge Vault assets/site (5 MB · Hybrid Vector RAG), 4 Expert Interview Qs & 2 attachments, Claim Verification Audit, 3 connected direct social channels (30 live publishes/mo), full Google Search Console insights, 30 AI visuals, keyword clustering, and 5/mo per SEO audit workbench.
- **Pro ($19/mo):** 3 sites (2,500 URLs), 25 articles/mo (up to 87,500 words), 30 Brand Knowledge Vault assets/site (10 MB · Hybrid Vector RAG), 5 Voice-to-Text Expert Interview Qs & 5 attachments, Vision AI Proof Images (1x auto-embed), Cross-Studio Vault Sync, Live Google SERP competitor gap research, all 8 direct social publishing channels (150 live publishes/mo + 15 YouTube Shorts & TikTok MP4 uploads up to 25 MB), all 10 Social Studio workspaces (300 drafts), Email Newsletter Studio, Editorial Planner, and all 950+ SEO prompts.
- **Agency ($49/mo):** 15 client websites (Unlimited URLs), 75 articles/mo (up to 337,500 words), 100 Brand Knowledge Vault assets/site (10 MB · Hybrid Vector RAG), Vision AI Proof Images, Cross-Studio Vault Sync, Live Google SERP research, all 8 direct social publishing channels per site (500 live publishes/mo + 50 YouTube Shorts & TikTok MP4 uploads up to 35 MB), 900 social drafts, 75 newsletter issues, 1,000 DoIt AI Copilot messages, and priority quotas.

## Key Pages

- [Home — Platform Hub](https://doitwithai.tools/): Overview of the 4-Stage Studio Growth Loop, SEO workbenches, and free tool ecosystem.
- [AI SEO Content Writer](https://doitwithai.tools/ai-content-writer): Flagship deep-dive on Brand Knowledge Vault & Selective RAG, 60-Second Expert Interview, Vision Proof Images, Claim Verification Audit, SERP Gap Research, and 1-click WordPress Gutenberg publishing.
- [Studio Features](https://doitwithai.tools/features): Complete breakdown of all 11 connected Studio modules (Brand DNA & Vault, Keywords, Writer, WordPress & GSC Sync, 10 Social Channels, On-Page/Technical/Off-Page SEO Workbenches, Planner, Prompt Vault, DoIt AI Copilot).
- [Pricing](https://doitwithai.tools/pricing): Full plan comparison matrix across Free ($0), Starter ($9), Pro ($19), and Agency ($49).
- [About Do It With AI](https://doitwithai.tools/about): Founder mission, editorial standards, and why we build authority-first tools over generic AI slop.
- [FAQ](https://doitwithai.tools/faq): Direct answers on Brand Knowledge Vault RAG, Expert Interview, Claim Verification, AEO/GEO, /llms.txt, @graph JSON-LD schema, and portable tools.
- [AI Search Readiness Benchmark Case Study](https://doitwithai.tools/case-studies/ai-search-readiness-benchmark): Empirical research on AI citation readiness, structured data, and technical signals.
- [2027 Digital Marketing, SEO & AI Glossary + Free PDF](https://doitwithai.tools/digital-marketing-ai-glossary): 369 plain-English acronyms and concepts across 11 modern workflows (SEO, AEO/GEO, GSC/GA4, LLMs, RAG, AI Agents, MCP, APIs & Governance) plus a free 39-page text-selectable PDF at https://doitwithai.tools/digital-marketing-ai-glossary/pdf.
- [Social Media Marketing 2027 Hub & Live Verified Tracker](https://doitwithai.tools/social-media-marketing): Platform-native 2027 playbooks, custom 14-platform KPI rubrics, and User #1's live SHA-256 verified growth tracker at https://doitwithai.tools/social-tracker/sufian-mustafa.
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
