export type FaqCategory =
  | "Platform & Vision"
  | "Studio & Content"
  | "SEO, AEO & GEO"
  | "Tools & Portable Apps"
  | "Pricing & Privacy";

export interface FaqItem {
  question: string;
  answer: string;
  category: FaqCategory;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  "Platform & Vision",
  "Studio & Content",
  "SEO, AEO & GEO",
  "Tools & Portable Apps",
  "Pricing & Privacy",
];

export const faqsData: FaqItem[] = [
  /* ----------------------------- PLATFORM & VISION ----------------------------- */
  {
    category: "Platform & Vision",
    question: "What is Do It With AI Tools, and what problem does it solve?",
    answer:
      "Do It With AI Tools (doitwithai.tools) is an all-in-one AI SEO, AEO/GEO, and Content Studio founded by Sufian Mustafa. Most teams waste thousands of dollars juggling disconnected subscriptions for keyword research, AI writing, technical audits, schema validation, and social repurposing. Our platform unites all of those workflows inside one site-aware Studio so you connect your website once and execute your entire search and content pipeline from a single workspace.",
  },
  {
    category: "Platform & Vision",
    question: "How is Do It With AI Tools different from generic chatbots like ChatGPT?",
    answer:
      "Generic chatbots start every conversation from a blank slate with no live knowledge of your website, SERP competitors, or technical health. Do It With AI Tools extracts your Brand DNA—your voice, audience, sitemap, and internal links—and pairs it with live SEO engines, pixel-width SERP checks, Core Web Vitals diagnostics, and @graph JSON-LD validation so every output is grounded, structured, and ready to rank.",
  },
  {
    category: "Platform & Vision",
    question: "Who is Do It With AI Tools built for?",
    answer:
      "It is built for solo founders, SEO specialists, content marketers, niche publishers, SaaS teams, and agencies who want enterprise-grade search visibility without enterprise bloat. Whether you are launching your first site or managing multi-client organic growth, every workbench is designed to turn complex SEO and AI-search workflows into fast, repeatable execution.",
  },
  {
    category: "Platform & Vision",
    question: "What is the mission and long-term vision of Do It With AI Tools?",
    answer:
      "Our mission is to make modern search visibility—across Google, ChatGPT, Perplexity, Gemini, and AI Overviews—accessible, transparent, and actionable for independent creators and lean teams. Instead of publishing generic AI text, we build practical software that helps brands earn lasting authority, verified citations, and compounding organic traffic.",
  },

  /* ----------------------------- STUDIO & CONTENT ----------------------------- */
  {
    category: "Studio & Content",
    question: "How does connecting my website and Brand DNA work in the Studio?",
    answer:
      "When you enter your domain during Studio onboarding, our analyzer reads your positioning, target audience, tone of voice, key products, and existing pages to build a reusable Brand DNA profile. That single profile automatically powers the AI Content Writer, On-Page/Technical/Off-Page SEO workbenches, 10-channel Social & Email repurposing, and the Brand Strategist AI Agent—with zero repeated setup.",
  },
  {
    category: "Studio & Content",
    question: "Does Google penalize AI-written content, and how does your Content Writer avoid generic AI slop?",
    answer:
      "Google does not penalize content simply for using AI—it penalizes unhelpful, unoriginal, mass-produced filler. Our AI Content Writer enforces an editorial workflow: you lock in a real keyword target, ground the draft in your Brand DNA and verified facts, insert real internal links from your sitemap, check SERP pixel limits, and embed answer-first sections and visuals so every article reads like an authoritative human-edited guide.",
  },
  {
    category: "Studio & Content",
    question: "How does the Brand Knowledge Vault & Selective Hybrid RAG work?",
    answer:
      "Each connected website has its own isolated Brand Knowledge Vault where you can upload PDFs, DOCX guides, reference URLs, YouTube transcripts, always-on editorial rules, and real proof screenshots. Instead of dumping every document into the prompt, Selective Hybrid RAG (pgvector + Postgres full-text search) injects only the exact chunks relevant to each H2/H3 section—keeping unrelated files completely excluded so drafts stay focused and accurate.",
  },
  {
    category: "Studio & Content",
    question: "What is the 60-Second Expert Interview and Per-Article Proof feature?",
    answer:
      "Before drafting, Studio automatically generates keyword-specific practitioner questions that you can answer in under 60 seconds by typing or using native Voice-to-Text dictation. You can also attach one-off PDFs, DOCX files, URLs, YouTube videos, or screenshots for a specific article—with a 1-click option to save any proof permanently to your Brand Knowledge Vault.",
  },
  {
    category: "Studio & Content",
    question: "How do Vision AI Proof Images work, and can they get duplicated in an article?",
    answer:
      "On Pro and Agency plans, Vision AI inspects your uploaded product screenshots, analytics dashboards, and charts to extract key takeaways and metrics automatically. During drafting, a strict single-placement guard ensures each real proof image is auto-embedded at most once in the highest-relevance section—never repeated across the article.",
  },
  {
    category: "Studio & Content",
    question: "How do the Deterministic Claim Verification Audit and Information Gain Gap Matrix prevent hallucinations?",
    answer:
      "Before outlining, the Information Gain Gap Matrix contrasts live SERP consensus against missing first-hand angles so your article says something genuinely new. After drafting, the deterministic Claim Verification Audit cross-checks exact numbers and units against your Brand Knowledge Vault, Expert Interview answers, and Research Ledger—flagging any unsourced statistic as Needs Verification before you publish.",
  },
  {
    category: "Studio & Content",
    question: "What is the Brand Strategist AI Agent (/studio/do-it-ai)?",
    answer:
      "The Brand Strategist AI Agent at /studio/do-it-ai is your site-aware AI partner inside Studio. Unlike a standard chat box, it knows your connected Brand DNA, saved articles, keyword clusters, and live web signals—helping you plan topical authority roadmaps, audit content gaps, refine positioning, and turn strategy directly into publish-ready assets.",
  },
  {
    category: "Studio & Content",
    question: "How does 1-click Social & Email distribution and Direct Publishing work?",
    answer:
      "Once you finish an article in Studio (or start from any keyword), Social & Video Studio generates platform-native campaigns across 10 workspaces plus Email Newsletters—all synced to your Brand DNA. You can also connect and publish live in 1 click directly from Studio to 8 social channels: Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok (Free: 1 channel / 4 live publishes/mo; Starter: 3 channels / 30/mo; Pro: all 8 channels / 150/mo + 15 Shorts/TikTok MP4s; Agency: all 8 channels across 15 sites / 500/mo + 50 MP4s).",
  },

  /* ----------------------------- SEO, AEO & GEO ----------------------------- */
  {
    category: "SEO, AEO & GEO",
    question: "What is the difference between traditional SEO, AEO, and GEO?",
    answer:
      "Traditional SEO optimizes pages to rank in blue-link search results on Google and Bing. AEO (Answer Engine Optimization) structures content with crisp direct answers and schema markup to win Featured Snippets, People Also Ask boxes, and voice answers. GEO (Generative Engine Optimization) optimizes entity clarity, verifiable claims, and crawlability so AI search engines like ChatGPT, Perplexity, and Google AI Overviews cite and recommend your brand.",
  },
  {
    category: "SEO, AEO & GEO",
    question: "How do I get my website cited by ChatGPT, Perplexity, and Google AI Overviews?",
    answer:
      "AI answer engines favor pages that combine clear entity definitions, answer-first summaries near the top of each section, verifiable facts or original data, clean @graph JSON-LD structured data, and unobstructed crawler access (including a clean robots.txt and /llms.txt file). Do It With AI Tools audits and automates every one of these citation signals across your site.",
  },
  {
    category: "SEO, AEO & GEO",
    question: "What is /llms.txt, and does my website need one?",
    answer:
      "/llms.txt is a lightweight Markdown manifest placed at the root of your domain that gives AI crawlers and language models a clean, structured map of your most authoritative pages, docs, and products. While traditional sitemaps serve search bots, /llms.txt helps AI agents discover your core pages cleanly without parsing navigation clutter—and our Technical SEO workbench validates and generates it for you.",
  },
  {
    category: "SEO, AEO & GEO",
    question: "What is @graph JSON-LD Schema, and why does it matter for SEO?",
    answer:
      "Instead of scattering disconnected schema snippets on a page, @graph JSON-LD links your Organization, Person (author), WebPage, Article, and FAQPage entities together with @id references into one unified knowledge graph. This helps both Google and AI search engines understand exactly who wrote the content, which brand stands behind it, and how it connects to the rest of your site.",
  },
  {
    category: "SEO, AEO & GEO",
    question: "How do the On-Page, Technical, and Off-Page SEO workbenches work together?",
    answer:
      "Inside Studio, all three workbenches share your connected site context. On-Page SEO audits individual URLs across 36+ SERP and AI-citation factors with 1-click fixes; Technical SEO monitors Core Web Vitals (LCP, INP, CLS), @graph schema, sitemaps, and /llms.txt; and Off-Page SEO tracks domain authority momentum, backlink health, and high-authority outreach opportunities.",
  },

  /* --------------------------- TOOLS & PORTABLE APPS --------------------------- */
  {
    category: "Tools & Portable Apps",
    question: "What is Do It AI (/do-it-ai), and how many tools are included?",
    answer:
      "Do It AI at doitwithai.tools/do-it-ai is our unified command workspace connected to 100+ specialized SEO, AEO/GEO, content, and visual tools. From one interface you can audit live URLs, inspect pixel-accurate SERP titles, generate JSON-LD schema, create infographics, and run multi-step SEO workflows without switching tabs.",
  },
  {
    category: "Tools & Portable Apps",
    question: "Can I download and run your 100+ AI SEO tools locally on my PC?",
    answer:
      "Yes. Every tool in our catalog is available as a standalone portable web application at /tools/downloadable-ai-tools. Download the 1-click .ZIP package, extract it, and double-click Run-Tool.html in Chrome, Edge, or Safari—no Node.js, no terminal commands, and no complex installation required.",
  },
  {
    category: "Tools & Portable Apps",
    question: "How does the Bring Your Own Key (BYOK) privacy option work on portable tools?",
    answer:
      "Downloaded portable tools work out of the box using our free DoItWithAI Cloud API when online. If you prefer 100% direct client-side execution, enter your own Google Gemini or OpenAI API key—our default cloud endpoint is bypassed completely so requests travel directly between your browser and your chosen AI provider.",
  },
  {
    category: "Tools & Portable Apps",
    question: "Are the 950+ SEO, Content, and LinkedIn prompt packs free to use?",
    answer:
      "Yes. Our curated prompt library at /prompts—covering On-Page SEO, E-E-A-T writing, technical audits, and B2B LinkedIn authority—is free to browse, copy, and customize for your own client or brand workflows.",
  },

  /* ----------------------------- PRICING & PRIVACY ----------------------------- */
  {
    category: "Pricing & Privacy",
    question: "Is Do It With AI Tools free to start, or do I need a credit card?",
    answer:
      "You can start completely free with zero credit card required. Our 100+ standalone SEO tools, 950+ prompt packs, and Free Studio tier (2 monthly articles, 2 Brand Knowledge Vault assets, 60-Second Expert Interview, Claim Verification Audit, 1-click WordPress publishing, and Search Console sync) are ready to use right away. Paid Studio plans unlock higher monthly quotas, Hybrid Vector RAG capacity, Vision AI Proof Images, Live Google SERP research, and multi-site scale.",
  },
  {
    category: "Pricing & Privacy",
    question: "Is my website data or private content used to train AI models?",
    answer:
      "No. Your connected Brand DNA, drafts, and site audit data are used strictly to personalize and power your own workspace inside Do It With AI Tools. We do not sell your content or use your private workspace drafts to train public foundation models.",
  },
  {
    category: "Pricing & Privacy",
    question: "How do I get started with Do It With AI Tools in under 2 minutes?",
    answer:
      "Sign in with Google or open /studio directly, enter your website URL to generate your Brand DNA profile, and pick your first goal—write an SEO-optimized article in the Content Studio, run an On-Page or Technical audit, or chat with the Brand Strategist AI Agent at /studio/do-it-ai for a custom action plan.",
  },
];
