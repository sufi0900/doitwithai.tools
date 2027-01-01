// Code-first SEO enhancement layer for Sanity articles.
//
// Lets us improve CTR-critical fields (SEO title, meta description, related tools)
// and add an above-the-fold "Quick answer + interactive checker + tool CTA" block
// to existing Sanity articles through Git commits, without manual Studio edits.
//
// Key format: `${sanityType}:${slug}` (types: seo, aitool, coding, makemoney, blogPost).
// Only the fields defined here are overridden; everything else still comes from Sanity.
//
// Accuracy rule: never state a Google "limit" that Google does not publish. Use ranges
// and explain that they are practical guidance, not ranking requirements.

export const seoArticleOverrides = {
  "seo:h1-heading": {
    title: "H1 Tag in SEO (2026): Best Practices, Length, Examples & Free Generator",
    metatitle: "H1 Tag Length & Character Limit (2026): Ideal 20–70 Chars + Checker",
    metadesc:
      "Ideal H1 tag length for SEO is 20–70 characters (50–60 char sweet spot, <600px). No hard Google cap—see H1 vs. title tag rules, examples & test yours free.",
    relatedToolSlugs: [
      "h1-heading-generator",
      "heading-structure-analyzer",
      "meta-title-generator",
      "on-page-ai-seo-analyzer",
      "article-outline-generator",
    ],
    quickAnswer: {
      question: "What is the ideal H1 tag length and character limit for SEO in 2026?",
      answer:
        "An H1 tag (<h1>) is the single primary visible headline on a webpage that signals the page's core topic to readers and search engines. Keep your H1 between 20 and 70 characters (~50–60 chars / under 600px when your CMS reuses it as the <title> tag), match search intent directly, and test variations in our free AI H1 Heading Generator below.",
    },
    checker: {
      kind: "length",
      label: "Check your H1 tag length & SERP title-fallback safety",
      placeholder: "Paste or type your H1 tag or page headline…",
      min: 20,
      max: 70,
      mobile: 60,
      tooShort: "Under 20 chars — too vague. Add the specific page topic, reader task, or audience.",
      good: "Optimal 20–70 char range (scannable on mobile and safe if Google uses your H1 as the SERP title link).",
      tooLong: "Over 70 chars — likely to wrap to 3+ lines on mobile and truncate past ~600px if used as a SERP title link.",
    },
    tools: [
      { slug: "h1-heading-generator", name: "Free AI H1 Heading Generator", primary: true },
      { slug: "heading-structure-analyzer", name: "H1–H6 Structure Analyzer" },
      { slug: "meta-title-generator", name: "Meta Title Generator" },
    ],
    hubLink: {
      href: "/tools/h1-heading-generator",
      label: "Launch Free AI H1 Heading Generator (/tools/h1-heading-generator) →",
    },
  },

  "seo:meta-description": {
    metatitle: "Meta Description Length (2026): Examples + Free Checker",
    metadesc:
      "No fixed limit exists, but Google trims snippets by pixel width, often near 150-160 characters on desktop. See good examples and preview yours free.",
    relatedToolSlugs: ["meta-description-generator", "serp-rich-result-preview-generator", "meta-title-generator"],
    quickAnswer: {
      question: "How long should a meta description be?",
      answer:
        "Google does not set a fixed meta description length. Snippets are trimmed by available pixel width, which commonly works out to about 150-160 characters on desktop and fewer on mobile. Put the most useful information in the first ~120 characters, describe this specific page, and expect Google to rewrite it when another passage better matches the query.",
    },
    checker: {
      kind: "length",
      label: "Check your meta description length",
      placeholder: "Paste or type your meta description…",
      min: 70,
      max: 160,
      mobile: 120,
      tooShort: "Short. Add what the reader gets from this page and a reason to click.",
      good: "Typical length for a full desktop snippet.",
      tooLong: "Likely to be trimmed on desktop. Move key words earlier or shorten it.",
    },
    tools: [
      { slug: "meta-description-generator", name: "Meta Description Generator", primary: true },
      { slug: "serp-rich-result-preview-generator", name: "Google SERP Snippet Preview" },
    ],
  },

  "seo:write-slug-urls": {
    metatitle: "What Is an SEO Slug? URL Best Practices, Examples & Tool",
    metadesc:
      "Learn what an SEO slug is, URL slug best practices for WordPress (Yoast), Shopify & Next.js, good vs. bad examples, and generate clean URL slugs free.",
    relatedToolSlugs: ["slug-generator", "redirect-rule-generator", "meta-title-generator"],
    quickAnswer: {
      question: "What is an SEO slug and what makes a URL slug SEO-friendly?",
      answer:
        "An SEO slug is the readable part of a URL after the domain, such as /meta-description-length. Keep it short (3–5 words), lowercase, and hyphen-separated, include your core topic naturally, and drop filler words or dates you may need to change later. Avoid changing slugs on published pages unless you add a 301 redirect.",
    },
    checker: {
      kind: "slug",
      label: "Convert a title into a clean slug",
      placeholder: "Type a page title, e.g. How to Write Meta Descriptions in 2026",
    },
    tools: [
      { slug: "slug-generator", name: "Slug Generator", primary: true },
      { slug: "redirect-rule-generator", name: "301 Redirect Rule Generator" },
    ],
    hubLink: {
      href: "/tools/slug-generator",
      label: "Launch Free SEO Slug Generator (/tools/slug-generator) →",
    },
    extraFaqs: [
      {
        question: "What is an SEO slug in a URL?",
        answer:
          "An SEO slug is the human-readable path segment at the end of a URL (for example, 'write-slug-urls' in doitwithai.tools/ai-seo/write-slug-urls). It tells both visitors and search engines what the page covers before they click.",
      },
      {
        question: "What are the best practices for writing an SEO-friendly URL slug?",
        answer:
          "Keep slugs short (around 3 to 5 descriptive words), use lowercase letters only, separate words with hyphens rather than underscores, include your primary topic phrase naturally, omit stop words and changeable years, and always set up a 301 redirect if you modify a live URL.",
      },
      {
        question: "How do you edit an SEO slug in WordPress (Yoast SEO), Shopify, or Next.js?",
        answer:
          "In WordPress with Yoast SEO, edit the 'Slug' field inside the Yoast SEO metabox or the post Permalink panel before publishing. In Shopify, open Search engine listing → Edit website SEO → URL handle, and in Next.js, name your route folder directly with the lowercase hyphenated slug.",
      },
    ],
  },

  "aitool:merlin-ai-review": {
    metatitle: "Merlin AI Chrome Extension Review (2026): Free Limits, Pricing & Verdict",
    metadesc:
      "Honest 2026 Merlin AI Chrome extension review: daily free query caps, Pro pricing, YouTube & PDF summary accuracy, privacy checks, and free alternatives.",
    relatedToolSlugs: [
      "on-page-ai-seo-analyzer",
      "readability-checker",
      "article-outline-generator",
      "youtube-transcript-generator",
    ],
    quickAnswer: {
      question: "Is Merlin AI worth it in 2026? (Pricing, Free Tier & Verdict)",
      answer:
        "Merlin AI is a multi-model Chrome sidebar that brings GPT, Claude, and Gemini summaries to any webpage, YouTube video, or Gmail thread via Ctrl/Cmd+M. It saves time on quick browser lookups, though heavy daily research hits free-tier credit caps fast—making zero-signup browser SEO & writing tools a practical companion.",
    },
    tools: [
      { slug: "on-page-ai-seo-analyzer", name: "Free On-Page AI SEO Analyzer", primary: true },
      { slug: "readability-checker", name: "Readability Checker" },
      { slug: "article-outline-generator", name: "Article Outline Generator" },
    ],
    hubLink: { href: "/ai-content-writer", label: "Try Flagship AI Content Writer Free (No Extension Needed) →" },
  },

  "coding:chatgpt-portfolio-website": {
    metatitle: "Build a Portfolio Website With ChatGPT (Free HTML Prompts)",
    metadesc:
      "Copy exact ChatGPT prompts to generate a responsive HTML/CSS portfolio website in 10 minutes, deploy free, and audit your portfolio SEO with free tools.",
    relatedToolSlugs: [
      "on-page-ai-seo-analyzer",
      "sitemap-xml-generator",
      "meta-title-generator",
      "schema-markup-generator",
    ],
    quickAnswer: {
      question: "How do you build a portfolio website with ChatGPT for free?",
      answer:
        "Give ChatGPT a structured section brief (Hero, Projects Grid, Case Studies, About, Contact) to generate semantic HTML5 and CSS, customize your project links, and deploy free on Cloudflare Pages, Vercel, or GitHub Pages. Always add a unique <title>, H1, Person schema, and XML sitemap so Google indexes your work.",
    },
    tools: [
      { slug: "on-page-ai-seo-analyzer", name: "Audit Your Portfolio SEO", primary: true },
      { slug: "sitemap-xml-generator", name: "Sitemap XML Generator" },
      { slug: "schema-markup-generator", name: "Person & Portfolio Schema" },
    ],
    hubLink: {
      href: "/studio",
      label: "Open My DIY Studio to Audit & Grow Your Portfolio SEO →",
    },
  },

  "seo:what-is-ai-seo": {
    metatitle: "What Is AI SEO? Meaning, Analysis & 2026 Workflow (+ Tools)",
    metadesc:
      "AI SEO means using AI to run SEO analysis and briefs—and optimizing pages for Google AI Overviews and ChatGPT citations. See examples & free tools.",
    relatedToolSlugs: ["on-page-ai-seo-analyzer", "ai-citation-readiness-checker", "keyword-clustering-tool"],
    quickAnswer: {
      question: "What is AI SEO?",
      answer:
        "AI SEO has two connected meanings: using AI tools to speed up SEO analysis, keyword clustering, and content briefs, and optimizing pages (via AEO and GEO) so Google AI Overviews, ChatGPT, and Perplexity can accurately extract and cite them. Both still rely on original, human-verified content.",
    },
    tools: [
      { slug: "on-page-ai-seo-analyzer", name: "On-page AI SEO Analyzer", primary: true },
      { slug: "ai-citation-readiness-checker", name: "AI Citation Readiness Checker" },
    ],
    hubLink: {
      href: "/prompts/ai-search-aeo-geo-visibility-prompts",
      label: "Free AI Search (AEO & GEO) Visibility Prompts",
    },
    extraFaqs: [
      {
        question: "What is AI SEO and how does it differ from traditional SEO?",
        answer:
          "Traditional SEO focuses on crawling, technical health, backlinks, and ranking blue links in Google. AI SEO builds on those fundamentals in two ways: using AI to accelerate SEO analysis, intent mapping, and content briefs, while structuring passages, entities, and schema so Google AI Overviews, ChatGPT, and Perplexity can quote your site accurately.",
      },
      {
        question: "How can I run a free AI SEO analysis on my website?",
        answer:
          "Paste any public URL into our free, no-login On-Page AI SEO Analyzer to audit titles, headings, internal links, schema markup, and content depth, then run the AI Citation Readiness Checker to verify whether your key answers are structured cleanly for AI extraction.",
      },
      {
        question: "Is traditional keyword research still relevant in AI SEO?",
        answer:
          "Yes. AI search engines break conversational prompts into underlying sub-queries (query fan-out), so matching real user phrasing, search intent, and complete topic entities remains essential for both classic Google rankings and AI citations.",
      },
    ],
  },

  "aitool:ai-keyword-research-tools": {
    metatitle: "9 Best AI Keyword Research Tools (2026 Free & Paid Guide)",
    metadesc:
      "Compare 9 free and paid AI tools for SEO keyword research, intent mapping, and clustering—plus how accurate keyword data is and what to do next.",
    relatedToolSlugs: ["keyword-research-tool", "keyword-clustering-tool", "search-intent-checker"],
    quickAnswer: {
      question: "Can you do keyword research with AI?",
      answer:
        "Yes. AI keyword research tools help you uncover reader questions, classify search intent, and cluster related keywords in minutes. Because AI models cannot see live Google search volume—and most free plans cap daily credits—pair AI ideation with real Google Search Console data before you publish.",
    },
    tools: [
      { slug: "keyword-research-tool", name: "Keyword Research Tool", primary: true },
      { slug: "keyword-clustering-tool", name: "Keyword Grouping Tool" },
      { slug: "search-intent-checker", name: "Keyword Intent Checker" },
    ],
    hubLink: {
      href: "/ai-seo/what-to-do-after-keyword-research",
      label: "Next Step: What to Do After Keyword Research",
    },
    extraFaqs: [
      {
        question: "Why use AI for keyword research instead of doing it manually?",
        answer:
          "AI speeds up the most repetitive parts of keyword research: expanding seed topics into specific reader questions, classifying informational versus commercial search intent across hundreds of terms, and grouping closely related phrases into single-page topic clusters.",
      },
      {
        question: "Is data from AI keyword research tools accurate?",
        answer:
          "Standalone AI chatbots cannot access live Google search volumes, and even paid SEO databases estimate monthly volume from clickstream samples. Treat third-party volume figures as directional comparisons and validate actual impressions, clicks, and rankings in Google Search Console.",
      },
      {
        question: "What should you do after completing AI keyword research?",
        answer:
          "Remove off-intent terms, group related keywords into intent-matched clusters, and map each cluster to either an existing page to refresh or one new URL to create. Then turn the cluster's core reader questions into an outline and track your rankings in Google Search Console.",
      },
    ],
  },

  "seo:ai-vs-traditional-keyword-research": {
    metatitle: "AI vs Traditional Keyword Research: Workflow & Comparison",
    metadesc:
      "Compare AI keyword ideation with traditional SEO research data. Learn what AI can speed up, what metrics you still verify, and how to combine both.",
    relatedToolSlugs: ["keyword-research-tool", "keyword-clustering-tool", "search-intent-checker"],
    quickAnswer: {
      question: "What is the difference between AI and traditional keyword research?",
      answer:
        "AI keyword research excels at fast topic brainstorming, phrasing variations, semantic grouping, and mapping reader tasks. Traditional keyword research relies on search-console and database metrics to verify actual search demand and ranking competition. The strongest SEO workflow uses AI for ideation and clustering, then validates priority topics with real search data.",
    },
    tools: [
      { slug: "keyword-clustering-tool", name: "Keyword Grouping Tool", primary: true },
      { slug: "search-intent-checker", name: "Keyword Intent Checker" },
      { slug: "keyword-research-tool", name: "Keyword Research Tool" },
    ],
    hubLink: {
      href: "/ai-seo/what-to-do-after-keyword-research",
      label: "Next Step: What to Do After Keyword Research",
    },
  },

  "seo:blog-introduction": {
    metatitle: "How to Write a Compelling Blog Introduction With AI",
    metadesc:
      "Write clearer blog introductions using AI prompts, before-and-after examples, and review checks that hook readers without overpromising.",
    relatedToolSlugs: ["article-outline-generator", "readability-checker", "h1-heading-generator"],
    quickAnswer: {
      question: "How can AI help you write a better blog introduction?",
      answer:
        "AI can quickly draft several opening angles—such as a direct answer, a reader problem, or a concise roadmap of what the guide covers. To make the introduction compelling, trim generic throat-clearing sentences, confirm every claim matches your article, and tell readers what they will learn in the first three sentences.",
    },
    tools: [
      { slug: "article-outline-generator", name: "Article Outline Generator", primary: true },
      { slug: "readability-checker", name: "Readability Checker" },
    ],
  },

  "makemoney:ai-infographic-generators": {
    metatitle: "7 Best AI Infographic Generators (2026): Free Tools Tested",
    metadesc:
      "Compare the best free AI infographic generators and ChatGPT prompts to turn blog posts and stats into crisp SVG/PNG visuals, LinkedIn carousels, and Pins.",
    relatedToolSlugs: [
      "blog-to-infographic-generator",
      "data-to-chart-visual-card-maker",
      "blog-to-linkedin-carousel",
      "image-alt-text-generator",
    ],
    quickAnswer: {
      question: "What are the best free AI infographic generators for blog posts and data?",
      answer:
        "The best workflow pairs structured ChatGPT data summarization with a vector infographic studio—such as our free Blog-to-Infographic Generator, Canva Magic Design, Venngage AI, or Piktochart AI—so text stays crisp, brand colors match your site, and every stat is fact-checked before export.",
    },
    tools: [
      { slug: "blog-to-infographic-generator", name: "Free Blog-to-Infographic Studio", primary: true },
      { slug: "data-to-chart-visual-card-maker", name: "Data to Chart Card Maker" },
      { slug: "blog-to-linkedin-carousel", name: "Blog to LinkedIn Carousel" },
    ],
    hubLink: {
      href: "/prompts/infographic-data-visualization-prompts",
      label: "Copy 77 Free Infographic & Data Visualization AI Prompts →",
    },
  },

  "seo:ai-readability-tools": {
    metatitle: "AI Readability Tools & ChatGPT Prompts to Edit Drafts",
    metadesc:
      "Improve AI-written and human drafts with readability tools, ChatGPT editing prompts, and before-and-after examples that keep your meaning intact.",
    relatedToolSlugs: ["readability-checker", "on-page-ai-seo-analyzer", "content-evidence-review"],
    quickAnswer: {
      question: "How do AI readability tools help improve content?",
      answer:
        "Readability tools highlight long, winding sentences, dense paragraphs, and passive phrasing so you can make an article easier to scan. Use AI to suggest simpler phrasing, then review each edit yourself so technical accuracy and nuance are never lost.",
    },
    tools: [
      { slug: "readability-checker", name: "Readability Checker & Improver", primary: true },
      { slug: "on-page-ai-seo-analyzer", name: "On-page AI SEO Analyzer" },
    ],
  },

  "seo:chatgpt-keyword-research": {
    metatitle: "How to Do Keyword Research With ChatGPT (Prompts & Steps)",
    metadesc:
      "Use ChatGPT for keyword brainstorming, subtopic discovery, intent mapping, and clustering—plus see how to verify your list with real search data.",
    relatedToolSlugs: ["keyword-research-tool", "keyword-clustering-tool", "search-intent-checker"],
    quickAnswer: {
      question: "How do you use ChatGPT for SEO keyword research?",
      answer:
        "Use ChatGPT to expand seed topics into reader questions, long-tail phrasing, and intent-based topic clusters. Because language models cannot see live search volumes, export or paste those ideas into a keyword grouping and intent workflow and cross-check with Search Console or a keyword database.",
    },
    tools: [
      { slug: "keyword-research-tool", name: "Keyword Research Tool", primary: true },
      { slug: "keyword-clustering-tool", name: "Keyword Grouping Tool" },
      { slug: "search-intent-checker", name: "Keyword Intent Checker" },
    ],
    hubLink: {
      href: "/ai-seo/what-to-do-after-keyword-research",
      label: "Next Step: What to Do After Keyword Research",
    },
  },

  "makemoney:ai-video-script-generators": {
    metatitle: "AI Video Script Generators & ChatGPT Prompts (2026)",
    metadesc:
      "Turn blog posts and ideas into YouTube, Shorts, and Reels scripts using ChatGPT prompts and AI script tools. Includes templates and pacing checks.",
    relatedToolSlugs: ["short-form-video-script-generator", "blog-to-video-script", "youtube-title-thumbnail-optimizer"],
    quickAnswer: {
      question: "Can AI write video scripts from a blog post or brief?",
      answer:
        "Yes. AI script tools and ChatGPT prompts can structure a hook, timed talking points, visual cues, and a call to action for YouTube videos, Shorts, or Reels. Read the draft out loud to check natural speaking pace and verify every factual statement.",
    },
    tools: [
      { slug: "short-form-video-script-generator", name: "Short-Form Video Script Studio", primary: true },
      { slug: "blog-to-video-script", name: "Blog to Video Script Tool" },
    ],
  },

  "seo:meta-title": {
    metatitle: "How to Write SEO Meta Titles With AI: Examples & Checker",
    metadesc:
      "Write clear, click-worthy SEO title tags with AI prompts and examples. Check title length and pixel width, and avoid common Google title rewrites.",
    relatedToolSlugs: ["meta-title-generator", "serp-rich-result-preview-generator", "h1-heading-generator"],
    quickAnswer: {
      question: "What makes a good SEO meta title?",
      answer:
        "A strong meta title clearly states the page's primary topic, matches search intent, and puts the most important words near the front so they stay visible in Google results (typically around 50-60 characters). Avoid stuffing repeated keywords or promising something the page does not deliver.",
    },
    checker: {
      kind: "length",
      label: "Check your meta title length",
      placeholder: "Paste or type your meta title tag…",
      min: 30,
      max: 60,
      tooShort: "Short title. Add specific topic context or your brand name.",
      good: "Good length for a clear desktop and mobile search snippet.",
      tooLong: "Longer than ~60 characters—Google may truncate the end on some screens.",
    },
    tools: [
      { slug: "meta-title-generator", name: "Meta Title Generator", primary: true },
      { slug: "serp-rich-result-preview-generator", name: "SERP Snippet Preview" },
    ],
  },

  "seo:chatgpt-target-audience-research": {
    metatitle: "AI Target Audience Research: ChatGPT Prompts & Workflow",
    metadesc:
      "Use AI and ChatGPT prompts to organize customer feedback, map buyer questions, and plan content for your target audience without invented demographics.",
    relatedToolSlugs: ["target-audience-research-tool", "search-intent-checker", "seo-content-brief-generator"],
    quickAnswer: {
      question: "How can you use AI for target audience research?",
      answer:
        "Feed real customer questions, support notes, or product details into an AI audience workflow to summarize pain points, buying objections, and search questions by stage. Treat AI personas as hypotheses and ground them in real customer evidence.",
    },
    tools: [
      { slug: "target-audience-research-tool", name: "Target Audience Research Tool", primary: true },
      { slug: "seo-content-brief-generator", name: "SEO Content Brief Generator" },
    ],
  },

  "seo:schema-markup-optimization": {
    metatitle: "Schema Markup Optimization (2026): JSON-LD Guide & Cleanup",
    metadesc:
      "Step-by-step schema markup optimization guide: choose the right JSON-LD for SEO, clean up structured data errors, and validate pages free (no login).",
    relatedToolSlugs: [
      "schema-markup-generator",
      "structured-data-validator",
      "faq-schema-validator",
      "ai-faq-generator",
    ],
    quickAnswer: {
      question: "What is schema markup optimization and how does JSON-LD help SEO?",
      answer:
        "Schema markup optimization structures your page entities—such as Article, FAQPage, Product, or LocalBusiness—using Google's recommended JSON-LD format so search engines and AI systems parse your facts accurately. Always match every schema property to visible page content and validate JSON-LD before publishing.",
    },
    tools: [
      { slug: "schema-markup-generator", name: "Schema Markup Generator", primary: true },
      { slug: "structured-data-validator", name: "Structured Data Validator" },
      { slug: "faq-schema-validator", name: "FAQ Schema Validator" },
    ],
    hubLink: {
      href: "/prompts/technical-seo-audit-schema-prompts",
      label: "Copy 76 Technical SEO & JSON-LD Schema Prompts →",
    },
    extraFaqs: [
      {
        question: "What is schema markup optimization and why use JSON-LD for SEO?",
        answer:
          "Schema markup optimization aligns your structured data with the exact entities and content visible on a page. Google recommends JSON-LD because it sits cleanly inside a script tag without cluttering HTML, making it easier to maintain, validate, and connect via @graph.",
      },
      {
        question: "How do you run a schema markup error cleanup on an existing website?",
        answer:
          "Export invalid items from Google Search Console Enhancements and Google's Rich Results Test, fix missing required properties and malformed JSON brackets, remove duplicate schema blocks injected by overlapping plugins, and confirm every marked-up claim appears visibly on the page.",
      },
      {
        question: "Which structured data types matter most when optimizing website schema?",
        answer:
          "Start with Organization or Person (with verified sameAs profiles), BreadcrumbList, and Article or BlogPosting on editorial pages, then add FAQPage, Product, SoftwareApplication, or LocalBusiness only where matching visible content exists.",
      },
    ],
  },

  "seo:ai-alt-text-generators": {
    metatitle: "AI Image Alt Text Guide: Examples, Prompts & Free Tool",
    metadesc:
      "Write clear, accessible image alt text with AI. See good vs bad alt text examples, learn when to use empty alt attributes, and generate descriptions free.",
    relatedToolSlugs: ["image-alt-text-generator", "on-page-ai-seo-analyzer", "webpage-image-extractor"],
    quickAnswer: {
      question: "How do you write good image alt text with AI?",
      answer:
        "Good alt text describes the information or function an image provides in its surrounding page context, usually in one concise sentence. Use empty alt text (alt=\"\") for purely decorative graphics, and never stuff keywords or invent visual details that are not in the image.",
    },
    checker: {
      kind: "length",
      label: "Check your image alt text length",
      placeholder: "Type or paste your image alt text…",
      min: 15,
      max: 125,
      tooShort: "Very brief. Describe the key visual detail that matters in this section.",
      good: "Concise, screen-reader-friendly description length.",
      tooLong: "Long for alt text. Move extended chart or diagram details into the caption or body text.",
    },
    tools: [
      { slug: "image-alt-text-generator", name: "Image Alt Text Generator", primary: true },
      { slug: "on-page-ai-seo-analyzer", name: "On-page AI SEO Analyzer" },
    ],
    hubLink: {
      href: "/tools/image-alt-text-generator",
      label: "Launch Free AI Image Alt Text Generator →",
    },
    extraFaqs: [
      {
        question: "How long should SEO image alt text be?",
        answer:
          "Aim for one clear sentence under roughly 125 characters that explains what the image communicates in context. If a chart or diagram contains complex numbers, summarize the takeaway in the alt attribute and put full data in the caption or surrounding body text.",
      },
      {
        question: "When should you leave image alt text empty (alt=\"\")?",
        answer:
          "Use an empty alt attribute (alt=\"\") for purely decorative icons, dividers, or background visuals so screen readers skip them cleanly, while always writing descriptive alt text for informative photos, product shots, screenshots, and diagrams.",
      },
    ],
  },

  "seo:what-to-do-after-keyword-research": {
    metatitle: "What to Do After Keyword Research: 10-Step SEO Content Plan",
    metadesc:
      "Learn what to do after keyword research: clean your list, match search intent, cluster keywords, map URLs, write briefs, and track rankings with a real audit.",
    relatedToolSlugs: [
      "keyword-clustering-tool",
      "search-intent-checker",
      "seo-content-brief-generator",
      "keyword-cannibalization-finder",
      "gsc-striking-distance-finder",
      "internal-link-opportunity-finder",
    ],
    quickAnswer: {
      question: "What should you do right after completing keyword research?",
      answer:
        "Clean out irrelevant or outdated terms, verify the search intent behind each query, and group related keywords into clusters around a shared reader task. Next, map each cluster to an existing URL you can improve or a new page to create, build a content brief, write and optimize the page with natural keyword placement and internal links, and measure results in Google Search Console.",
    },
    tools: [
      { slug: "keyword-clustering-tool", name: "Keyword Clustering Tool", primary: true },
      { slug: "search-intent-checker", name: "Search Intent Checker" },
      { slug: "seo-content-brief-generator", name: "SEO Content Brief Generator" },
    ],
    hubLink: {
      href: "/ai-seo/check-google-keyword-rankings",
      label: "Next Step: How to Check Keyword Rankings in Google",
    },
  },

  "seo:check-google-keyword-rankings": {
    metatitle: "How to Check Keyword Rankings in Google (2026 Free Guide)",
    metadesc:
      "Check Google keyword rankings free using Search Console, GA4 + GSC integration, and live SERP checkers—plus turn Positions 8–20 into fast clicks.",
    relatedToolSlugs: [
      "gsc-striking-distance-finder",
      "gsc-ctr-optimizer",
      "keyword-cannibalization-finder",
      "ai-citation-readiness-checker",
      "internal-link-opportunity-finder",
      "serp-rich-result-preview-generator",
    ],
    quickAnswer: {
      question: "How do you check where your website ranks for keywords in Google?",
      answer:
        "For your own website, open Google Search Console → Performance → Search results, enable Average position, and filter the Queries table by country and page. For a live public lookup on any domain, use a depersonalized SERP checker. To turn Positions 8–20 into immediate clicks, upload your Search Console CSV into the free GSC Striking Distance Keyword Finder.",
    },
    tools: [
      { slug: "gsc-striking-distance-finder", name: "GSC Striking Distance Finder", primary: true },
      { slug: "gsc-ctr-optimizer", name: "GSC CTR Optimizer" },
      { slug: "ai-citation-readiness-checker", name: "AI Citation Readiness Checker" },
    ],
    hubLink: {
      href: "/ai-seo/what-to-do-after-keyword-research",
      label: "Companion Guide: What to Do After Keyword Research",
    },
    extraFaqs: [
      {
        question: "How do you check keyword rankings in Google Analytics (GA4)?",
        answer:
          "Google Analytics 4 does not track Google search rankings by itself, so connect it to Google Search Console under Admin → Product Links → Search Console Links. Once linked, publish the Search Console collection in Reports → Library to view organic queries, clicks, impressions, and average Google position inside GA4.",
      },
      {
        question: "Can you check Google keyword rankings for the top 100 or top 1,000 results?",
        answer:
          "In Google Search Console, the Performance report exports up to 1,000 query rows directly from the web UI (and more via the Search Console API or Looker Studio) with each keyword's average position. Most third-party live SERP checkers scan the top 100 results, since positions beyond page 10 rarely earn organic clicks.",
      },
      {
        question: "How do I check Google keyword rankings for a specific country like India or the US?",
        answer:
          "Avoid checking manually in a regular browser because location and search history personalize results. Instead, open Google Search Console → Performance → Search results and add a Country filter (such as India, the United States, or the UK), or use a depersonalized rank checker with the target country and device explicitly selected.",
      },
    ],
  },
};

