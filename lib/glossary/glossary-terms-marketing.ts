import type { GlossaryTerm } from "./glossary-types";

/**
 * Categories 1-7: Digital Marketing Strategy, SEO Fundamentals, AI Search (AEO/GEO),
 * Content/E-E-A-T/Schema/CRO, Social/Video/Email, Paid Economics, and Analytics (GSC/GA4).
 * Zero legacy ad-filler; focused strictly on high-signal 2027 practitioner terminology.
 */
export const MARKETING_GLOSSARY_TERMS: GlossaryTerm[] = [
  // =========================================================================
  // 1. DIGITAL MARKETING, BUSINESS & STRATEGY
  // =========================================================================
  {
    slug: "digital-marketing",
    term: "Digital Marketing",
    fullForm: "Digital marketing",
    category: "strategy-business",
    level: "essential",
    meaning:
      "Using online channels, content, search, social platforms, email, and first-party data to attract, convert, and retain customers.",
    whyItMatters:
      "In 2027, strong digital marketing connects search visibility, user experience, measurement, and AI-assisted workflows to real revenue rather than isolated vanity clicks.",
    relatedSlugs: ["icp", "marketing-funnel", "seo", "roi"],
  },
  {
    slug: "b2b",
    term: "B2B",
    fullForm: "Business to Business",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A business model where one company sells software, services, or goods to other organizations rather than individual consumers.",
    whyItMatters:
      "B2B buying journeys typically involve longer evaluation cycles, multiple stakeholders, proof assets (case studies, ROI calculators), and CRM-driven follow-up.",
    relatedSlugs: ["b2c", "icp", "abm", "crm"],
  },
  {
    slug: "b2c",
    term: "B2C",
    fullForm: "Business to Consumer",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A business model where companies market and sell products or services directly to individual end consumers.",
    whyItMatters:
      "B2C growth usually depends on higher purchase velocity, emotional positioning, creator/social discovery, and frictionless mobile conversion.",
    relatedSlugs: ["b2b", "d2c", "aov", "cro"],
  },
  {
    slug: "d2c",
    term: "D2C / DTC",
    fullForm: "Direct to Consumer",
    category: "strategy-business",
    level: "working",
    meaning:
      "A brand model that sells straight to buyers through its own website or app rather than relying primarily on wholesale retailers.",
    whyItMatters:
      "Owning the direct storefront gives brands control over first-party customer data, email/SMS retention, margins, and product storytelling.",
    relatedSlugs: ["b2c", "first-party-data", "ltv", "cac"],
  },
  {
    slug: "gtm",
    term: "GTM (Go-to-Market)",
    fullForm: "Go-to-Market strategy",
    category: "strategy-business",
    level: "working",
    meaning:
      "The coordinated operational plan for bringing a product or feature to customers — aligning target audience, positioning, pricing, channels, and sales motion.",
    whyItMatters:
      "Note the acronym collision: in strategy, GTM means Go-to-Market; in analytics, GTM means Google Tag Manager. Always clarify context.",
    relatedSlugs: ["icp", "positioning", "plg", "google-tag-manager"],
  },
  {
    slug: "icp",
    term: "ICP",
    fullForm: "Ideal Customer Profile",
    category: "strategy-business",
    level: "essential",
    isTop20: true,
    meaning:
      "A clear, evidence-based description of the specific companies or customers who get the highest value from your product and stay profitable longest.",
    whyItMatters:
      "Every keyword choice, landing page headline, and AI prompt stays sharp when anchored to a real ICP instead of generic 'everyone' messaging.",
    practicalStep:
      "Document firmographics, urgent triggers, budget authority, and disqualifiers before generating your next topical map.",
    relatedSlugs: ["buyer-persona", "jtbd", "positioning"],
    internalLink: {
      label: "Target Audience Research Tool",
      href: "/tools/target-audience-research-tool",
      kind: "tool",
    },
  },
  {
    slug: "buyer-persona",
    term: "Buyer Persona",
    fullForm: "Researched buyer profile",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A grounded representation of a key decision-maker or end user, capturing their goals, daily frustrations, objections, and trusted sources.",
    whyItMatters:
      "While an ICP defines the target company, buyer personas define the real humans reading your content and clicking your CTAs.",
    relatedSlugs: ["icp", "jtbd", "uvp"],
    internalLink: {
      label: "Target Audience Research Tool",
      href: "/tools/target-audience-research-tool",
      kind: "tool",
    },
  },
  {
    slug: "jtbd",
    term: "JTBD",
    fullForm: "Jobs to Be Done",
    category: "strategy-business",
    level: "working",
    meaning:
      "A product and marketing framework focused on the specific progress a customer is trying to make in a given situation, rather than demographic labels alone.",
    whyItMatters:
      "JTBD uncovers high-converting search queries and comparison pages built around real buyer situations rather than broad textbook keywords.",
    relatedSlugs: ["icp", "search-intent", "positioning"],
  },
  {
    slug: "uvp",
    term: "UVP",
    fullForm: "Unique Value Proposition",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A concise statement explaining the core outcome a customer gets from your product, who it is for, and why it is better than status-quo alternatives.",
    whyItMatters:
      "Visitors decide within seconds whether a landing page solves their problem; a weak UVP hurts both conversion rate and AI brand summaries.",
    relatedSlugs: ["usp", "positioning", "cro"],
  },
  {
    slug: "usp",
    term: "USP",
    fullForm: "Unique Selling Proposition",
    category: "strategy-business",
    level: "essential",
    meaning:
      "The single sharpest differentiator that separates your offer from direct competitors in the buyer's mind.",
    whyItMatters:
      "In crowded AI-assisted markets where feature checklists look identical, a provable USP gives readers and AI engines a concrete reason to mention you.",
    relatedSlugs: ["uvp", "positioning", "information-gain"],
  },
  {
    slug: "positioning",
    term: "Positioning",
    fullForm: "Brand & product positioning",
    category: "strategy-business",
    level: "essential",
    meaning:
      "The distinct mental category and competitive frame your brand claims in a buyer's mind relative to known alternatives.",
    whyItMatters:
      "Clear positioning guides everything from your H1 and pricing tiers to how LLMs categorize your brand against competitors.",
    relatedSlugs: ["uvp", "icp", "entity-seo"],
  },
  {
    slug: "marketing-funnel",
    term: "Marketing Funnel",
    fullForm: "Customer acquisition & retention funnel",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A structured model tracking how prospects progress from first discovery (awareness) through evaluation (consideration), purchase (conversion), and loyalty.",
    whyItMatters:
      "Mapping content and tools to funnel stages prevents publishing only top-of-funnel explainers with no path to sign-ups or revenue.",
    relatedSlugs: ["tofu", "mofu", "bofu", "cro"],
  },
  {
    slug: "tofu",
    term: "TOFU",
    fullForm: "Top of Funnel",
    category: "strategy-business",
    level: "essential",
    meaning:
      "The awareness stage where prospective buyers are researching a problem, learning terminology, or exploring broad ideas.",
    whyItMatters:
      "Glossaries, educational guides, and free calculators shine at TOFU — but only when they link naturally toward deeper evaluation steps.",
    relatedSlugs: ["mofu", "bofu", "search-intent"],
  },
  {
    slug: "mofu",
    term: "MOFU",
    fullForm: "Middle of Funnel",
    category: "strategy-business",
    level: "essential",
    meaning:
      "The consideration stage where buyers actively compare methodologies, workflows, templates, and vendor categories.",
    whyItMatters:
      "MOFU playbooks, audits, and benchmarks build trust and move informed visitors toward trying your product.",
    relatedSlugs: ["tofu", "bofu", "comparison-page"],
  },
  {
    slug: "bofu",
    term: "BOFU",
    fullForm: "Bottom of Funnel",
    category: "strategy-business",
    level: "essential",
    meaning:
      "The decision stage where high-intent prospects compare specific tools, check pricing, read proof, and evaluate switching risk.",
    whyItMatters:
      "BOFU pages typically have lower search volume than TOFU terms but deliver the highest conversion rate and immediate pipeline value.",
    relatedSlugs: ["mofu", "cro", "cta"],
    internalLink: {
      label: "Comparison Page Generator",
      href: "/tools/comparison-page-generator",
      kind: "tool",
    },
  },
  {
    slug: "aida",
    term: "AIDA",
    fullForm: "Attention, Interest, Desire, Action",
    category: "strategy-business",
    level: "working",
    meaning:
      "A classic persuasion sequence for organizing landing pages, emails, and video scripts from opening hook to final call to action.",
    whyItMatters:
      "Gives beginners a clean copywriting backbone so drafts do not bury the hook or forget to ask for the next step.",
    relatedSlugs: ["cta", "hook", "cro"],
  },
  {
    slug: "cta",
    term: "CTA",
    fullForm: "Call to Action",
    category: "strategy-business",
    level: "essential",
    isTop20: true,
    meaning:
      "An explicit button, link, or prompt inviting a user to take a specific next step such as downloading a PDF, running an audit, or starting a free trial.",
    whyItMatters:
      "Specific, outcome-focused CTAs ('Audit My Homepage Free') consistently outperform vague labels ('Learn More').",
    relatedSlugs: ["cro", "cvr", "key-event"],
  },
  {
    slug: "kpi",
    term: "KPI",
    fullForm: "Key Performance Indicator",
    category: "strategy-business",
    level: "essential",
    meaning:
      "A primary quantifiable metric selected to track progress against an important business or marketing objective.",
    whyItMatters:
      "Separating 3–5 real KPIs (qualified sign-ups, organic pipeline, CAC payback) from dozens of vanity stats keeps teams focused.",
    relatedSlugs: ["okr", "roi", "key-event"],
  },
  {
    slug: "okr",
    term: "OKR",
    fullForm: "Objectives and Key Results",
    category: "strategy-business",
    level: "working",
    meaning:
      "A quarterly goal-setting framework pairing a clear qualitative Objective with 2–4 measurable Key Results.",
    whyItMatters:
      "Aligns SEO, content, product, and growth teams around shared outcomes rather than publishing arbitrary article quotas.",
    relatedSlugs: ["kpi", "gtm", "roi"],
  },
  {
    slug: "roi",
    term: "ROI",
    fullForm: "Return on Investment",
    category: "strategy-business",
    level: "essential",
    meaning:
      "Net financial profit generated by an initiative divided by its total cost, expressed as a percentage or multiple.",
    whyItMatters:
      "Unlike ROAS (which looks only at ad spend), ROI accounts for software, content production, agency fees, and fulfillment costs.",
    relatedSlugs: ["roas", "cac", "ltv"],
    internalLink: {
      label: "SEO ROI Calculator",
      href: "/tools/seo-roi-calculator",
      kind: "tool",
    },
  },
  {
    slug: "plg",
    term: "PLG",
    fullForm: "Product-Led Growth",
    category: "strategy-business",
    level: "working",
    is2027Highlight: true,
    meaning:
      "A go-to-market model where free tools, interactive templates, freemium tiers, or self-serve trials act as the primary engine for acquisition and expansion.",
    whyItMatters:
      "Free browser utilities, ungated calculators, and frictionless Studio trials let buyers experience value before ever speaking to sales.",
    relatedSlugs: ["gtm", "mrr", "churn-rate", "nrr"],
  },
  {
    slug: "mrr",
    term: "MRR / ARR",
    fullForm: "Monthly / Annual Recurring Revenue",
    category: "strategy-business",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Normalized predictable subscription revenue measured monthly (MRR) or annualized across 12 months (ARR = MRR × 12).",
    whyItMatters:
      "Connects marketing channels directly to recurring SaaS health rather than one-off traffic spikes.",
    relatedSlugs: ["churn-rate", "nrr", "ltv", "cac"],
  },
  {
    slug: "churn-rate",
    term: "Churn Rate",
    fullForm: "Customer or revenue cancellation rate",
    category: "strategy-business",
    level: "working",
    is2027Highlight: true,
    meaning:
      "The percentage of paying customers (logo churn) or recurring revenue (revenue churn) lost over a given period.",
    whyItMatters:
      "High churn destroys marketing ROI — acquiring users who cancel after month one signals an ICP, positioning, or onboarding mismatch.",
    relatedSlugs: ["mrr", "nrr", "ltv"],
  },
  {
    slug: "nrr",
    term: "NRR",
    fullForm: "Net Revenue Retention",
    category: "strategy-business",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "The percentage of recurring revenue retained from existing customers over time after accounting for upgrades, downgrades, and cancellations.",
    whyItMatters:
      "NRR above 100% means existing customer expansion outpaces churn — a hallmark of durable SaaS positioning and lifecycle marketing.",
    relatedSlugs: ["mrr", "churn-rate", "ltv"],
  },
  {
    slug: "crm",
    term: "CRM",
    fullForm: "Customer Relationship Management",
    category: "strategy-business",
    level: "essential",
    meaning:
      "Software and operational workflows used to store leads, track deals, manage customer communications, and link marketing touches to closed revenue.",
    whyItMatters:
      "Closing the loop between web analytics and CRM deals proves which keywords and campaigns actually generate paying customers.",
    relatedSlugs: ["cdp", "abm", "attribution"],
  },
  {
    slug: "cdp",
    term: "CDP",
    fullForm: "Customer Data Platform",
    category: "strategy-business",
    level: "advanced",
    meaning:
      "Software infrastructure that unifies behavioral, transactional, and profile data from websites, apps, and CRMs into persistent customer records.",
    whyItMatters:
      "Powers compliant first-party personalization, audience suppression, and accurate lifecycle messaging across channels.",
    relatedSlugs: ["crm", "first-party-data", "gdpr"],
  },
  {
    slug: "abm",
    term: "ABM",
    fullForm: "Account-Based Marketing",
    category: "strategy-business",
    level: "working",
    meaning:
      "A focused B2B strategy where marketing and sales coordinate personalized content, outreach, and campaigns around a named list of high-value target accounts.",
    whyItMatters:
      "Ideal when deal sizes are large and the total addressable list of buyers is small enough to research individually.",
    relatedSlugs: ["b2b", "icp", "crm"],
  },
  {
    slug: "pr",
    term: "PR",
    fullForm: "Public Relations",
    category: "strategy-business",
    level: "working",
    meaning:
      "Earning credible third-party visibility, press coverage, and brand trust through journalists, industry publications, research, and partnerships.",
    whyItMatters:
      "Brand mentions across trusted publications strengthen both human trust and entity authority in traditional and AI search.",
    relatedSlugs: ["digital-pr", "unlinked-brand-mention", "eeat"],
  },

  // =========================================================================
  // 2. SEARCH ENGINES & SEO FUNDAMENTALS
  // =========================================================================
  {
    slug: "seo",
    term: "SEO",
    fullForm: "Search Engine Optimization",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "Improving a website's technical health, content usefulness, and authority so search engines can crawl, understand, and surface pages in organic results.",
    whyItMatters:
      "SEO remains the technical and editorial foundation for both classic Google rankings and AI-generated search citations.",
    practicalStep:
      "Start by ensuring clean server-rendered HTML, clear search intent matching, and zero accidental crawl blocks.",
    relatedSlugs: ["serp", "technical-seo", "on-page-seo", "ai-seo"],
    internalLink: {
      label: "AI SEO Strategy Hub",
      href: "/ai-seo",
      kind: "hub",
    },
  },
  {
    slug: "sem",
    term: "SEM",
    fullForm: "Search Engine Marketing",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Marketing through search engines; most modern teams use SEM for paid search advertising (Google/Bing Ads), though some use it for SEO plus paid search.",
    whyItMatters:
      "Always clarify whether you mean paid search only or combined organic + paid when presenting budgets or forecasts.",
    relatedSlugs: ["seo", "ppc", "serp"],
  },
  {
    slug: "serp",
    term: "SERP",
    fullForm: "Search Engine Results Page",
    category: "seo-fundamentals",
    level: "essential",
    isTop20: true,
    meaning:
      "The full page returned by a search engine for a query — combining organic links, AI Overviews, featured snippets, local packs, videos, People Also Ask, and ads.",
    whyItMatters:
      "Checking the live SERP before writing reveals the exact format, depth, and intent Google already rewards.",
    relatedSlugs: ["search-intent", "ai-overviews", "featured-snippet", "ctr"],
    internalLink: {
      label: "SERP & Rich Result Preview",
      href: "/tools/serp-rich-result-preview-generator",
      kind: "tool",
    },
  },
  {
    slug: "search-query",
    term: "Search Query",
    fullForm: "User search input",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "The exact words, question, or multimodal prompt a person enters into Google, Bing, or an AI search engine.",
    whyItMatters:
      "Marketers target keyword clusters, while real users type messy, conversational queries — studying real Search Console queries exposes gaps.",
    relatedSlugs: ["keyword-research", "search-intent", "query-fan-out"],
  },
  {
    slug: "keyword-research",
    term: "Keyword Research",
    fullForm: "Search demand & language research",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Investigating the real terms, questions, buyer intent, and competitive landscape behind what your target audience searches for.",
    whyItMatters:
      "Prevents publishing content nobody searches for while uncovering realistic, high-intent topics your domain can actually win.",
    practicalStep:
      "Pair seed ideas with live SERP inspection and Search Console data rather than chasing third-party volume numbers blindly.",
    relatedSlugs: ["search-intent", "long-tail-keyword", "topical-map", "kd"],
    internalLink: {
      label: "AI Keyword Research Tool",
      href: "/tools/keyword-research-tool",
      kind: "tool",
    },
  },
  {
    slug: "search-intent",
    term: "Search Intent",
    fullForm: "Underlying user task behind a query",
    category: "seo-fundamentals",
    level: "essential",
    isTop20: true,
    meaning:
      "The real goal a searcher wants to accomplish — informational (learn), commercial (compare), navigational (find a brand), or transactional (buy/use a tool).",
    whyItMatters:
      "Even brilliant copy fails to rank if its format mismatches intent (e.g., publishing a 3,000-word essay when searchers want a free calculator).",
    relatedSlugs: ["serp", "keyword-research", "bofu"],
    internalLink: {
      label: "Search Intent Checker",
      href: "/tools/search-intent-checker",
      kind: "tool",
    },
  },
  {
    slug: "search-volume",
    term: "Search Volume",
    fullForm: "Estimated monthly query volume",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "An estimate of how often a keyword is searched per month in a given country; every SEO tool uses different clickstream models and ranges.",
    whyItMatters:
      "Treat volume as directional rather than exact — many lucrative B2B and emerging AI queries show '0' or low volume in legacy databases.",
    relatedSlugs: ["kd", "long-tail-keyword", "gsc"],
  },
  {
    slug: "kd",
    term: "KD",
    fullForm: "Keyword Difficulty",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "practitioner",
    meaning:
      "A third-party SEO tool score (usually 0–100) estimating how tough it is to break into the top 10 based largely on competitors' backlink profiles.",
    whyItMatters:
      "KD is NOT a Google ranking factor — always inspect the actual SERP to see whether top results are outdated, thin, or mismatched in intent.",
    relatedSlugs: ["search-volume", "serp", "referring-domain"],
  },
  {
    slug: "long-tail-keyword",
    term: "Long-Tail Keyword",
    fullForm: "Specific multi-word search query",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "A more specific, lower-competition query (often 4+ words or a direct question) that reflects sharper user intent than a broad head term.",
    whyItMatters:
      "Smaller and mid-size sites win faster organic traffic and higher conversions by owning clusters of specific long-tail and comparison queries.",
    relatedSlugs: ["keyword-research", "search-intent", "conversational-search"],
  },
  {
    slug: "topical-authority",
    term: "Topical Authority",
    fullForm: "Demonstrated subject-matter depth",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "practitioner",
    meaning:
      "A practical industry concept describing a website's consistent depth, accuracy, internal structure, and earned reputation across a focused subject area.",
    whyItMatters:
      "Not a single official Google score, yet sites that cover one niche thoroughly consistently outperform scattered general blogs.",
    relatedSlugs: ["topical-map", "topic-cluster", "internal-linking"],
    internalLink: {
      label: "94 Topical Authority Prompts",
      href: "/prompts/topic-clustering-topical-authority-prompts",
      kind: "prompt",
    },
  },
  {
    slug: "topical-map",
    term: "Topical Map",
    fullForm: "Structured topic & entity architecture",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "A planned blueprint mapping a site's core pillars, supporting subtopics, related entities, and internal links before drafting individual pages.",
    whyItMatters:
      "Eliminates random blogging and prevents multiple URLs from competing against each other for the same intent.",
    relatedSlugs: ["topic-cluster", "keyword-cannibalization", "pillar-page"],
    internalLink: {
      label: "Topical Map Generator",
      href: "/tools/topical-map-generator",
      kind: "tool",
    },
  },
  {
    slug: "topic-cluster",
    term: "Topic Cluster",
    fullForm: "Hub-and-spoke content group",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "A central pillar page linked bidirectionally with focused supporting pages that each answer a distinct sub-question.",
    whyItMatters:
      "Helps both human visitors and crawlers discover deeper expertise cleanly while distributing internal link equity.",
    relatedSlugs: ["pillar-page", "topical-map", "internal-linking"],
    internalLink: {
      label: "Keyword Clustering Tool",
      href: "/tools/keyword-clustering-tool",
      kind: "tool",
    },
  },
  {
    slug: "keyword-cannibalization",
    term: "Keyword Cannibalization",
    fullForm: "Internal URL intent collision",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "When two or more pages on the same website target the exact same search intent, splitting clicks, internal links, and ranking signals.",
    whyItMatters:
      "Consolidating overlapping pages or defining strict intent boundaries often recovers rankings faster than writing new posts.",
    relatedSlugs: ["canonical", "topical-map", "redirect-301"],
    internalLink: {
      label: "Keyword Cannibalization Finder",
      href: "/tools/keyword-cannibalization-finder",
      kind: "tool",
    },
  },
  {
    slug: "striking-distance-keywords",
    term: "Striking Distance Keywords",
    fullForm: "Positions 4–20 quick-win queries",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Queries where your page already ranks near page one (typically positions 4 through 20 in Google Search Console) with visible impressions.",
    whyItMatters:
      "Refreshing headings, adding missing sub-answers, and improving internal links on striking-distance pages yields faster ROI than starting from zero.",
    relatedSlugs: ["gsc", "content-refresh", "ctr"],
    internalLink: {
      label: "GSC Striking Distance Finder",
      href: "/tools/gsc-striking-distance-finder",
      kind: "tool",
    },
  },
  {
    slug: "entity-seo",
    term: "Entity SEO",
    fullForm: "Entity-focused search optimization",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "Clarifying real-world people, brands, tools, products, and concepts — plus how they relate — using consistent naming, clear context, and linked structured data.",
    whyItMatters:
      "Modern search engines and LLMs resolve meaning through entities and relationships, not isolated keyword string matching.",
    relatedSlugs: ["semantic-search", "knowledge-graph", "json-ld-graph"],
    internalLink: {
      label: "Semantic Entity Gap Analyzer",
      href: "/tools/semantic-entity-gap-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "semantic-search",
    term: "Semantic Search",
    fullForm: "Meaning- and context-aware retrieval",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "Search technology that interprets intent, synonyms, entities, and topical relationships rather than matching literal keyword strings.",
    whyItMatters:
      "Explains why unnatural keyword stuffing hurts readability while thorough, conceptually complete coverage wins.",
    relatedSlugs: ["entity-seo", "embedding", "hybrid-search"],
  },
  {
    slug: "knowledge-graph",
    term: "Knowledge Graph",
    fullForm: "Structured entity-relationship database",
    category: "seo-fundamentals",
    level: "advanced",
    meaning:
      "A machine-readable graph of verified real-world entities (people, companies, places, concepts) and the factual attributes connecting them.",
    whyItMatters:
      "Consistent brand profiles, `sameAs` links, and authoritative third-party mentions help search systems disambiguate your brand reliably.",
    relatedSlugs: ["entity-seo", "json-ld-graph", "author-entity"],
    internalLink: {
      label: "Entity SameAs Finder",
      href: "/tools/entity-sameas-finder",
      kind: "tool",
    },
  },
  {
    slug: "crawling",
    term: "Crawling",
    fullForm: "Automated URL discovery & fetching",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    meaning:
      "The process where search and AI bots follow links or sitemaps and fetch webpage HTML and resources over HTTP.",
    whyItMatters:
      "If a page is blocked in robots.txt, returns 5xx errors, or serves an empty client-side JS shell, crawlers cannot properly read it.",
    relatedSlugs: ["indexing", "robots-txt", "xml-sitemap", "ssr"],
  },
  {
    slug: "indexing",
    term: "Indexing",
    fullForm: "Processing & storing pages in a search index",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    meaning:
      "The stage after crawling where a search engine renders, analyzes, deduplicates, and decides whether to store a page in its searchable index.",
    whyItMatters:
      "Crawled does NOT guarantee indexed — thin, duplicate, noindexed, or poorly linked pages frequently stall in 'Crawled - currently not indexed'.",
    relatedSlugs: ["crawling", "canonical", "noindex", "indexnow"],
  },
  {
    slug: "ranking",
    term: "Ranking",
    fullForm: "Ordering eligible results for a query",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    meaning:
      "How search systems score and order indexed pages for a specific query based on relevance, quality, usability, freshness, and authority signals.",
    whyItMatters:
      "Rankings fluctuate by location, device, personalization, and SERP layout — always pair rank checks with Search Console clicks and conversions.",
    relatedSlugs: ["serp", "gsc", "eeat"],
    internalLink: {
      label: "How to Check Keyword Rankings",
      href: "/ai-seo/check-google-keyword-rankings",
      kind: "guide",
    },
  },
  {
    slug: "crawl-budget",
    term: "Crawl Budget",
    fullForm: "Allocated bot crawl capacity",
    category: "seo-fundamentals",
    level: "advanced",
    termOrigin: "official",
    meaning:
      "The number of URLs a search engine is willing and able to crawl on your site within a timeframe, shaped by server health and URL demand.",
    whyItMatters:
      "Small sites rarely hit crawl-budget limits, whereas large e-commerce, directory, or faceted-filter sites can waste crawls on infinite parameter URLs.",
    relatedSlugs: ["crawling", "robots-txt", "canonical"],
  },
  {
    slug: "robots-txt",
    term: "robots.txt",
    fullForm: "Robots Exclusion Protocol file",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "A plain-text file at a domain's root (`/robots.txt`) that tells compliant crawlers which URL paths they may or may not request.",
    whyItMatters:
      "Crucial caveat: robots.txt controls crawling, NOT guaranteed de-indexing — and AI search crawlers use different tokens from AI training bots.",
    practicalStep:
      "Verify you are not accidentally blocking OAI-SearchBot, Claude-SearchBot, or Googlebot on public marketing pages.",
    relatedSlugs: ["noindex", "ai-crawler", "gptbot-oai-searchbot"],
    internalLink: {
      label: "Robots.txt Generator",
      href: "/tools/robots-txt-generator",
      kind: "tool",
    },
  },
  {
    slug: "xml-sitemap",
    term: "XML Sitemap",
    fullForm: "Extensible Markup Language sitemap",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "A structured XML file listing a site's canonical, indexable URLs (and accurate last-modified dates) to help search engines discover new or updated pages.",
    whyItMatters:
      "Include ONLY clean HTTP 200 canonical URLs — never redirected, noindexed, or 404 pages.",
    relatedSlugs: ["crawling", "canonical", "indexnow"],
    internalLink: {
      label: "Sitemap XML Generator",
      href: "/tools/sitemap-xml-generator",
      kind: "tool",
    },
  },
  {
    slug: "indexnow",
    term: "IndexNow",
    fullForm: "Instant URL-change notification protocol",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "An open protocol allowing websites to ping participating search engines (including Bing, Yandex, and others) immediately when URLs are created, updated, or deleted.",
    whyItMatters:
      "Speeds up discovery across Bing-powered search and AI answer experiences; note that Google does not currently use IndexNow and relies on sitemaps/crawling.",
    relatedSlugs: ["xml-sitemap", "crawling", "indexing"],
    internalLink: {
      label: "IndexNow Key Generator",
      href: "/tools/indexnow-key-generator",
      kind: "tool",
    },
  },
  {
    slug: "canonical",
    term: "Canonical URL",
    fullForm: "rel=canonical preferred URL signal",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "An HTML `<link rel=\"canonical\">` tag or HTTP `Link` header telling search engines which single URL is the primary version among duplicate or near-duplicate variants.",
    whyItMatters:
      "Consolidates ranking signals across UTM-tagged links, pagination, or downloadable PDF twins (which can use HTTP canonical headers back to the HTML page).",
    relatedSlugs: ["noindex", "redirect-301", "keyword-cannibalization"],
  },
  {
    slug: "noindex",
    term: "noindex",
    fullForm: "Robots noindex meta tag or X-Robots-Tag header",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    meaning:
      "An explicit directive instructing compliant search engines NOT to include a page or file in search results.",
    whyItMatters:
      "Use noindex for private dashboards, thin internal search results, and thank-you pages — and remember crawlers must be allowed to crawl the page to see the noindex rule.",
    relatedSlugs: ["robots-txt", "canonical", "indexing"],
  },
  {
    slug: "hreflang",
    term: "hreflang",
    fullForm: "Language & regional alternate annotation",
    category: "seo-fundamentals",
    level: "advanced",
    termOrigin: "standard",
    meaning:
      "HTML link tags, HTTP headers, or sitemap attributes telling search engines which language or country version of a page to serve to each visitor.",
    whyItMatters:
      "Prevents UK, US, Canadian, or translated pages from cannibalizing each other — every hreflang pair must be bidirectional (self-referencing + reciprocal).",
    relatedSlugs: ["canonical", "xml-sitemap", "technical-seo"],
    internalLink: {
      label: "Hreflang Generator",
      href: "/tools/hreflang-generator",
      kind: "tool",
    },
  },
  {
    slug: "redirect-301",
    term: "301 Redirect",
    fullForm: "HTTP 301 Moved Permanently",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "A server status code telling browsers and search engines that a URL has permanently moved to a new destination.",
    whyItMatters:
      "Preserves backlinks and user bookmarks during migrations or URL consolidations — avoid long redirect chains.",
    relatedSlugs: ["redirect-302-307", "redirect-308", "canonical"],
    internalLink: {
      label: "Redirect Rule Generator",
      href: "/tools/redirect-rule-generator",
      kind: "tool",
    },
  },
  {
    slug: "redirect-302-307",
    term: "302 / 307 Redirect",
    fullForm: "HTTP Temporary Redirect status codes",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "standard",
    meaning:
      "HTTP status codes signaling that a redirect is temporary (307 strictly preserves the HTTP request method such as POST).",
    whyItMatters:
      "Use temporary redirects for short promotions or geo-routing tests; leaving a 302 in place permanently can delay canonical consolidation.",
    relatedSlugs: ["redirect-301", "redirect-308", "http"],
  },
  {
    slug: "redirect-308",
    term: "308 Redirect",
    fullForm: "HTTP 308 Permanent Redirect (method-preserving)",
    category: "seo-fundamentals",
    level: "advanced",
    termOrigin: "standard",
    meaning:
      "A permanent redirect similar to 301 that guarantees the client keeps the exact HTTP method and request body when following the redirect.",
    whyItMatters:
      "Common in modern frameworks like Next.js and API gateways where POST endpoints must not be silently downgraded to GET.",
    relatedSlugs: ["redirect-301", "redirect-302-307", "http"],
  },
  {
    slug: "http-200",
    term: "HTTP 200",
    fullForm: "HTTP 200 OK",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "standard",
    meaning:
      "The standard HTTP response confirming a server successfully returned the requested webpage or resource.",
    whyItMatters:
      "Watch out for 'soft 404s' — pages that return HTTP 200 while displaying 'Not Found' text or an empty CSR error screen.",
    relatedSlugs: ["http-404", "http-5xx", "csr"],
  },
  {
    slug: "http-404",
    term: "HTTP 404",
    fullForm: "HTTP 404 Not Found",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "A status code indicating the requested URL does not exist on the server.",
    whyItMatters:
      "Returning 404 for genuinely removed pages with no replacement is normal — just fix broken internal links and redirect pages that earned valuable backlinks.",
    relatedSlugs: ["http-410", "redirect-301", "http-200"],
    internalLink: {
      label: "Broken Link Opportunity Finder",
      href: "/tools/broken-link-opportunity-finder",
      kind: "tool",
    },
  },
  {
    slug: "http-410",
    term: "HTTP 410",
    fullForm: "HTTP 410 Gone",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "standard",
    meaning:
      "An explicit status code signaling a page has been permanently removed on purpose and will not return.",
    whyItMatters:
      "Helps search engines drop retired URLs slightly faster than a standard 404 when there is no suitable redirect target.",
    relatedSlugs: ["http-404", "redirect-301"],
  },
  {
    slug: "http-5xx",
    term: "HTTP 5xx",
    fullForm: "Server Error responses (500, 502, 503, 504)",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "Status codes showing the origin server, worker, or upstream database failed to fulfill a valid request.",
    whyItMatters:
      "Repeated 5xx errors force Googlebot to throttle crawling and can quickly drop pages from search results.",
    relatedSlugs: ["http-200", "crawl-budget", "technical-seo"],
  },
  {
    slug: "technical-seo",
    term: "Technical SEO",
    fullForm: "Site infrastructure & crawl optimization",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Optimizing crawlability, indexability, HTML/SSR rendering, site speed (Core Web Vitals), HTTPS security, redirects, and architecture.",
    whyItMatters:
      "Acts as the plumbing for organic growth — even extraordinary writing underperforms if bots hit broken rendering or slow pages.",
    relatedSlugs: ["on-page-seo", "off-page-seo", "cwv", "ssr"],
    internalLink: {
      label: "72 Technical SEO & Schema Prompts",
      href: "/prompts/technical-seo-audit-schema-prompts",
      kind: "prompt",
    },
  },
  {
    slug: "on-page-seo",
    term: "On-Page SEO",
    fullForm: "Page-level content & HTML optimization",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Optimizing everything visible on a single URL — title tag, meta description, H1–H3 hierarchy, content depth, media alt text, schema, and internal links.",
    whyItMatters:
      "Makes both search relevance and human scannability crystal clear from the very first scroll.",
    relatedSlugs: ["meta-title-description", "h1-hierarchy", "internal-linking", "eeat"],
    internalLink: {
      label: "On-Page AI SEO Analyzer",
      href: "/tools/on-page-ai-seo-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "off-page-seo",
    term: "Off-Page SEO",
    fullForm: "External authority & reputation signals",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Authority-building signals happening outside your own domain — earned backlinks, Digital PR, brand mentions, reviews, and industry citations.",
    whyItMatters:
      "Independent third-party corroboration remains one of the strongest signals differentiating trusted brands from thin AI-generated sites.",
    relatedSlugs: ["backlink", "digital-pr", "referring-domain", "unlinked-brand-mention"],
    internalLink: {
      label: "Competitor Backlink Gap Analyzer",
      href: "/tools/competitor-backlink-gap-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "meta-title-description",
    term: "Meta Title & Description",
    fullForm: "HTML <title> & meta description tags",
    category: "seo-fundamentals",
    level: "essential",
    is2027Highlight: true,
    meaning:
      "The HTML headline (`<title>`) and short summary (`<meta name=\"description\">`) that shape how your page appears in search snippets and browser tabs.",
    whyItMatters:
      "A clear, pixel-checked title tag directly influences both topical relevance and organic click-through rate (CTR).",
    relatedSlugs: ["serp", "ctr", "on-page-seo"],
    internalLink: {
      label: "Meta Title Guide",
      href: "/ai-seo/meta-title",
      kind: "guide",
    },
  },
  {
    slug: "h1-hierarchy",
    term: "H1–H6 Hierarchy",
    fullForm: "Semantic HTML heading structure",
    category: "seo-fundamentals",
    level: "essential",
    is2027Highlight: true,
    meaning:
      "Using one clear `<h1>` for the main page topic followed by logically nested `<h2>` and `<h3>` subheadings without skipping levels for styling.",
    whyItMatters:
      "Clean heading structure helps screen readers, skimming humans, Googlebot, and AI passage extractors parse sections accurately.",
    relatedSlugs: ["on-page-seo", "wcag", "structured-content"],
    internalLink: {
      label: "Heading Structure Analyzer",
      href: "/tools/heading-structure-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "featured-snippet",
    term: "Featured Snippet",
    fullForm: "Position-zero direct SERP extract",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "A highlighted excerpt (paragraph, list, or comparison table) pulled directly from a webpage and displayed prominently near the top of search results.",
    whyItMatters:
      "The exact same crisp 40–60 word direct definitions and clean tables that win featured snippets also improve AI Overview extractability.",
    relatedSlugs: ["serp", "aeo", "ai-overviews"],
    internalLink: {
      label: "Featured Snippet Optimizer",
      href: "/tools/featured-snippet-optimizer",
      kind: "tool",
    },
  },
  {
    slug: "programmatic-seo",
    term: "Programmatic SEO (pSEO)",
    fullForm: "Data-driven templated landing pages at scale",
    category: "seo-fundamentals",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Generating structured collections of useful landing pages (e.g., integrations, calculators, glossaries, or regional benchmarks) from a verified dataset.",
    whyItMatters:
      "Works brilliantly when every page offers genuine unique data or interactive utility; fails catastrophically when used to spin thin doorway copy.",
    relatedSlugs: ["topical-map", "information-gain", "canonical"],
  },
  {
    slug: "internal-linking",
    term: "Internal Linking",
    fullForm: "Hyperlinks connecting pages within one domain",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "Contextual links between pages on the same site that guide visitors to related next steps and help crawlers understand page importance.",
    whyItMatters:
      "Orphan pages with zero internal links struggle to get crawled and ranked — intentional hub-and-spoke linking is one of the highest-leverage free SEO wins.",
    relatedSlugs: ["anchor-text", "topic-cluster", "ia"],
    internalLink: {
      label: "Internal Link Opportunity Finder",
      href: "/tools/internal-link-opportunity-finder",
      kind: "tool",
    },
  },
  {
    slug: "anchor-text",
    term: "Anchor Text",
    fullForm: "Visible clickable link text",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "The highlighted words inside an `<a>` link that tell users and search engines what the destination page is about.",
    whyItMatters:
      "Descriptive anchors ('AI Search Readiness Benchmark') provide far stronger context than generic 'click here' links.",
    relatedSlugs: ["internal-linking", "backlink"],
    internalLink: {
      label: "Anchor Text Analyzer",
      href: "/tools/anchor-text-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "backlink",
    term: "Backlink",
    fullForm: "Inbound external hyperlink",
    category: "seo-fundamentals",
    level: "essential",
    meaning:
      "A link from another website pointing to a page on your domain.",
    whyItMatters:
      "Relevant editorial links from real, authoritative publications carry exponentially more value than thousands of spammy directory links.",
    relatedSlugs: ["referring-domain", "link-earning", "digital-pr"],
    internalLink: {
      label: "Backlink Verification Tool",
      href: "/tools/backlink-verification-tool",
      kind: "tool",
    },
  },
  {
    slug: "referring-domain",
    term: "Referring Domain",
    fullForm: "Unique linking website",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "A distinct external domain that links to your website one or more times.",
    whyItMatters:
      "Earning 10 links from 10 relevant domains generally builds broader trust than 100 sitewide footer links from a single domain.",
    relatedSlugs: ["backlink", "off-page-seo", "kd"],
  },
  {
    slug: "link-earning",
    term: "Link Earning",
    fullForm: "Organic editorial link acquisition",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "Attracting backlinks naturally by publishing original benchmarks, free browser tools, visual diagrams, or authoritative references worth citing.",
    whyItMatters:
      "Far safer and more durable than paid link schemes, and the exact same assets earn AI citations and social shares.",
    relatedSlugs: ["digital-pr", "backlink", "information-gain"],
    internalLink: {
      label: "Digital PR Linkable Asset Planner",
      href: "/tools/digital-pr-linkable-asset-planner",
      kind: "tool",
    },
  },
  {
    slug: "digital-pr",
    term: "Digital PR",
    fullForm: "Digital Public Relations",
    category: "seo-fundamentals",
    level: "working",
    meaning:
      "Combining original data studies, expert commentary, and journalist outreach to earn high-authority editorial coverage, backlinks, and brand mentions.",
    whyItMatters:
      "Simultaneously strengthens traditional SEO authority, brand search demand, and third-party corroboration for AI answer engines.",
    relatedSlugs: ["link-earning", "pr", "unlinked-brand-mention"],
    internalLink: {
      label: "Journalist Pitch Builder",
      href: "/tools/journalist-pitch-builder",
      kind: "tool",
    },
  },
  {
    slug: "unlinked-brand-mention",
    term: "Unlinked Brand Mention",
    fullForm: "External brand citation without a hyperlink",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "When another site, review, or news article names your brand or product without wrapping it in a clickable link.",
    whyItMatters:
      "Contributes to brand entity recognition in AI search — and polite outreach can often convert high-authority mentions into live referral links.",
    relatedSlugs: ["digital-pr", "entity-seo", "ai-visibility"],
    internalLink: {
      label: "Unlinked Brand Mention Checker",
      href: "/tools/unlinked-brand-mention-checker",
      kind: "tool",
    },
  },
  {
    slug: "local-seo-gbp",
    term: "Local SEO & GBP",
    fullForm: "Local Search & Google Business Profile",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Optimizing a physical or service-area business for map packs and location queries through Google Business Profile (GBP), local relevance, distance, and prominence.",
    whyItMatters:
      "Accurate categories, real customer reviews, and consistent business details drive high-intent local calls and visits.",
    relatedSlugs: ["nap-consistency", "serp", "schema-org"],
    internalLink: {
      label: "Google Business Profile Auditor",
      href: "/tools/google-business-profile-auditor",
      kind: "tool",
    },
  },
  {
    slug: "nap-consistency",
    term: "NAP Consistency",
    fullForm: "Name, Address, Phone number consistency",
    category: "seo-fundamentals",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Keeping a local business's exact name, street address, and phone number identical across its website, GBP, and reputable directories.",
    whyItMatters:
      "Conflicting phone numbers or old addresses confuse both customers and local entity resolution algorithms.",
    relatedSlugs: ["local-seo-gbp", "entity-seo"],
    internalLink: {
      label: "NAP Consistency Checker",
      href: "/tools/nap-consistency-checker",
      kind: "tool",
    },
  },
  {
    slug: "eeat",
    term: "E-E-A-T",
    fullForm: "Experience, Expertise, Authoritativeness, Trustworthiness",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "Google's Search Quality Rater Guidelines framework describing what makes content trustworthy — especially first-hand experience, qualified expertise, reputation, and transparency.",
    whyItMatters:
      "E-E-A-T is NOT a single numeric ranking score, yet proving real experience (screenshots, SME quotes, methodology, verifiable authors) is critical in the AI content era.",
    practicalStep:
      "Add real author bios, primary citations, first-hand screenshots, and visible last-verified dates on every flagship page.",
    relatedSlugs: ["ymyl", "first-hand-experience", "claim-verification", "author-entity"],
    internalLink: {
      label: "E-E-A-T Content Auditor",
      href: "/tools/eeat-content-auditor",
      kind: "tool",
    },
  },
  {
    slug: "ymyl",
    term: "YMYL",
    fullForm: "Your Money or Your Life",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "official",
    meaning:
      "Topics that could materially affect a reader's health, financial stability, legal rights, or physical safety.",
    whyItMatters:
      "YMYL content faces the strictest accuracy and trust expectations — never publish unreviewed AI medical, legal, or financial claims.",
    relatedSlugs: ["eeat", "fact-checking", "human-review"],
  },
  {
    slug: "cwv",
    term: "CWV",
    fullForm: "Core Web Vitals",
    category: "seo-fundamentals",
    level: "essential",
    termOrigin: "official",
    meaning:
      "Google's real-user experience metrics tracking loading speed (LCP), interaction responsiveness (INP), and visual layout stability (CLS).",
    whyItMatters:
      "Slow, janky pages lose mobile conversions and weaken page-experience signals.",
    relatedSlugs: ["lcp", "inp", "cls", "technical-seo"],
    internalLink: {
      label: "Core Web Vitals Checker",
      href: "/tools/core-web-vitals-checker",
      kind: "tool",
    },
  },
  {
    slug: "lcp",
    term: "LCP",
    fullForm: "Largest Contentful Paint",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "official",
    meaning:
      "Measures how quickly the main hero image or headline block finishes rendering on screen (good target: ≤ 2.5 seconds).",
    whyItMatters:
      "Optimizing hero images, server TTFB, and critical fonts makes pages feel instant on mobile connections.",
    relatedSlugs: ["cwv", "inp", "cls", "cdn"],
  },
  {
    slug: "inp",
    term: "INP",
    fullForm: "Interaction to Next Paint",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "official",
    meaning:
      "Measures how fast a webpage visually responds after a user clicks, taps, or presses a key across the entire visit (good target: ≤ 200 ms).",
    whyItMatters:
      "Replaced FID in Core Web Vitals — heavy client-side JavaScript bundles and bloated third-party scripts are the #1 cause of poor INP.",
    relatedSlugs: ["cwv", "lcp", "javascript-seo"],
  },
  {
    slug: "cls",
    term: "CLS",
    fullForm: "Cumulative Layout Shift",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "official",
    meaning:
      "Measures unexpected visual jumping of text, buttons, or images while a page loads (good target: ≤ 0.1).",
    whyItMatters:
      "Setting explicit image dimensions and avoiding late-injected top banners stops frustrating mis-clicks.",
    relatedSlugs: ["cwv", "lcp", "ux"],
  },
  {
    slug: "javascript-seo",
    term: "JavaScript SEO",
    fullForm: "Search-friendly JS rendering & hydration",
    category: "seo-fundamentals",
    level: "advanced",
    meaning:
      "Ensuring search engines and AI crawlers can discover links and extract full content even on React, Vue, or Next.js applications.",
    whyItMatters:
      "In our 1,129-site benchmark, 8.7% of homepages hid behind empty CSR JavaScript shells that fast no-JS AI readers could not read.",
    relatedSlugs: ["ssr", "csr", "ssg", "ai-crawler"],
    internalLink: {
      label: "AI Search Readiness Benchmark",
      href: "/case-studies/ai-search-readiness-benchmark",
      kind: "study",
    },
  },
  {
    slug: "mobile-first-indexing",
    term: "Mobile-First Indexing",
    fullForm: "Mobile smartphone-agent primary indexing",
    category: "seo-fundamentals",
    level: "working",
    termOrigin: "official",
    meaning:
      "Google predominantly crawls, indexes, and evaluates the mobile version of your website rather than the desktop layout.",
    whyItMatters:
      "Never hide key text, links, or structured data on mobile viewports while showing them only on desktop.",
    relatedSlugs: ["crawling", "indexing", "cwv"],
  },

  // =========================================================================
  // 3. AI SEARCH, ANSWER ENGINES & GENERATIVE VISIBILITY
  // =========================================================================
  {
    slug: "ai-seo",
    term: "AI SEO",
    fullForm: "AI Search Engine Optimization (umbrella term)",
    category: "ai-search-aeo-geo",
    level: "essential",
    termOrigin: "practitioner",
    meaning:
      "A broad practitioner umbrella covering both (1) using AI responsibly inside SEO workflows and (2) optimizing websites to be discovered and cited in AI-mediated search.",
    whyItMatters:
      "Because 'AI SEO' means two different things to different people, define your scope clearly whenever pitching strategy or evaluating tools.",
    relatedSlugs: ["seo", "aeo", "geo", "ai-overviews"],
    internalLink: {
      label: "What Is AI SEO? 12-Module Guide",
      href: "/ai-seo/what-is-ai-seo",
      kind: "guide",
    },
  },
  {
    slug: "aeo",
    term: "AEO",
    fullForm: "Answer Engine Optimization",
    category: "ai-search-aeo-geo",
    level: "working",
    termOrigin: "practitioner",
    isTop20: true,
    meaning:
      "Practitioner term for structuring concise definitions, tables, entities, and clear headings so direct-answer engines and voice/AI search tools can extract accurate answers.",
    whyItMatters:
      "Not a separate official Google algorithm — it works best as an editorial clarity layer on top of solid technical SEO.",
    practicalStep:
      "Answer the core question directly in the first 1–2 sentences under each heading before expanding into nuance.",
    relatedSlugs: ["geo", "seo", "featured-snippet", "ai-overviews"],
    internalLink: {
      label: "91 AI Search, AEO & GEO Prompts",
      href: "/prompts/ai-search-aeo-geo-visibility-prompts",
      kind: "prompt",
    },
  },
  {
    slug: "geo",
    term: "GEO",
    fullForm: "Generative Engine Optimization",
    category: "ai-search-aeo-geo",
    level: "working",
    termOrigin: "practitioner",
    isTop20: true,
    meaning:
      "A practitioner and research term (introduced at ACM KDD 2024) for improving how accurately and frequently a brand or source is cited inside AI-synthesized answers.",
    whyItMatters:
      "Research and live testing consistently favor verifiable statistics, clear attribution, authoritative third-party mentions, and crawlable HTML over keyword stuffing.",
    relatedSlugs: ["aeo", "llmo", "citation", "grounding"],
    internalLink: {
      label: "AI Citation Readiness Checker",
      href: "/tools/ai-citation-readiness-checker",
      kind: "tool",
    },
  },
  {
    slug: "llmo",
    term: "LLMO",
    fullForm: "Large Language Model Optimization",
    category: "ai-search-aeo-geo",
    level: "watchlist",
    termOrigin: "practitioner",
    meaning:
      "An informal industry label overlapping heavily with GEO and AEO for improving how brands and facts are retrieved or represented by LLM-powered products.",
    whyItMatters:
      "Has no universal industry standard — whenever a vendor sells 'LLMO', inspect the underlying technical, entity, and PR actions.",
    relatedSlugs: ["geo", "aeo", "ai-visibility"],
  },
  {
    slug: "ai-overviews",
    term: "AI Overviews",
    fullForm: "Google AI Overviews",
    category: "ai-search-aeo-geo",
    level: "essential",
    termOrigin: "official",
    meaning:
      "AI-synthesized summary snapshots displayed directly inside Google Search results with inline links to supporting web sources.",
    whyItMatters:
      "Reshapes informational CTR — winning citations requires clear structure, unique evidence, and crawlable HTML that supports query fan-out.",
    relatedSlugs: ["ai-mode", "query-fan-out", "zero-click-search", "gsc-genai-report"],
  },
  {
    slug: "ai-mode",
    term: "AI Mode",
    fullForm: "Google Search AI Mode",
    category: "ai-search-aeo-geo",
    level: "essential",
    termOrigin: "official",
    meaning:
      "Google's conversational, multi-turn AI search experience capable of deeper reasoning, query fan-out, and follow-up exploration with web links.",
    whyItMatters:
      "Rewards pages that answer follow-up edge cases, comparisons, and practical constraints — not just shallow one-line definitions.",
    relatedSlugs: ["ai-overviews", "conversational-search", "gsc-genai-report"],
    internalLink: {
      label: "AI Mode & LLM SEO Tracker",
      href: "/tools/ai-mode-llm-seo-tracker",
      kind: "tool",
    },
  },
  {
    slug: "sge",
    term: "SGE",
    fullForm: "Search Generative Experience (legacy Labs name)",
    category: "ai-search-aeo-geo",
    level: "watchlist",
    termOrigin: "legacy",
    meaning:
      "The earlier Google Search Labs experimental name before Google launched AI Overviews and AI Mode publicly.",
    whyItMatters:
      "Recognize it in older 2023–2024 articles, but use 'AI Overviews' or 'AI Mode' in modern 2027 documentation and client reports.",
    relatedSlugs: ["ai-overviews", "ai-mode"],
  },
  {
    slug: "rag",
    term: "RAG",
    fullForm: "Retrieval-Augmented Generation",
    category: "ai-search-aeo-geo",
    level: "essential",
    isTop20: true,
    meaning:
      "An architecture that searches an external index, web results, or private knowledge vault and feeds the most relevant passages into an LLM right before it writes an answer.",
    whyItMatters:
      "Powers both modern AI search engines (grounding answers in live web pages) and authority-first content tools (grounding drafts in your Brand Knowledge Vault).",
    practicalStep:
      "Structure key facts cleanly near matching headings so retrieval pipelines pull complete, unambiguous passages.",
    relatedSlugs: ["grounding", "hybrid-search", "embedding", "chunking"],
  },
  {
    slug: "query-fan-out",
    term: "Query Fan-Out",
    fullForm: "Multi-subquery search expansion",
    category: "ai-search-aeo-geo",
    level: "working",
    termOrigin: "official",
    meaning:
      "A retrieval technique documented by Google where an AI search system breaks one complex prompt into multiple parallel sub-queries to gather broader supporting evidence.",
    whyItMatters:
      "Explains why comprehensive topic clusters and pages covering adjacent sub-questions earn citations even for prompts you never targeted verbatim.",
    relatedSlugs: ["ai-overviews", "ai-mode", "rag", "topic-cluster"],
  },
  {
    slug: "grounding",
    term: "Grounding",
    fullForm: "Anchoring AI output to verifiable evidence",
    category: "ai-search-aeo-geo",
    level: "essential",
    meaning:
      "Constraining an AI system to generate statements supported by retrieved documents, live search results, or database records instead of relying only on model memory.",
    whyItMatters:
      "Dramatically cuts hallucinations, outdated pricing claims, and fabricated statistics in both search engines and internal marketing tools.",
    relatedSlugs: ["rag", "hallucination", "claim-verification", "citation"],
  },
  {
    slug: "citation",
    term: "AI Citation",
    fullForm: "Linked source reference inside an AI answer",
    category: "ai-search-aeo-geo",
    level: "essential",
    meaning:
      "A clickable link or inline attribution pointing back to a webpage used to support an AI-generated response.",
    whyItMatters:
      "A citation builds visibility and qualified referral clicks — though remember a citation alone does not guarantee every generated sentence matches the source.",
    relatedSlugs: ["source-attribution", "ai-visibility", "geo"],
    internalLink: {
      label: "AI Citation Readiness Checker",
      href: "/tools/ai-citation-readiness-checker",
      kind: "tool",
    },
  },
  {
    slug: "source-attribution",
    term: "Source Attribution",
    fullForm: "Claim-level evidence mapping",
    category: "ai-search-aeo-geo",
    level: "working",
    meaning:
      "Explicitly linking specific facts, numbers, or quotes back to the exact retrieved document or primary research study that supports them.",
    whyItMatters:
      "Pages that cite primary data cleanly and separate facts from opinion are easier for both human editors and AI systems to trust.",
    relatedSlugs: ["citation", "claim-verification", "source-quality"],
  },
  {
    slug: "ai-visibility",
    term: "AI Visibility",
    fullForm: "Brand presence across AI-generated answers",
    category: "ai-search-aeo-geo",
    level: "working",
    termOrigin: "practitioner",
    meaning:
      "How consistently, accurately, and favorably a brand, product, or page appears across AI Overviews, AI Mode, ChatGPT, Claude, and Perplexity answers.",
    whyItMatters:
      "Because AI outputs vary across runs, always measure AI visibility over a repeatable prompt set rather than one-off screenshots.",
    relatedSlugs: ["share-of-ai-voice", "citation", "gsc-genai-report"],
    internalLink: {
      label: "AI Brand Visibility Prompt Generator",
      href: "/tools/ai-brand-visibility-prompt-generator",
      kind: "tool",
    },
  },
  {
    slug: "share-of-ai-voice",
    term: "Share of AI Voice",
    fullForm: "Prompt-set brand mention share",
    category: "ai-search-aeo-geo",
    level: "watchlist",
    termOrigin: "practitioner",
    meaning:
      "A vendor or analyst metric estimating what percentage of answers in a defined prompt panel mention or recommend your brand versus competitors.",
    whyItMatters:
      "Useful directionally for trend tracking, but treat it as methodology-dependent — never as an official industry standard.",
    relatedSlugs: ["ai-visibility", "geo", "llmo"],
  },
  {
    slug: "zero-click-search",
    term: "Zero-Click Search",
    fullForm: "On-SERP answer resolution without a visit",
    category: "ai-search-aeo-geo",
    level: "essential",
    meaning:
      "A search journey where the user gets their answer directly from an AI Overview, featured snippet, knowledge panel, or map pack without clicking through.",
    whyItMatters:
      "Pushes marketers toward deeper workflows, interactive tools, original studies, and free PDFs that give users a clear reason to click and bookmark.",
    relatedSlugs: ["ai-overviews", "ctr", "featured-snippet"],
  },
  {
    slug: "conversational-search",
    term: "Conversational Search",
    fullForm: "Multi-turn context-aware search",
    category: "ai-search-aeo-geo",
    level: "working",
    meaning:
      "Search interfaces that remember earlier turns so users can refine requirements ('now compare options under $20/mo for agencies') naturally.",
    whyItMatters:
      "Favors content with clear constraints, pricing transparency, audience fit, and explicit trade-offs.",
    relatedSlugs: ["ai-mode", "query-fan-out", "search-intent"],
  },
  {
    slug: "multimodal-search",
    term: "Multimodal Search",
    fullForm: "Combined text, image, audio & video search",
    category: "ai-search-aeo-geo",
    level: "working",
    meaning:
      "Search experiences accepting photos, screenshots, spoken questions, or video clips alongside text prompts (e.g., Google Lens + AI Overviews).",
    whyItMatters:
      "Original diagrams, descriptive alt text, clear product photography, and clean transcripts expand discoverability beyond plain text.",
    relatedSlugs: ["multimodal-ai", "vlm", "wcag"],
  },
  {
    slug: "llms-txt",
    term: "llms.txt",
    fullForm: "Proposed Markdown site summary file (/llms.txt)",
    category: "ai-search-aeo-geo",
    level: "watchlist",
    termOrigin: "practitioner",
    meaning:
      "A community proposal for placing a concise `/llms.txt` Markdown index at a site's root to help LLM developer tools and agents quickly locate key documentation.",
    whyItMatters:
      "Important reality check: Google explicitly states it does NOT require or use `llms.txt` for Search, AI Overviews, or AI Mode. It is harmless and helpful for developer docs/agents, not an SEO magic bullet.",
    relatedSlugs: ["robots-txt", "xml-sitemap", "ai-crawler"],
    internalLink: {
      label: "llms.txt Generator",
      href: "/tools/llms-txt-generator",
      kind: "tool",
    },
  },
  {
    slug: "ai-crawler",
    term: "AI Crawler / User Agent",
    fullForm: "Automated AI search & training bots",
    category: "ai-search-aeo-geo",
    level: "working",
    meaning:
      "Named web crawlers operated by AI platforms to fetch pages for live search citations, user-requested browsing, or model training.",
    whyItMatters:
      "Always verify each provider's current user-agent list — blocking search-citation bots by mistake removes your live copy from real-time AI answers.",
    relatedSlugs: ["robots-txt", "gptbot-oai-searchbot", "claudebot-perplexitybot"],
    internalLink: {
      label: "AI Search Readiness Benchmark",
      href: "/case-studies/ai-search-readiness-benchmark",
      kind: "study",
    },
  },
  {
    slug: "gptbot-oai-searchbot",
    term: "GPTBot / OAI-SearchBot",
    fullForm: "OpenAI training vs. search crawler user agents",
    category: "ai-search-aeo-geo",
    level: "advanced",
    termOrigin: "official",
    meaning:
      "OpenAI separates its crawlers by purpose: `GPTBot` crawls for potential model training, while `OAI-SearchBot` and `ChatGPT-User` power live search indexing and on-demand page lookups.",
    whyItMatters:
      "Publishers can block `GPTBot` in `robots.txt` while still allowing `OAI-SearchBot` so their site stays eligible for ChatGPT Search citations.",
    relatedSlugs: ["robots-txt", "ai-crawler", "claudebot-perplexitybot"],
  },
  {
    slug: "claudebot-perplexitybot",
    term: "ClaudeBot / PerplexityBot",
    fullForm: "Anthropic & Perplexity crawler tokens",
    category: "ai-search-aeo-geo",
    level: "advanced",
    termOrigin: "official",
    is2027Highlight: true,
    meaning:
      "Provider-specific user agents — Anthropic separates `ClaudeBot` (training) from `Claude-SearchBot` and `Claude-User`, while Perplexity uses `PerplexityBot` and `Perplexity-User`.",
    whyItMatters:
      "Knowing the split between training bots and live citation bots lets teams set granular `robots.txt` rules without accidentally going dark in AI search.",
    relatedSlugs: ["robots-txt", "gptbot-oai-searchbot", "ai-crawler"],
  },

  // =========================================================================
  // 4. CONTENT STRATEGY, E-E-A-T, SCHEMA & CONVERSION (UX/CRO)
  // =========================================================================
  {
    slug: "content-marketing",
    term: "Content Marketing",
    fullForm: "Strategic educational & authority publishing",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Planning, creating, and distributing genuinely helpful guides, benchmarks, videos, and interactive utilities that earn audience trust and compound demand over time.",
    whyItMatters:
      "When generic drafts are free to generate, differentiated content backed by real workflows and data becomes a durable brand moat.",
    relatedSlugs: ["pillar-page", "information-gain", "eeat"],
  },
  {
    slug: "pillar-page",
    term: "Pillar Page",
    fullForm: "Comprehensive hub guide for a core topic",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "A high-level, deeply structured flagship page that anchors a broad subject and links out to detailed subtopic guides and tools.",
    whyItMatters:
      "Acts as the navigational center of a topic cluster without cannibalizing the narrow intent of its supporting spokes.",
    relatedSlugs: ["topic-cluster", "topical-map", "internal-linking"],
  },
  {
    slug: "comparison-page",
    term: "Comparison Page (X vs. Y)",
    fullForm: "Commercial evaluation & alternatives landing page",
    category: "content-ux-cro",
    level: "working",
    is2027Highlight: true,
    meaning:
      "A structured middle- or bottom-of-funnel page objectively comparing two tools, frameworks, or categories across criteria, pricing, trade-offs, and best-fit use cases.",
    whyItMatters:
      "Captures high-intent buyers right before purchase AND earns frequent citations in conversational AI search comparisons.",
    relatedSlugs: ["mofu", "bofu", "cro", "structured-content"],
    internalLink: {
      label: "Comparison Page Generator",
      href: "/tools/comparison-page-generator",
      kind: "tool",
    },
  },
  {
    slug: "editorial-calendar",
    term: "Editorial Calendar",
    fullForm: "Publishing, refresh & distribution schedule",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "A shared schedule tracking target topics, owners, formats, publish dates, refresh cycles, and social/email distribution assets.",
    whyItMatters:
      "Turns sporadic publishing into a predictable cadence that balances new articles with updating existing winners.",
    relatedSlugs: ["content-brief", "content-refresh", "content-decay"],
  },
  {
    slug: "content-brief",
    term: "Content Brief",
    fullForm: "Pre-writing strategy & evidence blueprint",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "A structured specification defining target audience, search intent, angle, required SME proof, internal links, and key questions before drafting begins.",
    whyItMatters:
      "A tight brief eliminates generic AI fluff and keeps writers, editors, and AI assistants aligned from paragraph one.",
    relatedSlugs: ["search-intent", "information-gain", "sme"],
    internalLink: {
      label: "SEO Content Brief Generator",
      href: "/tools/seo-content-brief-generator",
      kind: "tool",
    },
  },
  {
    slug: "content-decay",
    term: "Content Decay",
    fullForm: "Gradual organic traffic & relevance decline",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "The natural drop in rankings, clicks, or usefulness over time as tools change, competitors publish fresher data, or statistics go stale.",
    whyItMatters:
      "Spotting decay early in Search Console lets you rescue proven URLs instead of watching hard-won traffic erode silently.",
    relatedSlugs: ["content-refresh", "gsc", "striking-distance-keywords"],
    internalLink: {
      label: "Content Decay & Refresh Analyzer",
      href: "/tools/content-decay-refresh-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "content-refresh",
    term: "Content Refresh",
    fullForm: "Substantive editorial & factual update",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Meaningfully updating an existing page with verified new facts, sharper examples, current screenshots, and improved structure — not merely changing the date stamp.",
    whyItMatters:
      "Often produces faster ranking and citation lifts than publishing net-new pages on an unproven URL.",
    relatedSlugs: ["content-decay", "eeat", "fact-checking"],
    internalLink: {
      label: "Content Decay & Refresh Analyzer",
      href: "/tools/content-decay-refresh-analyzer",
      kind: "tool",
    },
  },
  {
    slug: "information-gain",
    term: "Information Gain",
    fullForm: "Net-new value beyond existing search consensus",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "The original data, first-hand observations, nuance, or practical examples a page contributes that readers cannot already find by summarizing the current top 10 results.",
    whyItMatters:
      "The antidote to commodity AI summaries — gives Google, AI engines, and human readers a concrete reason to cite your page specifically.",
    practicalStep:
      "Before drafting, list 2–3 real lessons, examples, or measurements your team has observed that top competitors omit.",
    relatedSlugs: ["first-hand-experience", "sme", "eeat"],
    internalLink: {
      label: "Information Gain Auditor",
      href: "/tools/information-gain-auditor",
      kind: "tool",
    },
  },
  {
    slug: "sme",
    term: "SME",
    fullForm: "Subject Matter Expert",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "A practitioner with genuine hands-on expertise in a domain who contributes authentic insights, edge cases, and technical accuracy.",
    whyItMatters:
      "A 60-second voice or written SME interview injects real-world authority that no standalone LLM prompt can invent.",
    relatedSlugs: ["first-hand-experience", "eeat", "information-gain"],
    internalLink: {
      label: "Authority-First AI Content Writer",
      href: "/ai-content-writer",
      kind: "studio",
    },
  },
  {
    slug: "ugc",
    term: "UGC",
    fullForm: "User-Generated Content",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Authentic reviews, product demos, forum discussions, photos, or testimonials created by real customers and community members.",
    whyItMatters:
      "Builds powerful social proof on landing pages, boosts paid ad performance, and reveals exact buyer language for SEO.",
    relatedSlugs: ["egc", "creator-marketing", "cro"],
    internalLink: {
      label: "UGC Video Prompt Generator",
      href: "/tools/ugc-video-prompt-generator",
      kind: "tool",
    },
  },
  {
    slug: "egc",
    term: "EGC",
    fullForm: "Employee-Generated Content",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "Behind-the-scenes posts, teardown threads, and practical insights published by founders, engineers, and team members under their real profiles.",
    whyItMatters:
      "Personal profiles regularly earn multiples more organic LinkedIn and X reach than faceless company pages.",
    relatedSlugs: ["ugc", "thought-leadership", "author-entity"],
  },
  {
    slug: "aigc",
    term: "AIGC",
    fullForm: "AI-Generated Content",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "Text, visuals, audio, or video substantially produced by generative AI models.",
    whyItMatters:
      "Search engines evaluate quality and usefulness rather than banning AI assistance outright — unedited, unverified AIGC fails because it lacks proof and accuracy.",
    relatedSlugs: ["human-review", "claim-verification", "synthetic-content-disclosure"],
  },
  {
    slug: "thought-leadership",
    term: "Thought Leadership",
    fullForm: "Original point-of-view & category insight",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "Evidence-backed analysis, contrarian observations, or original frameworks that genuinely advance how practitioners think about a problem.",
    whyItMatters:
      "Earns executive shares, newsletter mentions, podcast invites, and natural links that pure how-to articles rarely attract.",
    relatedSlugs: ["information-gain", "egc", "digital-pr"],
  },
  {
    slug: "first-hand-experience",
    term: "First-Hand Experience",
    fullForm: "Direct hands-on testing & practitioner proof",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Knowledge earned by actually building, testing, auditing, or using a tool or process — evidenced through real screenshots, trade-offs, and honest failures.",
    whyItMatters:
      "Represents the first 'E' in Google's E-E-A-T framework and immediately distinguishes authoritative guides from paraphrased rewrites.",
    relatedSlugs: ["eeat", "sme", "information-gain"],
  },
  {
    slug: "fact-checking",
    term: "Fact-Checking",
    fullForm: "Pre-publication accuracy verification",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Cross-checking dates, statistics, pricing, model IDs, and platform rules against primary documentation before hitting publish.",
    whyItMatters:
      "One confidently hallucinated stat or wrong API rule can wreck brand credibility with experienced readers.",
    relatedSlugs: ["claim-verification", "source-quality", "hallucination"],
  },
  {
    slug: "claim-verification",
    term: "Claim Verification",
    fullForm: "Structured claim-to-source audit",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "A systematic pass verifying that every numeric figure, percentage, benchmark, or policy claim in a draft traces back to a named, verified source or internal dataset.",
    whyItMatters:
      "Essential guardrail for AI-assisted drafting — flags unsupported numbers before they reach live articles.",
    relatedSlugs: ["fact-checking", "grounding", "source-attribution"],
    internalLink: {
      label: "Content Evidence & Source Review",
      href: "/tools/content-evidence-review",
      kind: "tool",
    },
  },
  {
    slug: "source-quality",
    term: "Source Quality",
    fullForm: "Primary vs. secondary evidence hierarchy",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Evaluating a citation's authority, methodology, publication date, proximity to the original fact, and potential commercial bias.",
    whyItMatters:
      "Citing official docs, peer-reviewed papers, or primary datasets always beats citing a random blog summarizing another blog.",
    relatedSlugs: ["fact-checking", "claim-verification", "eeat"],
  },
  {
    slug: "structured-content",
    term: "Structured Content",
    fullForm: "Modular, predictable content architecture",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "Organizing copy into consistent headings, summary boxes, comparison tables, FAQs, and typed data fields so both humans and machines parse it effortlessly.",
    whyItMatters:
      "Powers multi-channel reuse (web page + PDF + JSON-LD + social carousels) from one single source of truth.",
    relatedSlugs: ["h1-hierarchy", "schema-org", "json-ld"],
  },
  {
    slug: "schema-org",
    term: "Schema.org",
    fullForm: "Shared structured-data vocabulary",
    category: "content-ux-cro",
    level: "working",
    termOrigin: "standard",
    meaning:
      "An open collaborative vocabulary (Article, FAQPage, Product, DefinedTermSet, Organization, Person) for labeling webpage entities in a machine-readable way.",
    whyItMatters:
      "Clarifies who published a page, what entity it defines, and supports eligible Google rich results — though it does not guarantee display or AI citations.",
    relatedSlugs: ["json-ld", "json-ld-graph", "entity-seo"],
    internalLink: {
      label: "Schema Markup Generator",
      href: "/tools/schema-markup-generator",
      kind: "tool",
    },
  },
  {
    slug: "json-ld",
    term: "JSON-LD",
    fullForm: "JavaScript Object Notation for Linked Data",
    category: "content-ux-cro",
    level: "working",
    termOrigin: "standard",
    meaning:
      "Google's recommended JSON format for embedding Schema.org structured data cleanly inside a `<script type=\"application/ld+json\">` block.",
    whyItMatters:
      "Keeps structured data decoupled from visual HTML layout, making it far easier to validate and maintain without breaking templates.",
    relatedSlugs: ["schema-org", "json-ld-graph", "json"],
    internalLink: {
      label: "Structured Data Validator",
      href: "/tools/structured-data-validator",
      kind: "tool",
    },
  },
  {
    slug: "json-ld-graph",
    term: "JSON-LD @graph",
    fullForm: "Connected entity graph schema pattern",
    category: "content-ux-cro",
    level: "advanced",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "A single JSON-LD `@graph` array connecting `Organization`, `WebSite`, `Person` (author), `WebPage`, `BreadcrumbList`, and `DefinedTermSet` via stable `@id` URIs.",
    whyItMatters:
      "Instead of scattered disconnected schema blocks, `@graph` explicitly proves how your author, organization, research dataset, and page relate.",
    relatedSlugs: ["json-ld", "entity-seo", "author-entity"],
    internalLink: {
      label: "Structured Data Validator",
      href: "/tools/structured-data-validator",
      kind: "tool",
    },
  },
  {
    slug: "article-schema",
    term: "Article Schema",
    fullForm: "Schema.org Article / TechArticle markup",
    category: "content-ux-cro",
    level: "working",
    termOrigin: "standard",
    meaning:
      "Structured data describing an editorial piece's headline, author, publisher, publication date, modified date, and primary image.",
    whyItMatters:
      "Ensure every value in Article schema matches visible page text exactly — never fake modified dates or hidden authors.",
    relatedSlugs: ["json-ld", "author-entity", "schema-org"],
  },
  {
    slug: "author-entity",
    term: "Author Entity",
    fullForm: "Verified writer / founder identity profile",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "A consistently documented real person connected across an author bio page, `Person` schema, `sameAs` links, and published articles.",
    whyItMatters:
      "Strengthens accountability and credibility across both human readers and entity-aware search engines.",
    relatedSlugs: ["eeat", "entity-seo", "json-ld-graph"],
  },
  {
    slug: "sxo",
    term: "SXO",
    fullForm: "Search Experience Optimization",
    category: "content-ux-cro",
    level: "working",
    termOrigin: "practitioner",
    meaning:
      "A practitioner term uniting SEO and UX/CRO — optimizing the complete path from search snippet click through landing-page clarity to task completion.",
    whyItMatters:
      "Reminds teams that winning the click is only half the battle; a cluttered or slow landing page wastes organic visibility.",
    relatedSlugs: ["seo", "ux", "cro"],
  },
  {
    slug: "ux",
    term: "UX",
    fullForm: "User Experience",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "How clear, fast, intuitive, and satisfying a website or product feels from the user's perspective across every interaction.",
    whyItMatters:
      "Strong UX lowers bounce friction, increases tool adoption, and reinforces brand trust.",
    relatedSlugs: ["ui", "cx", "cwv", "wcag"],
  },
  {
    slug: "ui",
    term: "UI",
    fullForm: "User Interface",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "The visible layout, typography, buttons, forms, filters, and interactive controls people touch and click inside a digital product.",
    whyItMatters:
      "Clean hierarchy, readable contrast, and calm spacing make complex tools and long references effortless to scan.",
    relatedSlugs: ["ux", "wcag", "cro"],
  },
  {
    slug: "cx",
    term: "CX",
    fullForm: "Customer Experience",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "The sum of every interaction a customer has with your brand — marketing, onboarding, product usage, billing, support, and renewal.",
    whyItMatters:
      "Broader than UX: great ad copy cannot compensate for confusing billing or unanswered support tickets.",
    relatedSlugs: ["ux", "churn-rate", "crm"],
  },
  {
    slug: "cro",
    term: "CRO",
    fullForm: "Conversion Rate Optimization",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "The disciplined process of using research, analytics, UX fixes, and controlled experiments to increase the percentage of visitors who complete a meaningful goal.",
    whyItMatters:
      "Doubling conversion rate doubles the value of every existing SEO and paid click without spending another dollar on traffic.",
    relatedSlugs: ["cvr", "ab-test", "cta", "ux"],
  },
  {
    slug: "ia",
    term: "IA",
    fullForm: "Information Architecture",
    category: "content-ux-cro",
    level: "working",
    meaning:
      "How navigation menus, URL paths, categories, hubs, and internal links are organized so both people and crawlers find what they need quickly.",
    whyItMatters:
      "Clean IA keeps important pages within 2–3 clicks of the homepage and prevents orphan content.",
    relatedSlugs: ["internal-linking", "topical-map", "ux"],
  },
  {
    slug: "wcag",
    term: "WCAG",
    fullForm: "Web Content Accessibility Guidelines",
    category: "content-ux-cro",
    level: "working",
    termOrigin: "standard",
    meaning:
      "W3C accessibility standards (typically targeting WCAG 2.2 AA) ensuring websites work cleanly with keyboard navigation, screen readers, color contrast, and alt text.",
    whyItMatters:
      "Accessible semantic HTML (proper headings, labels, alt text, ARIA roles) benefits disabled users, mobile readers, and search crawlers simultaneously.",
    relatedSlugs: ["h1-hierarchy", "ux", "ui"],
    internalLink: {
      label: "Image Alt Text Generator",
      href: "/tools/image-alt-text-generator",
      kind: "tool",
    },
  },
  {
    slug: "ab-test",
    term: "A/B Test",
    fullForm: "Controlled split experiment",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "Randomly splitting eligible visitors between Version A (control) and Version B (variant) to measure which change genuinely improves a target metric.",
    whyItMatters:
      "Replaces opinion debates with evidence — just verify you have enough sample size before declaring a winner.",
    relatedSlugs: ["cro", "cvr", "incrementality"],
  },
  {
    slug: "readability",
    term: "Readability",
    fullForm: "Scannability & plain-English clarity",
    category: "content-ux-cro",
    level: "essential",
    meaning:
      "How effortlessly a human can scan and understand copy through short paragraphs, concrete words, active voice, lists, and clear visual hierarchy.",
    whyItMatters:
      "Dense walls of jargon increase pogo-sticking on mobile and bury your key insights.",
    relatedSlugs: ["ux", "structured-content", "h1-hierarchy"],
    internalLink: {
      label: "Readability Checker",
      href: "/tools/readability-checker",
      kind: "tool",
    },
  },

  // =========================================================================
  // 5. SOCIAL MEDIA, VIDEO, EMAIL & COMMUNITY DISTRIBUTION
  // =========================================================================
  {
    slug: "smm",
    term: "SMM",
    fullForm: "Social Media Marketing",
    category: "social-video-email",
    level: "essential",
    meaning:
      "Creating, publishing, and amplifying native content on platforms like LinkedIn, YouTube, X, Instagram, TikTok, Pinterest, Threads, and Bluesky to build demand and trust.",
    whyItMatters:
      "Diversifies acquisition beyond Google alone and feeds direct branded search demand back into SEO.",
    relatedSlugs: ["smo", "creator-marketing", "engagement-rate"],
    internalLink: {
      label: "Blog to Social Posts Generator",
      href: "/tools/blog-to-social-posts",
      kind: "tool",
    },
  },
  {
    slug: "smo",
    term: "SMO",
    fullForm: "Social Media Optimization",
    category: "social-video-email",
    level: "working",
    meaning:
      "Optimizing social bios, Open Graph link previews, pinned featured items, hashtags, and native formats so profiles and posts earn stronger discovery and clicks.",
    whyItMatters:
      "Crisp 1200×630 Open Graph cards and keyword-clear social bios turn casual profile visits into site traffic.",
    relatedSlugs: ["smm", "og-tags", "hook"],
    internalLink: {
      label: "OG & Twitter Preview Generator",
      href: "/tools/og-twitter-preview-generator",
      kind: "tool",
    },
  },
  {
    slug: "og-tags",
    term: "Open Graph (OG) Tags",
    fullForm: "Social link preview metadata (og:title, og:image)",
    category: "social-video-email",
    level: "working",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "HTML `<meta property=\"og:...\">` and Twitter Card tags controlling the headline, description, and preview image displayed when a URL is shared on LinkedIn, X, Facebook, or Slack.",
    whyItMatters:
      "An outdated or blank preview card kills social CTR even when your post copy is strong.",
    relatedSlugs: ["smo", "meta-title-description", "ctr"],
    internalLink: {
      label: "OG & Twitter Preview Generator",
      href: "/tools/og-twitter-preview-generator",
      kind: "tool",
    },
  },
  {
    slug: "social-listening",
    term: "Social Listening",
    fullForm: "Monitoring audience conversations & sentiment",
    category: "social-video-email",
    level: "working",
    meaning:
      "Tracking brand mentions, competitor complaints, niche questions, and recurring terminology across Reddit, LinkedIn, X, YouTube comments, and communities.",
    whyItMatters:
      "Surfaces real buyer objections and net-new content topics weeks before they appear in keyword tools.",
    relatedSlugs: ["smm", "keyword-research", "ugc"],
  },
  {
    slug: "creator-marketing",
    term: "Creator Marketing",
    fullForm: "Partnering with niche domain creators",
    category: "social-video-email",
    level: "working",
    meaning:
      "Collaborating with trusted subject-matter creators (newsletter authors, YouTubers, LinkedIn practitioners) to co-create demos, reviews, or educational resources.",
    whyItMatters:
      "Niche creators with 5,000 deeply engaged practitioners frequently outperform generic broad-reach influencers on B2B conversions.",
    relatedSlugs: ["influencer-marketing", "ugc", "utm"],
  },
  {
    slug: "influencer-marketing",
    term: "Influencer Marketing",
    fullForm: "Audience-trust promotional partnerships",
    category: "social-video-email",
    level: "working",
    meaning:
      "Sponsored or affiliate collaborations with personalities who carry established reach and credibility with a target demographic.",
    whyItMatters:
      "Always evaluate audience fit, real comment quality, and UTM/code attribution rather than follower count alone.",
    relatedSlugs: ["creator-marketing", "reach", "utm"],
  },
  {
    slug: "engagement-rate",
    term: "Engagement Rate",
    fullForm: "Social interactions ratio",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The ratio of meaningful interactions (saves, shares, comments, clicks, likes) divided by reach, impressions, or followers — always state the exact denominator.",
    whyItMatters:
      "Saves, shares, and substantive replies correlate far better with business impact than passive vanity likes.",
    relatedSlugs: ["reach", "impressions", "ga4-engagement-rate"],
  },
  {
    slug: "reach",
    term: "Reach",
    fullForm: "Unique accounts exposed to content",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The count of unique people or accounts who saw a post, video, or ad at least once in a reporting period.",
    whyItMatters:
      "Reach measures audience breadth; compare Reach against Impressions to see how often the same people see your message.",
    relatedSlugs: ["impressions", "frequency", "engagement-rate"],
  },
  {
    slug: "impressions",
    term: "Impressions",
    fullForm: "Total content or search display count",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The total number of times a search listing, social post, or ad was displayed — one person seeing a post three times creates three impressions.",
    whyItMatters:
      "High impressions with low CTR signal a headline, hook, or thumbnail opportunity.",
    relatedSlugs: ["reach", "frequency", "ctr"],
  },
  {
    slug: "frequency",
    term: "Frequency",
    fullForm: "Average exposures per reached person",
    category: "social-video-email",
    level: "working",
    meaning:
      "Impressions divided by Reach over a set time window.",
    whyItMatters:
      "Too low means people forget your offer; too high triggers creative fatigue and wasted paid budget.",
    relatedSlugs: ["reach", "impressions", "creative-fatigue"],
  },
  {
    slug: "watch-time",
    term: "Watch Time",
    fullForm: "Cumulative viewer viewing duration",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The total minutes or hours viewers spend watching a video or channel.",
    whyItMatters:
      "A core satisfaction signal on YouTube and video feeds — longer sustained viewing drives algorithmic recommendations.",
    relatedSlugs: ["avd", "audience-retention", "youtube-seo"],
  },
  {
    slug: "avd",
    term: "AVD",
    fullForm: "Average View Duration",
    category: "social-video-email",
    level: "working",
    meaning:
      "Total watch time divided by total video plays (including replays).",
    whyItMatters:
      "Pairing AVD with the retention graph shows the exact second viewers lose interest so you can tighten future scripts.",
    relatedSlugs: ["watch-time", "audience-retention", "completion-rate"],
  },
  {
    slug: "vtr",
    term: "VTR",
    fullForm: "View-Through Rate",
    category: "social-video-email",
    level: "working",
    meaning:
      "The platform-defined share of impressions or video starts that reach a qualifying view threshold.",
    whyItMatters:
      "Every network defines a 'view' differently (2s, 3s, 30s, or full play) — never compare VTR across platforms without normalizing definitions.",
    relatedSlugs: ["completion-rate", "cpv", "hook"],
  },
  {
    slug: "hook",
    term: "Hook",
    fullForm: "Opening 2-second / 2-line attention opener",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The opening visual, headline, or first two lines engineered to earn attention and set clear curiosity or value immediately.",
    whyItMatters:
      "Most drop-off on LinkedIn posts, YouTube Shorts, Reels, and TikTok happens before second 3 or the 'See more' fold.",
    relatedSlugs: ["audience-retention", "short-form-video", "aida"],
    internalLink: {
      label: "Blog to LinkedIn Carousel",
      href: "/tools/blog-to-linkedin-carousel",
      kind: "tool",
    },
  },
  {
    slug: "audience-retention",
    term: "Audience Retention",
    fullForm: "Viewer drop-off curve over video duration",
    category: "social-video-email",
    level: "essential",
    meaning:
      "The percentage of viewers still watching at each moment of a video from start to finish.",
    whyItMatters:
      "Fixing the first 5 seconds usually improves total video distribution more than obsessing over camera gear.",
    relatedSlugs: ["hook", "watch-time", "avd"],
  },
  {
    slug: "completion-rate",
    term: "Completion Rate",
    fullForm: "Percentage of viewers reaching the end",
    category: "social-video-email",
    level: "working",
    meaning:
      "The proportion of video starts that watch all the way to the closing frame.",
    whyItMatters:
      "A major short-form ranking signal on TikTok, YouTube Shorts, and Instagram Reels.",
    relatedSlugs: ["short-form-video", "audience-retention", "vtr"],
  },
  {
    slug: "youtube-seo",
    term: "YouTube SEO",
    fullForm: "YouTube search & browse discoverability",
    category: "social-video-email",
    level: "working",
    meaning:
      "Optimizing topic selection, titles, thumbnails, chapters, transcripts, and viewer satisfaction so videos rank in YouTube Search, Google video packs, and suggested feeds.",
    whyItMatters:
      "YouTube videos frequently rank inside Google SERPs and get referenced by multimodal AI search tools.",
    relatedSlugs: ["watch-time", "hook", "multimodal-search"],
    internalLink: {
      label: "YouTube Title & Thumbnail Optimizer",
      href: "/tools/youtube-title-thumbnail-optimizer",
      kind: "tool",
    },
  },
  {
    slug: "short-form-video",
    term: "Short-Form Video",
    fullForm: "Vertical 15–90s discovery video",
    category: "social-video-email",
    level: "essential",
    meaning:
      "Concise 9:16 vertical videos tailored for YouTube Shorts, TikTok, and Instagram Reels.",
    whyItMatters:
      "Ideal top-of-funnel discovery format for turning one blog insight or acronym comparison into fast visual education.",
    relatedSlugs: ["hook", "completion-rate", "smm"],
    internalLink: {
      label: "Short-Form Video Script Generator",
      href: "/tools/short-form-video-script-generator",
      kind: "tool",
    },
  },
  {
    slug: "esp",
    term: "ESP",
    fullForm: "Email Service Provider",
    category: "social-video-email",
    level: "working",
    meaning:
      "Software for managing subscriber lists, segmented email broadcasts, automated lifecycle drips, authentication, and delivery analytics.",
    whyItMatters:
      "Email remains an owned audience channel immune to sudden search or social algorithm changes.",
    relatedSlugs: ["email-deliverability", "spf-dkim-dmarc", "open-rate"],
    internalLink: {
      label: "Blog to Newsletter Generator",
      href: "/tools/blog-to-newsletter",
      kind: "tool",
    },
  },
  {
    slug: "email-deliverability",
    term: "Email Deliverability",
    fullForm: "Primary-inbox placement health",
    category: "social-video-email",
    level: "working",
    meaning:
      "The likelihood that sent emails actually reach recipients' primary inboxes rather than landing in spam or bouncing.",
    whyItMatters:
      "Depends on sender reputation, domain authentication (SPF/DKIM/DMARC), low complaint rates, and pruning unengaged subscribers.",
    relatedSlugs: ["spf-dkim-dmarc", "esp", "open-rate"],
  },
  {
    slug: "spf-dkim-dmarc",
    term: "SPF / DKIM / DMARC",
    fullForm: "Email authentication DNS protocols",
    category: "social-video-email",
    level: "working",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "Three DNS security standards working together: SPF authorizes sending servers, DKIM cryptographically signs messages, and DMARC defines policy and reporting against domain spoofing.",
    whyItMatters:
      "Mandatory for modern Gmail, Yahoo, and enterprise inbox placement — missing or broken records send legitimate campaigns straight to spam.",
    practicalStep:
      "Verify all three DNS TXT records exist on your sending domain before scaling newsletters or outbound email.",
    relatedSlugs: ["email-deliverability", "dns", "esp"],
  },
  {
    slug: "open-rate",
    term: "Open Rate",
    fullForm: "Reported email open percentage",
    category: "social-video-email",
    level: "working",
    meaning:
      "The share of delivered emails triggering a tracking pixel load — inflated by Apple Mail Privacy Protection and automated security scanners.",
    whyItMatters:
      "Treat open rate as directional only; judge real email health by click-through rate, replies, conversions, and unsubscribes.",
    relatedSlugs: ["email-deliverability", "ctr", "esp"],
  },

  // =========================================================================
  // 6. PAID MEDIA, PERFORMANCE & CUSTOMER ECONOMICS
  // =========================================================================
  {
    slug: "ppc",
    term: "PPC",
    fullForm: "Pay Per Click",
    category: "paid-economics",
    level: "essential",
    meaning:
      "An online advertising pricing model where advertisers pay a fee only when someone clicks an ad.",
    whyItMatters:
      "Provides immediate testing speed for landing pages and BOFU keywords while organic SEO compounds in the background.",
    relatedSlugs: ["cpc", "sem", "roas"],
  },
  {
    slug: "cpc",
    term: "CPC",
    fullForm: "Cost Per Click",
    category: "paid-economics",
    level: "essential",
    meaning:
      "Total ad spend divided by total clicks received.",
    whyItMatters:
      "A low CPC means nothing if clicks bounce; always evaluate CPC alongside conversion rate and CPA.",
    relatedSlugs: ["ppc", "cpm", "cpa"],
  },
  {
    slug: "cpm",
    term: "CPM",
    fullForm: "Cost Per Mille (1,000 impressions)",
    category: "paid-economics",
    level: "essential",
    meaning:
      "The price paid to deliver 1,000 ad impressions on display, social, or video networks.",
    whyItMatters:
      "Rising CPMs squeeze paid margins — stronger creative hooks and organic content reduce dependence on auctions.",
    relatedSlugs: ["impressions", "cpc", "creative-fatigue"],
  },
  {
    slug: "cpv",
    term: "CPV",
    fullForm: "Cost Per View",
    category: "paid-economics",
    level: "working",
    meaning:
      "Average advertising spend per qualifying video view under a platform's specific billing rule.",
    whyItMatters:
      "Useful for upper-funnel video reach efficiency, provided you verify actual watch-time quality.",
    relatedSlugs: ["vtr", "cpm", "watch-time"],
  },
  {
    slug: "cpa",
    term: "CPA",
    fullForm: "Cost Per Acquisition / Action",
    category: "paid-economics",
    level: "essential",
    meaning:
      "Total campaign cost divided by the number of completed target actions (trial sign-ups, demos, or orders — always specify which action).",
    whyItMatters:
      "Bridges ad clicks directly to business acquisition targets.",
    relatedSlugs: ["cpl", "cac", "cvr"],
  },
  {
    slug: "cpl",
    term: "CPL",
    fullForm: "Cost Per Lead",
    category: "paid-economics",
    level: "essential",
    meaning:
      "Campaign spend divided by generated leads.",
    whyItMatters:
      "Watch lead quality closely — cheap leads that never qualify cost more in sales time than higher-CPL high-intent prospects.",
    relatedSlugs: ["cpa", "cac", "crm"],
  },
  {
    slug: "cps",
    term: "CPS",
    fullForm: "Cost Per Sale",
    category: "paid-economics",
    level: "working",
    meaning:
      "Advertising or affiliate payout cost directly tied to a completed sale.",
    whyItMatters:
      "Common in affiliate and performance partnerships where payouts occur only after verified orders.",
    relatedSlugs: ["cpa", "roas", "aov"],
  },
  {
    slug: "ctr",
    term: "CTR",
    fullForm: "Click-Through Rate",
    category: "paid-economics",
    level: "essential",
    isTop20: true,
    meaning:
      "Clicks divided by impressions, expressed as a percentage — measures how compelling a search result, ad, thumbnail, or email link is.",
    whyItMatters:
      "Context matters: organic SERP CTR varies wildly by ranking position and AI Overview presence, whereas paid ad CTR reflects message-audience fit.",
    relatedSlugs: ["impressions", "meta-title-description", "gsc"],
    internalLink: {
      label: "GSC CTR Optimizer",
      href: "/tools/gsc-ctr-optimizer",
      kind: "tool",
    },
  },
  {
    slug: "cvr",
    term: "CVR",
    fullForm: "Conversion Rate",
    category: "paid-economics",
    level: "essential",
    meaning:
      "The percentage of eligible visits, clicks, or users who complete a defined goal (always specify the denominator: sessions vs. users vs. clicks).",
    whyItMatters:
      "One of the highest-leverage levers in digital marketing — small CVR gains multiply profit across every traffic channel.",
    relatedSlugs: ["cro", "cta", "cpa"],
  },
  {
    slug: "cac",
    term: "CAC",
    fullForm: "Customer Acquisition Cost",
    category: "paid-economics",
    level: "essential",
    isTop20: true,
    meaning:
      "The fully loaded sales and marketing cost required to acquire one new paying customer over a set period.",
    whyItMatters:
      "Sustainable growth requires CAC to stay well below customer lifetime value (LTV) with an acceptable payback window.",
    relatedSlugs: ["ltv", "roi", "mer"],
  },
  {
    slug: "ltv",
    term: "LTV / CLV",
    fullForm: "Lifetime Value / Customer Lifetime Value",
    category: "paid-economics",
    level: "essential",
    meaning:
      "The estimated total gross margin or revenue a single customer generates over their entire relationship with your business.",
    whyItMatters:
      "Knowing LTV (preferably gross-margin adjusted) tells you how much you can profitably invest in CAC and SEO.",
    relatedSlugs: ["cac", "churn-rate", "nrr", "aov"],
  },
  {
    slug: "roas",
    term: "ROAS",
    fullForm: "Return on Ad Spend",
    category: "paid-economics",
    level: "essential",
    meaning:
      "Attributed revenue generated by advertising divided by direct ad spend (e.g., $4 revenue / $1 ad spend = 4.0× ROAS).",
    whyItMatters:
      "ROAS is NOT profit — a 3× ROAS can still lose money if product margins, refunds, shipping, and agency fees are high.",
    relatedSlugs: ["roi", "mer", "attribution"],
  },
  {
    slug: "mer",
    term: "MER",
    fullForm: "Marketing Efficiency Ratio",
    category: "paid-economics",
    level: "working",
    meaning:
      "Total company revenue divided by total blended marketing spend across all channels (document exact inclusions consistently).",
    whyItMatters:
      "Protects teams from over-trusting platform-reported ROAS when multiple channels (SEO, social, email, paid) assist each other.",
    relatedSlugs: ["roas", "mmm", "incrementality"],
  },
  {
    slug: "aov",
    term: "AOV",
    fullForm: "Average Order Value",
    category: "paid-economics",
    level: "working",
    meaning:
      "Total e-commerce or checkout revenue divided by total number of orders.",
    whyItMatters:
      "Raising AOV through bundles or tiered packages increases headroom for profitable acquisition.",
    relatedSlugs: ["ltv", "roas", "cro"],
  },
  {
    slug: "quality-score",
    term: "Quality Score",
    fullForm: "Google Ads diagnostic relevance score",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "A 1–10 Google Ads diagnostic summarizing expected CTR, ad relevance, and landing-page experience compared to other advertisers.",
    whyItMatters:
      "Useful for diagnosing misaligned ad copy or sluggish landing pages, though real profitability (CPA/ROAS) always takes precedence.",
    relatedSlugs: ["ad-rank", "ppc", "cro"],
  },
  {
    slug: "ad-rank",
    term: "Ad Rank",
    fullForm: "Google Ads auction eligibility & placement value",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "Google Ads' real-time auction calculation combining bid, ad/landing-page quality, context, thresholds, and asset impact to determine placement.",
    whyItMatters:
      "Better relevance and landing-page speed can win top ad positions at a lower CPC than a higher-bidding competitor.",
    relatedSlugs: ["quality-score", "ppc", "cpc"],
  },
  {
    slug: "impression-share",
    term: "Impression Share",
    fullForm: "Captured share of eligible ad impressions",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "The percentage of eligible ad impressions your campaign actually received compared to total estimated demand.",
    whyItMatters:
      "Shows whether growth is capped by budget or by bid/rank before you touch targeting.",
    relatedSlugs: ["ad-rank", "impressions", "ppc"],
  },
  {
    slug: "retargeting",
    term: "Retargeting / Remarketing",
    fullForm: "Re-engaging prior visitors & warm audiences",
    category: "paid-economics",
    level: "essential",
    meaning:
      "Serving tailored ads or lifecycle messages to people who previously visited key pages, used a free tool, or abandoned checkout — subject to consent rules.",
    whyItMatters:
      "Most B2B and SaaS buyers need multiple touchpoints before buying; smart frequency caps prevent annoying warm prospects.",
    relatedSlugs: ["frequency", "first-party-data", "cmp"],
  },
  {
    slug: "attribution",
    term: "Marketing Attribution",
    fullForm: "Assigning conversion credit across touchpoints",
    category: "paid-economics",
    level: "essential",
    meaning:
      "The rules or statistical model used to assign credit across the organic searches, social posts, emails, and ads a buyer interacted with before converting.",
    whyItMatters:
      "No single model tells the whole truth — combine directional click attribution with self-reported 'How did you hear about us?' and incrementality checks.",
    relatedSlugs: ["first-touch-attribution", "last-touch-attribution", "mmm", "incrementality"],
  },
  {
    slug: "mmm",
    term: "MMM",
    fullForm: "Marketing Mix Modeling",
    category: "paid-economics",
    level: "advanced",
    meaning:
      "Statistical modeling using aggregate channel spend, seasonality, pricing, and macro factors to estimate each channel's true revenue contribution without user-level tracking cookies.",
    whyItMatters:
      "Privacy-resilient alternative to broken multi-touch cookies for multi-channel budgets.",
    relatedSlugs: ["incrementality", "attribution", "mer"],
  },
  {
    slug: "incrementality",
    term: "Incrementality",
    fullForm: "Causal net-new lift measurement",
    category: "paid-economics",
    level: "advanced",
    meaning:
      "Measuring how many additional conversions or revenue a campaign actually caused beyond what would have occurred anyway.",
    whyItMatters:
      "Exposes channels taking credit for existing branded demand rather than creating net-new buyers.",
    relatedSlugs: ["holdout-test", "mmm", "attribution"],
  },
  {
    slug: "holdout-test",
    term: "Holdout Test",
    fullForm: "Controlled unexposed baseline experiment",
    category: "paid-economics",
    level: "advanced",
    meaning:
      "Intentionally withholding a campaign from a randomized geo or audience control group to measure true incremental lift.",
    whyItMatters:
      "The gold standard for proving whether retargeting or brand search ads actually add net-new sales.",
    relatedSlugs: ["incrementality", "ab-test", "mmm"],
  },
  {
    slug: "creative-fatigue",
    term: "Creative Fatigue",
    fullForm: "Ad performance decay from overexposure",
    category: "paid-economics",
    level: "working",
    meaning:
      "Declining CTR and rising CPA as the same audience repeatedly sees identical ad creative.",
    whyItMatters:
      "Signals it is time to test fresh angles and hooks rather than just tweaking audience bids.",
    relatedSlugs: ["frequency", "ctr", "cpm"],
  },
  {
    slug: "pmax",
    term: "PMax",
    fullForm: "Google Ads Performance Max",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "An automated Google Ads campaign type distributing budget and creative assets across Search, YouTube, Display, Discover, Gmail, and Maps.",
    whyItMatters:
      "Requires clean conversion tracking, strong creative assets, and brand-exclusion hygiene so automation does not chase easy branded clicks.",
    relatedSlugs: ["demand-gen", "ppc", "ga4-conversion"],
  },
  {
    slug: "demand-gen",
    term: "Demand Gen",
    fullForm: "Google Ads Demand Generation campaign",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "Google Ads' visual-first campaign type designed to create new interest across YouTube, Shorts, Discover, and Gmail feeds.",
    whyItMatters:
      "Helps fill upper- and mid-funnel demand where people are not yet actively typing exact search queries.",
    relatedSlugs: ["pmax", "short-form-video", "tofu"],
  },
  {
    slug: "match-types",
    term: "Keyword Match Types",
    fullForm: "Paid search query-matching controls",
    category: "paid-economics",
    level: "working",
    termOrigin: "official",
    meaning:
      "Google Ads settings (Broad, Phrase, Exact) plus negative keywords governing how closely a user's search must match your bidded keyword.",
    whyItMatters:
      "Reviewing the Search Terms report and adding negative keywords stops budgets leaking onto irrelevant queries.",
    relatedSlugs: ["ppc", "search-query", "cpc"],
  },

  // =========================================================================
  // 7. ANALYTICS, TRACKING & MEASUREMENT
  // =========================================================================
  {
    slug: "gsc",
    term: "GSC",
    fullForm: "Google Search Console",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "Google's free first-party platform reporting real Search clicks, impressions, CTR, average position, indexing status, Core Web Vitals, and Generative AI performance.",
    whyItMatters:
      "The single most trustworthy ground-truth data source for SEO — always verify rankings and indexing here before trusting third-party estimates.",
    practicalStep:
      "Export top striking-distance queries (positions 4–20) monthly and optimize pages with high impressions but low CTR.",
    relatedSlugs: ["gsc-genai-report", "striking-distance-keywords", "ga4", "cwv"],
    internalLink: {
      label: "GSC Striking Distance Finder",
      href: "/tools/gsc-striking-distance-finder",
      kind: "tool",
    },
  },
  {
    slug: "gsc-genai-report",
    term: "GSC Generative AI Report",
    fullForm: "Search Console Generative AI performance report",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    is2027Highlight: true,
    meaning:
      "Google Search Console reporting (rolled out globally in 2026) showing clicks, impressions, and CTR from supported Google generative search features like AI Overviews and AI Mode.",
    whyItMatters:
      "Provides official first-party visibility into Google's AI search traffic, though external chatbots (ChatGPT, Claude, Perplexity) require separate tracking.",
    relatedSlugs: ["gsc", "ai-overviews", "ai-mode", "ai-visibility"],
  },
  {
    slug: "ga4",
    term: "GA4",
    fullForm: "Google Analytics 4",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "Google's event-based web and app analytics platform measuring user journeys, engagement, traffic channels, and business key events.",
    whyItMatters:
      "Connects acquisition channels to on-site behavior — and can even be queried safely through Google's documented read-only Analytics MCP server.",
    relatedSlugs: ["key-event", "ga4-event", "google-tag-manager", "mcp"],
  },
  {
    slug: "google-tag-manager",
    term: "GTM (Tag Manager)",
    fullForm: "Google Tag Manager",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    meaning:
      "A tag-management container allowing teams to deploy, test, and govern analytics events, triggers, and pixels without manually editing site code on every change.",
    whyItMatters:
      "Centralizes event hygiene and consent rules — remember to keep scripts lean so tags do not degrade INP speed.",
    relatedSlugs: ["data-layer", "server-side-tagging", "ga4", "gtm"],
  },
  {
    slug: "looker-studio",
    term: "Looker Studio",
    fullForm: "Google Looker Studio",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "A free BI reporting tool that blends GSC, GA4, BigQuery, Sheets, and ad accounts into live visual dashboards.",
    whyItMatters:
      "Replaces static weekly screenshot decks with live, filterable executive reports.",
    relatedSlugs: ["gsc", "ga4", "bigquery"],
    internalLink: {
      label: "Excel SEO Report Generator",
      href: "/tools/excel-seo-report-generator",
      kind: "tool",
    },
  },
  {
    slug: "bigquery",
    term: "BigQuery",
    fullForm: "Google Cloud BigQuery data warehouse",
    category: "analytics-measurement",
    level: "advanced",
    termOrigin: "official",
    meaning:
      "A serverless cloud data warehouse capable of storing raw unsampled GA4 and bulk Search Console exports and querying millions of rows with SQL.",
    whyItMatters:
      "Unlocks long-term historical retention beyond UI limits and custom attribution or cohort analysis.",
    relatedSlugs: ["sql", "ga4", "gsc", "looker-studio"],
  },
  {
    slug: "ga4-event",
    term: "Analytics Event",
    fullForm: "Tracked user interaction or system occurrence",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    meaning:
      "Any discrete action recorded in GA4 — such as `page_view`, `file_download`, `tool_run`, `sign_up`, or `purchase`.",
    whyItMatters:
      "Clean, consistent event naming is the difference between actionable product analytics and unreadable report clutter.",
    relatedSlugs: ["event-parameter", "key-event", "ga4"],
  },
  {
    slug: "event-parameter",
    term: "Event Parameter",
    fullForm: "Contextual metadata attached to an event",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "Key-value details sent alongside an event — such as `file_name`, `plan_tier`, `tool_slug`, or `currency`.",
    whyItMatters:
      "Lets you slice which specific glossary PDF, tool, or landing section actually drove sign-ups.",
    relatedSlugs: ["ga4-event", "data-layer", "ga4"],
  },
  {
    slug: "key-event",
    term: "Key Event",
    fullForm: "GA4 business-critical event",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    meaning:
      "An analytics event toggled as an important business outcome inside GA4 (replacing the older 'GA4 conversion' label).",
    whyItMatters:
      "Clearly distinguishes site-wide business milestones in GA4 from ad-platform bidding conversions in Google Ads.",
    relatedSlugs: ["ga4-conversion", "ga4-event", "cta"],
  },
  {
    slug: "ga4-conversion",
    term: "Conversion (Ads)",
    fullForm: "Ad-platform campaign conversion",
    category: "analytics-measurement",
    level: "essential",
    termOrigin: "official",
    meaning:
      "A valued action configured inside an advertising platform (such as Google Ads or Meta Ads) for campaign reporting and automated bidding.",
    whyItMatters:
      "Always verify deduplication and privacy consent so ad bidding algorithms optimize on genuine outcomes, not inflated button clicks.",
    relatedSlugs: ["key-event", "cpa", "roas"],
  },
  {
    slug: "session",
    term: "Session",
    fullForm: "Bounded analytics visit period",
    category: "analytics-measurement",
    level: "essential",
    meaning:
      "A continuous group of user interactions on a website within a platform's timeout window (30 minutes of inactivity by default in GA4).",
    whyItMatters:
      "Understand whether a report counts users, sessions, or events before calculating conversion rates.",
    relatedSlugs: ["engaged-session", "ga4-active-user", "cvr"],
  },
  {
    slug: "engaged-session",
    term: "Engaged Session",
    fullForm: "GA4 qualified interaction session",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "In GA4, a session that lasts longer than 10 seconds, triggers at least one Key Event, or includes two or more page/screen views.",
    whyItMatters:
      "Far more meaningful for long-form guides and single-page tools than legacy Universal Analytics bounce rate.",
    relatedSlugs: ["ga4-engagement-rate", "bounce-rate", "session"],
  },
  {
    slug: "ga4-engagement-rate",
    term: "GA4 Engagement Rate",
    fullForm: "Percentage of engaged sessions",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "Engaged sessions divided by total sessions in Google Analytics 4.",
    whyItMatters:
      "Helps spot pages where search visitors immediately leave versus pages where readers stay, scroll, and interact.",
    relatedSlugs: ["engaged-session", "bounce-rate", "ga4"],
  },
  {
    slug: "bounce-rate",
    term: "Bounce Rate (GA4)",
    fullForm: "Inverse of GA4 engagement rate",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "The percentage of sessions that were NOT engaged sessions (`100% − Engagement Rate`).",
    whyItMatters:
      "A single-page visit where someone reads your definition for 2 minutes is NOT a bounce in GA4 — making it much fairer for glossaries and calculators.",
    relatedSlugs: ["ga4-engagement-rate", "engaged-session"],
  },
  {
    slug: "ga4-active-user",
    term: "Active User",
    fullForm: "GA4 primary user metric",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "Any distinct user who had an engaged session or triggered a `first_visit` / `first_open` event within the selected date range.",
    whyItMatters:
      "GA4's default 'Users' column shows Active Users, not Total Users — know the distinction when reconciling reports.",
    relatedSlugs: ["engaged-session", "ga4"],
  },
  {
    slug: "source-medium",
    term: "Source / Medium",
    fullForm: "Traffic origin & channel pair",
    category: "analytics-measurement",
    level: "essential",
    meaning:
      "Dimensions identifying where a visit came from (`google`, `linkedin`, `newsletter`) and the acquisition category (`organic`, `cpc`, `email`, `referral`).",
    whyItMatters:
      "Clean lowercase naming prevents fragmented rows like `LinkedIn`, `linkedin.com`, and `LINKEDIN`.",
    relatedSlugs: ["utm", "default-channel-group", "ga4"],
  },
  {
    slug: "default-channel-group",
    term: "Default Channel Group",
    fullForm: "GA4 rule-based traffic categories",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "GA4's built-in taxonomy grouping `source / medium` pairs into readable buckets like Organic Search, Direct, Organic Social, Email, and Paid Search.",
    whyItMatters:
      "Sloppy UTM tags dump social or email campaigns into 'Unassigned' — follow GA4's official channel-grouping rules.",
    relatedSlugs: ["source-medium", "utm", "ga4"],
  },
  {
    slug: "utm",
    term: "UTM Parameters",
    fullForm: "Urchin Tracking Module URL query tags",
    category: "analytics-measurement",
    level: "essential",
    meaning:
      "Standard query parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`) appended to external campaign links so analytics attributes visits accurately.",
    whyItMatters:
      "Essential for measuring LinkedIn, email, PDF, and newsletter promotion — NEVER put UTM tags on internal site links (it breaks session attribution).",
    relatedSlugs: ["source-medium", "default-channel-group", "canonical"],
    internalLink: {
      label: "UTM Link Builder",
      href: "/tools/utm-link-builder",
      kind: "tool",
    },
  },
  {
    slug: "first-touch-attribution",
    term: "First-Touch Attribution",
    fullForm: "Initial discovery credit model",
    category: "analytics-measurement",
    level: "working",
    meaning:
      "An attribution model assigning 100% of conversion credit to the very first tracked touchpoint that introduced the user.",
    whyItMatters:
      "Highlights top-of-funnel demand creators (SEO glossaries, YouTube, LinkedIn) that last-click models undercount.",
    relatedSlugs: ["last-touch-attribution", "attribution", "tofu"],
  },
  {
    slug: "last-touch-attribution",
    term: "Last-Touch Attribution",
    fullForm: "Final interaction credit model",
    category: "analytics-measurement",
    level: "working",
    meaning:
      "An attribution model giving 100% credit to the final non-direct channel right before conversion.",
    whyItMatters:
      "Shows which BOFU assets close deals, but systematically over-credits branded search and email retargeting if read in isolation.",
    relatedSlugs: ["first-touch-attribution", "attribution", "bofu"],
  },
  {
    slug: "cross-domain-measurement",
    term: "Cross-Domain Measurement",
    fullForm: "Multi-domain session & user continuity",
    category: "analytics-measurement",
    level: "advanced",
    meaning:
      "Analytics configuration preserving a visitor's session and campaign source as they move from a marketing site to a separate checkout or app domain.",
    whyItMatters:
      "Prevents checkout providers or subdomains from hijacking attribution as self-referrals.",
    relatedSlugs: ["ga4", "attribution", "session"],
  },
  {
    slug: "data-layer",
    term: "Data Layer",
    fullForm: "Structured JS event object for tagging",
    category: "analytics-measurement",
    level: "advanced",
    meaning:
      "A standardized JavaScript array (`window.dataLayer`) pushing clean page metadata and interaction payloads to Google Tag Manager.",
    whyItMatters:
      "Eliminates fragile CSS-selector scraping that breaks every time a frontend designer changes a button class.",
    relatedSlugs: ["google-tag-manager", "event-parameter", "server-side-tagging"],
  },
  {
    slug: "debugview",
    term: "DebugView",
    fullForm: "GA4 real-time event verification stream",
    category: "analytics-measurement",
    level: "working",
    termOrigin: "official",
    meaning:
      "A built-in GA4 diagnostic screen displaying live events and parameters second-by-second from your test browser.",
    whyItMatters:
      "Never launch a campaign or new Key Event without watching it fire cleanly inside DebugView first.",
    relatedSlugs: ["ga4", "ga4-event", "google-tag-manager"],
  },
  {
    slug: "cmp",
    term: "CMP",
    fullForm: "Consent Management Platform",
    category: "analytics-measurement",
    level: "working",
    meaning:
      "Software that collects, stores, and enforces visitor cookie and privacy consent preferences across tags and scripts.",
    whyItMatters:
      "Required for transparent privacy compliance in the EU/UK and increasingly expected globally.",
    relatedSlugs: ["consent-mode", "gdpr", "first-party-data"],
  },
  {
    slug: "consent-mode",
    term: "Consent Mode",
    fullForm: "Google Consent Mode v2 signal framework",
    category: "analytics-measurement",
    level: "advanced",
    termOrigin: "official",
    meaning:
      "A Google framework adjusting how analytics and ad tags behave based on the consent state communicated by your CMP.",
    whyItMatters:
      "Technical signal plumbing only — it is NOT a substitute for a lawful consent banner and privacy notice.",
    relatedSlugs: ["cmp", "gdpr", "server-side-tagging"],
  },
  {
    slug: "client-side-tagging",
    term: "Client-Side Tagging",
    fullForm: "Browser-executed analytics & pixel scripts",
    category: "analytics-measurement",
    level: "working",
    meaning:
      "Loading analytics and ad tracking tags directly inside the visitor's web browser.",
    whyItMatters:
      "Fast to set up, but excessive client-side tags slow down Core Web Vitals (INP) and expose more data directly to third-party endpoints.",
    relatedSlugs: ["server-side-tagging", "google-tag-manager", "inp"],
  },
  {
    slug: "server-side-tagging",
    term: "Server-Side Tagging",
    fullForm: "First-party server container event routing",
    category: "analytics-measurement",
    level: "advanced",
    meaning:
      "Sending measurement events to a cloud server container you control first, which cleans, strips PII, and forwards approved payloads to downstream tools.",
    whyItMatters:
      "Improves page speed and data governance — while adding hosting cost and strict legal responsibility for what you forward.",
    relatedSlugs: ["client-side-tagging", "first-party-data", "pii"],
  },
  {
    slug: "first-party-data",
    term: "First-Party Data",
    fullForm: "Directly collected owned-channel audience data",
    category: "analytics-measurement",
    level: "essential",
    is2027Highlight: true,
    meaning:
      "Information your brand collects directly from consenting visitors, subscribers, and customers on your own website, app, or CRM.",
    whyItMatters:
      "More accurate, durable, and privacy-compliant than fading third-party ad cookies.",
    relatedSlugs: ["zero-party-data", "cdp", "data-minimization"],
  },
  {
    slug: "zero-party-data",
    term: "Zero-Party Data",
    fullForm: "Intentionally shared customer preference data",
    category: "analytics-measurement",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Information a user explicitly and proactively shares with your brand — such as quiz inputs, onboarding goals, role selections, or 'How did you hear about us?' answers.",
    whyItMatters:
      "Gives crystal-clear personalization and attribution insights with full user transparency.",
    relatedSlugs: ["first-party-data", "attribution", "ux"],
  },
  {
    slug: "data-retention",
    term: "Data Retention",
    fullForm: "Analytics storage & auto-expiry window",
    category: "analytics-measurement",
    level: "working",
    meaning:
      "Platform rules defining how many months user-level or event-level analytics records remain stored before automatic deletion.",
    whyItMatters:
      "GA4 defaults to 2 months for user-level Explorations unless explicitly changed (or exported to BigQuery) — check this on day one.",
    relatedSlugs: ["ga4", "bigquery", "data-minimization"],
  },
  {
    slug: "pii",
    term: "PII",
    fullForm: "Personally Identifiable Information",
    category: "analytics-measurement",
    level: "essential",
    meaning:
      "Any data that can identify a specific individual directly or in combination with other details (emails, full names, phone numbers, exact IPs, account IDs).",
    whyItMatters:
      "Sending PII to GA4 violates Google's terms, and pasting customer PII into consumer AI chats creates serious legal and security exposure.",
    relatedSlugs: ["gdpr", "data-minimization", "shadow-ai"],
    internalLink: {
      label: "Privacy Policy",
      href: "/privacy",
      kind: "hub",
    },
  },
];