function slugOf(data) {
  return typeof data?.slug === "string" ? data.slug : data?.slug?.current;
}

function mergeFaqs(existingFaqs, extraFaqs) {
  if (!Array.isArray(extraFaqs) || extraFaqs.length === 0) return existingFaqs;
  const base = Array.isArray(existingFaqs) ? existingFaqs : [];
  const seen = new Set(
    base.map((item) => String(item?.question || "").trim().toLowerCase()).filter(Boolean)
  );
  const additions = extraFaqs.filter((item) => {
    const key = String(item?.question || "").trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...base, ...additions];
}

/**
 * Merge code-defined SEO overrides into a Sanity article document.
 * Safe to call on server (articleData.js) and client (ArticleChildComp.jsx).
 */
const IMAGE_CAPTION_BACKFILLS = {
  "coding:chatgpt-portfolio-website": {
    "6bafcf69d810":
      "Drag and drop your portfolio project folder into Netlify Drop to deploy your HTML, CSS, and JavaScript site live in seconds.",
  },
};

function normalizeArticleImages(data, articleKey) {
  if (!Array.isArray(data?.content)) return data;
  const backfills = IMAGE_CAPTION_BACKFILLS[articleKey];
  let changed = false;
  const nextContent = data.content.map((block) => {
    if (!block || block._type !== "image") return block;
    const cleanedAlt =
      typeof block.alt === "string"
        ? block.alt.replace(/\s+/g, " ").trim()
        : block.alt;
    const backfillCaption = backfills && block._key ? backfills[block._key] : null;
    const needsCaption =
      Boolean(backfillCaption) &&
      !block.imageDescription &&
      !block.imageDescriptionOfBlockImg &&
      !block.caption;
    const needsAltClean = cleanedAlt !== block.alt;
    if (!needsCaption && !needsAltClean) return block;
    changed = true;
    return {
      ...block,
      ...(needsAltClean ? { alt: cleanedAlt } : {}),
      ...(needsCaption ? { caption: backfillCaption } : {}),
    };
  });
  return changed ? { ...data, content: nextContent } : data;
}

export function applySeoOverrides(data, schemaType) {
  if (!data) return data;
  const type = data._type || schemaType;
  const articleKey = `${type}:${slugOf(data)}`;
  const normalizedData = normalizeArticleImages(data, articleKey);
  const override = seoArticleOverrides[articleKey];
  if (!override) return normalizedData;
  const { title, metatitle, metadesc, relatedToolSlugs, extraFaqs, ...enhancement } = override;
  const mergedFaqs = extraFaqs ? mergeFaqs(normalizedData.faqs, extraFaqs) : normalizedData.faqs;
  return {
    ...normalizedData,
    ...(title ? { title } : {}),
    ...(metatitle ? { metatitle } : {}),
    ...(metadesc ? { metadesc } : {}),
    ...(relatedToolSlugs ? { relatedToolSlugs } : {}),
    ...(mergedFaqs ? { faqs: mergedFaqs } : {}),
    seoEnhancement: enhancement,
  };
}
