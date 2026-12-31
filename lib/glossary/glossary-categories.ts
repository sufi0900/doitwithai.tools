import type {
  AiStackLayer,
  ComparisonRow,
  CompetencyLevel,
  GlossaryCategoryMeta,
  GlossaryChangelogItem,
  GlossaryFaq,
  GlossarySourceRef,
  ModelFamilySnapshot,
  ModelSelectionFactor,
  RoadmapMilestone,
  SkillLadderRow,
  Trend2027Item,
  WorkSystemStage,
} from "./glossary-types";

export const GLOSSARY_CANONICAL_PATH = "/digital-marketing-ai-glossary";
export const GLOSSARY_CANONICAL_URL = `https://doitwithai.tools${GLOSSARY_CANONICAL_PATH}`;
export const GLOSSARY_PDF_PATH = `${GLOSSARY_CANONICAL_PATH}/pdf`;
export const GLOSSARY_PDF_PUBLIC_FILE =
  "/pdfs/doitwithai-2027-digital-marketing-ai-glossary.pdf";
export const GLOSSARY_PDF_FILENAME =
  "doitwithai-2027-digital-marketing-ai-glossary.pdf";
export const GLOSSARY_LAST_VERIFIED_ISO = "2026-12-31";
export const GLOSSARY_LAST_VERIFIED_LABEL = "December 31, 2026";

export const COMPETENCY_LEVEL_META: Record<
  CompetencyLevel,
  {
    label: string;
    shortLabel: string;
    description: string;
    examples: string;
  }
> = {
  essential: {
    label: "Essential",
    shortLabel: "Essential",
    description:
      "Explain it simply, recognize where it appears, and apply it correctly in everyday marketing and AI work.",
    examples: "SEO, SERP, LLM, GSC, GA4, CTA, API",
  },
  working: {
    label: "Working Knowledge",
    shortLabel: "Working",
    description:
      "Choose when to apply it, interpret outputs accurately, and spot limitations or misleading metrics.",
    examples: "GEO, CRO, RAG, GTM, attribution, context engineering",
  },
  advanced: {
    label: "Advanced",
    shortLabel: "Advanced",
    description:
      "Plan, audit, or troubleshoot an implementation while managing technical risks and trade-offs.",
    examples: "MCP authorization, server-side tagging, vector search, evals",
  },
  watchlist: {
    label: "Watchlist / 2027 Emerging",
    shortLabel: "Watchlist",
    description:
      "Understand the concept and track standards or platform support without overinvesting prematurely.",
    examples: "WebMCP, UCP, AP2, vendor-specific AI visibility labels",
  },
};

export const GLOSSARY_CATEGORIES: GlossaryCategoryMeta[] = [
  {
    id: "strategy-business",
    order: 1,
    shortTitle: "Business & Strategy",
    title: "Digital Marketing, Business & Strategy",
    pillarGroup: "marketing-search",
    summary:
      "Audience clarity, positioning, funnels, SaaS unit economics, and go-to-market terms that connect marketing activity to real business outcomes.",
    coreQuestion:
      "Who is the buyer, what job are they hiring us for, and how does demand turn into revenue?",
  },
  {
    id: "seo-fundamentals",
    order: 2,
    shortTitle: "SEO Fundamentals",
    title: "Search Engines & SEO Fundamentals",
    pillarGroup: "marketing-search",
    summary:
      "How search engines crawl, render, index, and rank pages — from search intent, topical maps, and Core Web Vitals to redirects, canonicals, and Digital PR.",
    coreQuestion:
      "How do search engines discover, interpret, and trust our pages over competing results?",
  },
  {
    id: "ai-search-aeo-geo",
    order: 3,
    shortTitle: "AI Search (AEO/GEO)",
    title: "AI Search, Answer Engines & Generative Visibility",
    pillarGroup: "marketing-search",
    summary:
      "Modern AI search vocabulary — AI Overviews, AI Mode, RAG, query fan-out, grounding, citations, AI crawlers, and honest distinctions between practitioner labels and official search rules.",
    coreQuestion:
      "How do generative search engines retrieve, ground, and cite our expertise accurately?",
    editorialNote:
      "Labels such as AEO, GEO, and LLMO are widely used practitioner shorthand, not separate official Google ranking systems. Core technical SEO and source quality remain foundational.",
  },
  {
    id: "content-ux-cro",
    order: 4,
    shortTitle: "Content, Schema & CRO",
    title: "Content Strategy, E-E-A-T, Schema & Conversion (UX/CRO)",
    pillarGroup: "marketing-search",
    summary:
      "Editorial authority, first-hand proof, claim verification, structured data (@graph JSON-LD), accessibility, and conversion optimization that turn visits into action.",
    coreQuestion:
      "Does the page deliver original value, prove trustworthiness, and guide visitors effortlessly?",
  },
  {
    id: "social-video-email",
    order: 5,
    shortTitle: "Social, Video & Email",
    title: "Social Media, Video, Email & Community Distribution",
    pillarGroup: "growth-analytics",
    summary:
      "Platform-native reach, short-form and YouTube retention metrics, creator/UGC systems, and modern email authentication (SPF, DKIM, DMARC) for reliable inbox delivery.",
    coreQuestion:
      "How do we distribute expertise beyond search and earn durable attention on owned and social channels?",
  },
  {
    id: "paid-economics",
    order: 6,
    shortTitle: "Paid & Economics",
    title: "Paid Media, Performance & Customer Economics",
    pillarGroup: "growth-analytics",
    summary:
      "Pricing models (CPC, CPM, CPA), efficiency ratios (ROAS, MER), acquisition vs. lifetime value (CAC, LTV), and modern causal measurement (MMM, incrementality, holdouts).",
    coreQuestion:
      "What does attention actually cost, and is our spend generating incremental profit?",
  },
  {
    id: "analytics-measurement",
    order: 7,
    shortTitle: "Analytics (GSC/GA4)",
    title: "Analytics, Tracking & Measurement",
    pillarGroup: "growth-analytics",
    summary:
      "Google Search Console (including Generative AI performance reporting), GA4 events and key events, GTM data layers, server-side tagging, UTMs, and first-party measurement hygiene.",
    coreQuestion:
      "What changed, why did it change, and can we trust the data behind our next decision?",
  },
  {
    id: "ai-llm-foundations",
    order: 8,
    shortTitle: "AI & LLM Foundations",
    title: "AI, Machine Learning & LLM Foundations",
    pillarGroup: "ai-builder",
    summary:
      "Plain-English AI literacy for marketers: LLMs vs. SLMs, GPT vs. ChatGPT, tokens, context windows, embeddings, prompt caching, structured outputs, reasoning models, and hallucinations.",
    coreQuestion:
      "How do modern foundation models actually work, where do they fail, and how do we evaluate them?",
  },
  {
    id: "chatbots-rag-agents",
    order: 9,
    shortTitle: "RAG, Agents & MCP",
    title: "Chatbots, RAG, AI Agents & Interoperability",
    pillarGroup: "ai-builder",
    summary:
      "The building blocks of real AI workflows: chatbots vs. workflows vs. autonomous agents, tool calling, context engineering, HITL approvals, evals, prompt injection defense, MCP, A2A, UCP, and WebMCP.",
    coreQuestion:
      "How do we connect models to live data and tools safely without handing over unchecked autonomy?",
  },
  {
    id: "apis-web-builder",
    order: 10,
    shortTitle: "APIs & Builder Tech",
    title: "APIs, Web Technology & Builder Vocabulary",
    pillarGroup: "ai-builder",
    summary:
      "Essential web and integration fluency — APIs, REST, webhooks, OAuth 2.1, SSR vs. CSR, JSON, Git, serverless, rate limits, and secrets management — so marketers can collaborate with engineers and ship prototypes safely.",
    coreQuestion:
      "How do modern web apps, integrations, and AI-assisted prototypes connect and run reliably?",
  },
  {
    id: "privacy-governance",
    order: 11,
    shortTitle: "Privacy & Governance",
    title: "Privacy, Governance, Safety & Content Provenance",
    pillarGroup: "ai-builder",
    summary:
      "Responsible AI marketing essentials: GDPR, CCPA/CPRA, EU AI Act literacy milestones, C2PA Content Credentials, Shadow AI governance, data minimization, red teaming, and human review.",
    coreQuestion:
      "How do we protect user data, respect copyright and regulations, and keep AI outputs trustworthy?",
    editorialNote:
      "Educational glossary definitions only — not legal or regulatory advice. Verify obligations with qualified counsel for your jurisdiction.",
  },
];

export const WORK_SYSTEM_STAGES: WorkSystemStage[] = [
  {
    stage: "1. Understand the Market",
    coreQuestions:
      "Who is the buyer? What problem are they solving? Why choose us?",
    keyAreas: "ICP, JTBD, persona, positioning, UVP, market research, funnel",
  },
  {
    stage: "2. Earn Discovery",
    coreQuestions:
      "How do people find us across traditional Google Search and AI answers?",
    keyAreas:
      "SEO, technical SEO, AEO/GEO, entities, search intent, Digital PR, local SEO",
  },
  {
    stage: "3. Create Useful Experiences",
    coreQuestions:
      "Does the page answer the real task with proof and zero friction?",
    keyAreas:
      "Content strategy, E-E-A-T, SME proof, UX, SXO, WCAG accessibility, IA",
  },
  {
    stage: "4. Distribute Demand",
    coreQuestions:
      "Where should the message travel beyond search, and in what native format?",
    keyAreas:
      "SMM, paid media, email (SPF/DKIM/DMARC), video, creator/UGC, repurposing",
  },
  {
    stage: "5. Convert & Retain",
    coreQuestions:
      "Do visitors take meaningful actions and stay profitable long-term?",
    keyAreas: "CRO, CTA, PLG, CRM, lifecycle email, onboarding, retention, NRR",
  },
  {
    stage: "6. Measure & Improve",
    coreQuestions:
      "What actually drove impact, what is noise, and what ships next?",
    keyAreas:
      "GSC, GA4 key events, GTM, attribution, A/B tests, incrementality, CAC, LTV",
  },
  {
    stage: "7. Build With AI Safely",
    coreQuestions:
      "Which repeatable tasks can AI workflows assist with human oversight?",
    keyAreas:
      "LLMs, RAG, APIs, MCP, agents, evals, guardrails, permissions, human review",
  },
];

export const CAMPAIGN_WALKTHROUGH_STEPS: Array<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: "01",
    title: "Define Buyer & Positioning",
    detail:
      "Use ICP and JTBD interviews to pin down one urgent pain point and a differentiated value proposition.",
  },
  {
    step: "02",
    title: "Map Search Intent & Format",
    detail:
      "Run keyword research and intent analysis to decide whether users need a guide, comparison, landing page, or free interactive tool.",
  },
  {
    step: "03",
    title: "Publish Evidence-Backed Content",
    detail:
      "Apply technical SEO, clean HTML/SSR, AEO/GEO-aware clarity, and real SME examples — never fabricated metrics or invented case studies.",
  },
  {
    step: "04",
    title: "Distribute Across Owned & Social Channels",
    detail:
      "Repurpose the core asset into platform-native LinkedIn carousels, short-form video, email newsletters, and Digital PR pitches with clean UTMs.",
  },
  {
    step: "05",
    title: "Track Meaningful Key Events",
    detail:
      "Measure sign-ups, PDF downloads, tool runs, or purchases in GA4 (Key Events) and GSC (including Generative AI performance reporting).",
  },
  {
    step: "06",
    title: "Optimize Conversion & Unit Economics",
    detail:
      "Run structured CRO improvements and judge channel health using CAC, LTV, payback period, ROAS, or blended MER.",
  },
  {
    step: "07",
    title: "Scale Repeatable Ops With Bounded AI",
    detail:
      "Use RAG-grounded AI workflows or MCP-connected assistants for research triage, brief drafting, and QA checks — keeping human approval before publishing or spending.",
  },
];

export const MODEL_FAMILIES_SNAPSHOT: ModelFamilySnapshot[] = [
  {
    provider: "OpenAI",
    family: "GPT-6 Family",
    models: "GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna (+ realtime voice & image models)",
    marketerTakeaway:
      "GPT is the model family; ChatGPT is the consumer/team app. Pick tiers by reasoning depth, latency, tool calling, and per-token cost.",
    statusNote:
      "Official API catalog listed GPT-6.3 Astra as flagship for complex reasoning and coding as of Dec 31, 2026; tool support is version-specific.",
    deployment: "Hosted API",
  },
  {
    provider: "Google",
    family: "Gemini Family",
    models: "Gemini 4 Carbon, Gemini 4 Argon, Gemini 3.8 Flash, Gemini 3.8 Live, Gemini 3.5 Flash-Lite",
    marketerTakeaway:
      "Covers frontier multimodal reasoning, fast high-throughput Flash tiers, and real-time voice/video workflows. Verify API availability separately from consumer apps.",
    statusNote:
      "Gemini 4 Carbon announced Oct 28, 2026; Argon rolled out as a restricted trusted-defender release. Confirm Vertex AI / Gemini API availability.",
    deployment: "Hosted API",
  },
  {
    provider: "Anthropic",
    family: "Claude 5 Family",
    models: "Claude Opus 5.6, Claude Sonnet 5.6, Claude Fable 5.2, Claude Haiku 5.5",
    marketerTakeaway:
      "Opus, Sonnet, and Haiku represent distinct capability, latency, and budget tiers. Always benchmark on your own briefs and eval rubric.",
    statusNote:
      "Opus 5.6 and Sonnet 5.6 released Dec 21, 2026 and marked active in official Anthropic documentation.",
    deployment: "Hosted API",
  },
  {
    provider: "Meta",
    family: "Muse Family",
    models: "Muse Wonder, Muse Wonder Full, Muse Spark 1.3, Muse Spark Open, Muse Ember",
    marketerTakeaway:
      "Meta's public lineup expanded beyond Llama alone into specialized multimodal and open-weight tiers. Check exact licensing before commercial deployment.",
    statusNote:
      "Muse Wonder introduced Oct 12, 2026; Muse Spark Open published as an open-weight release. Verify current deployment terms.",
    deployment: "Hosted + Open-Weight",
  },
  {
    provider: "DeepSeek",
    family: "DeepSeek V4 Family",
    models: "DeepSeek V4.1-Flash-1214 (API alias: deepseek-flash)",
    marketerTakeaway:
      "Watch API changelogs closely for cost-efficient coding, tool-calling, and search workflows; note that floating API aliases can silently point to newer snapshots.",
    statusNote:
      "Official API changelog dated Dec 14, 2026; Search API added image search support on Dec 25, 2026.",
    deployment: "Hosted + Open-Weight",
  },
  {
    provider: "Alibaba",
    family: "Qwen4 Family",
    models: "Qwen4-35B-A3B & Qwen4 multimodal series",
    marketerTakeaway:
      "Strong reference point for open-weight MoE (Mixture of Experts) efficiency, multilingual marketing tasks, and self-hosted privacy control.",
    statusNote:
      "Qwen4-35B-A3B released Dec 4, 2026; review Hugging Face model cards for exact license and inference specs.",
    deployment: "Open-Weight + Cloud",
  },
  {
    provider: "Mistral",
    family: "Mistral 5 Family",
    models: "Mistral 5 Nano, Mistral 5 Flash",
    marketerTakeaway:
      "Built for fast, compact agentic tasks and EU-friendly open-weight deployments. Evaluate active parameters, throughput, and memory footprint together.",
    statusNote:
      "Public preview and open-weight releases announced Dec 17, 2026.",
    deployment: "Hosted + Open-Weight",
  },
  {
    provider: "Z.ai",
    family: "GLM Family",
    models: "GLM-5.4",
    marketerTakeaway:
      "Notable coding and agentic model family accessible directly and via partner clouds; check context limits, tool schemas, and regional data policies.",
    statusNote:
      "GLM-5.4 announced in early December 2026 across Z.ai and partner clouds.",
    deployment: "Hosted + Open-Weight",
  },
  {
    provider: "xAI",
    family: "Grok Family",
    models: "Grok 4.7 (Grok 5 reported in limited beta on Dec 31, 2026)",
    marketerTakeaway:
      "Confirm exact production model IDs from xAI's SDK docs before building automations; never assume reported closed-beta releases are generally available.",
    statusNote:
      "Grok 4.7 listed in official xAI SDK IDs; Dec 31 Grok 5 beta was a limited-beta report, not general API availability.",
    deployment: "Hosted API",
  },
  {
    provider: "Amazon",
    family: "Amazon Nova Family",
    models: "Nova 2.5 Sonic, Nova 2 series",
    marketerTakeaway:
      "Relevant for enterprise voice agents and managed workflows running inside AWS Bedrock with AWS IAM and regional compliance controls.",
    statusNote:
      "Nova 2.5 Sonic general availability announced Oct 5, 2026; regional availability varies on AWS.",
    deployment: "Hosted API",
  },
];

export const MODEL_SELECTION_FACTORS: ModelSelectionFactor[] = [
  {
    factor: "Task Fit",
    question:
      "Does it excel on your exact job — research synthesis, long-form writing, structured extraction, code, vision, or voice?",
  },
  {
    factor: "Quality & Reliability",
    question:
      "Does it pass repeatable evals on your real brand prompts, datasets, and required JSON/Markdown formats?",
  },
  {
    factor: "Context & Output Limits",
    question:
      "Can it hold your brand vault, competitor notes, and full draft without dropping middle instructions?",
  },
  {
    factor: "Tools & Integrations",
    question:
      "Does it reliably support function calling, structured outputs, web search, vision, or remote MCP servers?",
  },
  {
    factor: "Latency & Throughput",
    question:
      "Is time-to-first-token fast enough for live user-facing tools or high-volume batch operations?",
  },
  {
    factor: "Total Unit Cost",
    question:
      "What is the real cost after input tokens, output tokens, prompt caching, retries, and tool-call loops?",
  },
  {
    factor: "Privacy & Data Controls",
    question:
      "Is input data excluded from model training by default, retained transiently, and processed in approved regions?",
  },
  {
    factor: "Licensing & Deployment",
    question:
      "Is it hosted API, open-weight, or permissive open-source? What hardware or cloud hosting does it require?",
  },
  {
    factor: "Model Lifecycle",
    question:
      "Can a pinned version be retired or silently aliased? How will you detect quality regressions on upgrades?",
  },
];

export const AI_STACK_LAYERS: AiStackLayer[] = [
  {
    step: 1,
    layer: "User Interface (Chatbot / App)",
    explanation: "Where the human types, speaks, uploads files, or clicks a button.",
    example: "ChatGPT web app, Studio editor, or website support widget.",
  },
  {
    step: 2,
    layer: "System Instructions & Context",
    explanation:
      "Role rules, Brand DNA, formatting constraints, and active conversation history.",
    example: "System prompt: cite only verified Brand Vault facts; never invent stats.",
  },
  {
    step: 3,
    layer: "Foundation Model (LLM / VLM)",
    explanation:
      "The language or multimodal engine that interprets context and predicts the next text or tool call.",
    example: "GPT-6, Gemini 3.8/4, Claude 5.6, Qwen4, or Mistral 5.",
  },
  {
    step: 4,
    layer: "Retrieval / RAG (Optional)",
    explanation:
      "Searches approved documents or databases and injects only relevant passages into context.",
    example: "Pulling your current pricing table or case-study figures from a Knowledge Vault.",
  },
  {
    step: 5,
    layer: "Tools, APIs & MCP (Optional)",
    explanation:
      "The model requests a structured function call; application code executes the API/MCP action safely.",
    example: "Querying GA4 via MCP, inspecting live HTML, or saving a WordPress draft.",
  },
  {
    step: 6,
    layer: "Workflow / Agent Orchestration",
    explanation:
      "Multi-step logic that plans, tracks state, retries errors, or delegates to specialized subagents.",
    example: "Research SERP gaps → draft outline → verify numeric claims → package social posts.",
  },
  {
    step: 7,
    layer: "Guardrails, Evals & Human Review",
    explanation:
      "Permissions, prompt-injection filters, audit traces, and human sign-off before external action.",
    example: "Agent creates a WordPress draft; a human editor approves before clicking Publish.",
  },
];

export const MODEL_VS_AGENT_DISTINCTIONS: ComparisonRow[] = [
  {
    concept: "LLM (Large Language Model)",
    mentalModel: "The reasoning & language engine",
    role: "Processes tokens and predicts text or tool calls; has no native browser, inbox, or memory unless wrapped in software.",
    status: "Core Layer",
  },
  {
    concept: "GPT vs. ChatGPT",
    mentalModel: "Engine vs. consumer product",
    role: "GPT stands for Generative Pre-trained Transformer (model family). ChatGPT is OpenAI's conversational product name (Chat + GPT), not a separate technical acronym.",
    status: "Common Mix-Up",
  },
  {
    concept: "Chatbot / AI Assistant",
    mentalModel: "Conversational user interface",
    role: "Wraps an LLM (and optionally search/files) in a chat window so humans can ask questions, brainstorm, or draft step by step.",
    status: "Interface",
  },
  {
    concept: "RAG (Retrieval-Augmented Generation)",
    mentalModel: "Open-book reference lookup",
    role: "Retrieves verified passages from your docs, URLs, or database right before generation so answers stay grounded in current evidence.",
    status: "Grounding Pattern",
  },
  {
    concept: "AI Workflow",
    mentalModel: "Deterministic assembly line",
    role: "A predefined sequence of AI and code steps with explicit branching, validation checks, and predictable handoffs.",
    status: "Best for Reliability",
  },
  {
    concept: "AI Agent",
    mentalModel: "Goal-directed tool operator",
    role: "Dynamically plans steps, calls tools/APIs/MCP servers, inspects results, and iterates toward a goal under permission guardrails.",
    status: "Needs Guardrails",
  },
];

export const PROTOCOL_DISTINCTIONS: ComparisonRow[] = [
  {
    concept: "API (REST / GraphQL)",
    mentalModel: "A structured service counter",
    role: "Defines how one software app requests data or triggers actions in another over HTTP.",
    status: "Universal Standard",
  },
  {
    concept: "MCP (Model Context Protocol)",
    mentalModel: "A universal USB-C adapter for AI apps",
    role: "An open protocol letting MCP servers expose tools, resources, and prompt templates cleanly to any compatible AI client.",
    status: "Production Standard",
  },
  {
    concept: "Webhook",
    mentalModel: "An automatic doorbell notification",
    role: "Pushes an HTTP payload to your server the moment an event happens (e.g., new order, form submit, or published post).",
    status: "Universal Standard",
  },
  {
    concept: "OAuth 2.1",
    mentalModel: "A scoped valet key",
    role: "Lets a user grant an app or MCP client limited, revocable access to an account without ever sharing their password.",
    status: "Security Standard",
  },
  {
    concept: "A2A (Agent2Agent Protocol)",
    mentalModel: "Walkie-talkie between separate agents",
    role: "Open interoperability protocol (Linux Foundation) enabling agents built on different platforms to exchange tasks safely.",
    status: "Watchlist / Growing",
  },
  {
    concept: "UCP (Universal Commerce Protocol)",
    mentalModel: "Standardized checkout rails for agents",
    role: "Open standard connecting AI agents, merchant catalogs, and payment flows; merchant and regional rollout remains early.",
    status: "Watchlist / Early",
  },
  {
    concept: "WebMCP",
    mentalModel: "Browser-side tool manifest proposal",
    role: "Draft Community Group proposal (Dec 29, 2026) for webpages to expose JS tools to browser agents — NOT a W3C standard or SEO requirement.",
    status: "Draft / Watchlist",
  },
];

export const SEARCH_DISCIPLINE_DISTINCTIONS: ComparisonRow[] = [
  {
    concept: "SEO (Search Engine Optimization)",
    mentalModel: "The technical & authority foundation",
    role: "Ensures crawlers can access, render (SSR/HTML-first), index, and rank useful pages for traditional search results and AI features alike.",
    status: "Official Core Discipline",
  },
  {
    concept: "AEO (Answer Engine Optimization)",
    mentalModel: "Direct-answer clarity",
    role: "Practitioner label for structuring concise definitions, comparisons, and entity context so answer engines extract accurate summaries.",
    status: "Practitioner Term",
  },
  {
    concept: "GEO (Generative Engine Optimization)",
    mentalModel: "Citation-worthy evidence for LLMs",
    role: "Practitioner & research term (ACM KDD 2024) focused on earning brand mentions, source citations, and accurate representation inside AI-synthesized answers.",
    status: "Practitioner / Research",
  },
  {
    concept: "LLMO (LLM Optimization)",
    mentalModel: "Umbrella buzzword for AI retrieval",
    role: "Non-standardized industry shorthand overlapping heavily with GEO and AEO; always ask what concrete tactic a vendor means.",
    status: "Watchlist Label",
  },
];

export const SKILLS_MATRIX_2027: SkillLadderRow[] = [
  {
    area: "Marketing Strategy",
    beginner: "Define ICP, audience pain points, positioning, funnel stages, and clear CTAs.",
    workingAdvanced:
      "Build full go-to-market plans aligning channel mix, messaging, pricing, and payback economics.",
  },
  {
    area: "SEO & AI Search",
    beginner:
      "Run keyword & intent research, optimize titles/headings/links, and read Google Search Console.",
    workingAdvanced:
      "Audit SSR/CSR rendering, topical architecture, entity graphs, internal link equity, and AI citation visibility.",
  },
  {
    area: "Editorial & Evidence Judgment",
    beginner: "Draft clear briefs, structured outlines, and scannable plain-English copy.",
    workingAdvanced:
      "Capture SME interviews, run original benchmarks, verify every numeric claim, and systematically refresh decaying assets.",
  },
  {
    area: "Analytics & Data Literacy",
    beginner: "Interpret GSC queries, GA4 engagement/key events, UTMs, and CTR vs. CVR.",
    workingAdvanced:
      "Design event taxonomies, GTM data layers, server-side tagging, Looker dashboards, SQL queries, and A/B tests.",
  },
  {
    area: "Paid & Customer Economics",
    beginner: "Calculate PPC, CPC, CPM, CPA, CPL, ROAS, and build clean audience targeting.",
    workingAdvanced:
      "Run holdout incrementality tests, evaluate blended MER, model LTV:CAC ratios, and manage creative fatigue.",
  },
  {
    area: "Social, Video & Email",
    beginner: "Publish platform-native posts, hooks, short-form videos, and clean email campaigns.",
    workingAdvanced:
      "Diagnose retention curves, enforce SPF/DKIM/DMARC deliverability, segment lifecycle flows, and repurpose systematically.",
  },
  {
    area: "AI & Model Fluency",
    beginner: "Use LLMs with clear context, structured inputs, and mandatory human fact-checking.",
    workingAdvanced:
      "Architect RAG knowledge vaults, compare models via eval rubrics, use structured outputs, and control token costs.",
  },
  {
    area: "Automation & Interoperability",
    beginner: "Connect simple no-code workflows between forms, sheets, CMS, and messaging apps.",
    workingAdvanced:
      "Integrate REST APIs, webhooks, OAuth 2.1, and read/write MCP servers (such as Google Analytics MCP) with logging.",
  },
  {
    area: "Builder Literacy",
    beginner: "Read basic HTML, CSS, JSON-LD, and understand Git repositories and preview URLs.",
    workingAdvanced:
      "Prototype internal calculators or audit utilities with AI assistance while enforcing code review, tests, and safe deploys.",
  },
  {
    area: "Trust, Privacy & Security",
    beginner: "Keep PII out of public prompts, respect copyright, and review AI drafts before release.",
    workingAdvanced:
      "Enforce least-privilege agent permissions, defend against prompt injection, manage consent, and track provenance (C2PA).",
  },
];

export const ROADMAP_12_WEEKS: RoadmapMilestone[] = [
  {
    period: "Weeks 1–2",
    title: "Market Clarity & Search Basics",
    priority:
      "Master ICP, JTBD, positioning, funnels, search intent, and how crawling/indexing work.",
    deliverable: "A 1-page audience/channel brief + prioritized keyword & intent map.",
  },
  {
    period: "Weeks 3–4",
    title: "Technical SEO, Topical Maps & Proof Content",
    priority:
      "Audit crawlability, SSR HTML, canonicals, Core Web Vitals, internal links, and E-E-A-T structure.",
    deliverable: "A clean site technical audit + 1 pillar-and-cluster topical blueprint.",
  },
  {
    period: "Weeks 5–6",
    title: "Measurement Stack (GSC, GA4 & UTMs)",
    priority:
      "Configure GSC (including Generative AI performance), GA4 key events, GTM, and UTM naming rules.",
    deliverable: "A documented measurement plan + live Looker Studio performance dashboard.",
  },
  {
    period: "Weeks 7–8",
    title: "LLMs, Context Engineering & RAG QA",
    priority:
      "Learn model selection, RAG grounding, structured outputs, and systematic claim verification.",
    deliverable: "A repeatable AI research-to-draft workflow paired with a fact-check rubric.",
  },
  {
    period: "Weeks 9–10",
    title: "APIs, Webhooks, MCP & Bounded Agents",
    priority:
      "Connect one read-only data source (e.g., GSC/GA4 or CMS) with scoped permissions and HITL approvals.",
    deliverable: "One small working automation or agent that saves hours on a real weekly task.",
  },
  {
    period: "Weeks 11–12",
    title: "CRO, Experiments, Governance & Proof",
    priority:
      "Combine A/B testing, customer economics (CAC/LTV), privacy hygiene, and compelling data storytelling.",
    deliverable: "A before-and-after case study documenting results, methodology, and lessons.",
  },
];

export const OUTLOOK_2027_TRENDS: Trend2027Item[] = [
  {
    trend: "SEO and AI Search Optimization Converge",
    confidence: "High",
    whyItMatters:
      "Google's generative-search documentation confirms core SEO fundamentals remain central alongside RAG and query fan-out — AEO/GEO extend SEO rather than replacing it.",
    practicalResponse:
      "Keep HTML-first rendering, clean architecture, original usefulness, and entity clarity at the core; measure AI visibility alongside classic organic clicks.",
  },
  {
    trend: "Search Reporting Expands Beyond Classic Blue Links",
    confidence: "High",
    whyItMatters:
      "Google Search Console's Generative AI performance report (rolled out globally by Aug 31, 2026) tracks clicks and impressions from AI Overviews and AI Mode, though external chatbots require separate checks.",
    practicalResponse:
      "Monitor GSC's Generative AI report regularly and complement it with clearly labeled, methodology-transparent brand citation audits.",
  },
  {
    trend: "Original Evidence & First-Hand Proof Become Stronger Moats",
    confidence: "High",
    whyItMatters:
      "When AI engines synthesize commodity summaries in seconds, paraphrased consensus loses value while primary benchmarks, SME quotes, and real screenshots earn citations and links.",
    practicalResponse:
      "Build repeatable SME interviews, original mini-studies, and verified claim audits directly into your publishing workflow.",
  },
  {
    trend: "Bounded Agentic Workflows Enter Everyday Ops",
    confidence: "Medium-High",
    whyItMatters:
      "Standardized tool calling and MCP servers (including Google's official read-only Analytics MCP server guide) make connected reporting, QA, and brief drafting practical.",
    practicalResponse:
      "Automate low-blast-radius tasks first (reporting, QA audits, research triage) and keep human approval gates on publishing, budgets, and customer records.",
  },
  {
    trend: "First-Party Measurement & Privacy Engineering Mature",
    confidence: "High",
    whyItMatters:
      "Signal loss, consent frameworks, and data-minimization rules push teams toward clean data layers, server-side tagging, and incrementality testing.",
    practicalResponse:
      "Audit consent flows, remove unnecessary trackers, define unambiguous GA4 key events, and stop equating more tracking pixels with better decisions.",
  },
  {
    trend: "AI Governance, Security & Provenance Become Routine",
    confidence: "High",
    whyItMatters:
      "Phased EU AI Act milestones (including Article 4 AI literacy), C2PA Content Credentials, and OWASP LLM risks (prompt injection, excessive agency) affect everyday marketing stacks.",
    practicalResponse:
      "Document team AI guidelines, scrub PII from prompts, restrict agent tool scopes, and track asset provenance where transparency matters.",
  },
  {
    trend: "Multimodal Production Becomes Standard Workflow",
    confidence: "Medium-High",
    whyItMatters:
      "Modern models natively handle text, screenshots, diagrams, audio, and short-form video — raising expectations for visual clarity across articles and social channels.",
    practicalResponse:
      "Pair written guides with original diagrams, accessible alt text, and native visual formats while checking licensing and visual accuracy.",
  },
  {
    trend: "Human Strategy, Taste & Editorial Judgment Retain High Value",
    confidence: "High",
    whyItMatters:
      "The 2026 AMA State of Marketing Careers study highlights strategic thinking, discernment, quality control, business acumen, and storytelling alongside AI fluency.",
    practicalResponse:
      "Invest deeply in customer research, positioning, and editorial taste — not just memorizing prompt tricks.",
  },
  {
    trend: "Agentic Commerce Protocols Develop Gradually",
    confidence: "Medium",
    whyItMatters:
      "Standards like Universal Commerce Protocol (UCP) aim to connect agents, merchants, and checkout flows, though live merchant and regional availability remains uneven.",
    practicalResponse:
      "E-commerce teams should keep product feeds, pricing accuracy, and structured merchant data spotless; non-commerce teams only need conceptual awareness.",
  },
  {
    trend: "Browser-Exposed Website Tools (WebMCP)",
    confidence: "Watchlist",
    whyItMatters:
      "WebMCP was published as an early Draft Community Group Report on Dec 29, 2026 — it is NOT a W3C standard and NOT a search ranking requirement.",
    practicalResponse:
      "Understand the architectural concept and track browser adoption over 2027 without treating it as an SEO shortcut.",
  },
];

export const DO_NOT_OVERCLAIM_RULES: string[] = [
  "Google states that sites do NOT need llms.txt or special AI-only markup to appear in Google Search, AI Overviews, or AI Mode.",
  "There is NO universal Google requirement to split webpages into tiny micro-chunks for AI search — structure pages clearly for the human reader and task.",
  "Structured data (JSON-LD) clarifies entities and supports eligible rich results, but it does NOT guarantee AI citations or top rankings.",
  "Being cited in an AI answer does NOT automatically guarantee clicks, conversions, or brand endorsement — always track real outcomes.",
  "Third-party 'AI Visibility Scores', 'GEO Scores', and 'LLM Share of Voice' metrics are vendor methodologies, not universal search standards.",
];

export const GLOSSARY_FAQS: GlossaryFaq[] = [
  {
    question: "What is the difference between GPT and ChatGPT?",
    answer:
      "GPT stands for Generative Pre-trained Transformer, which is the underlying model family and architecture. ChatGPT is OpenAI's conversational product name (Chat + GPT) that wraps GPT models inside an app with conversation history, file uploads, search, and tools — ChatGPT itself is a product name, not a separate technical acronym.",
  },
  {
    question: "What is the difference between SEO, AEO, and GEO?",
    answer:
      "SEO (Search Engine Optimization) is the foundational discipline of making pages crawlable, HTML-readable, authoritative, and helpful for search engines. AEO (Answer Engine Optimization) and GEO (Generative Engine Optimization) are practitioner labels focused on clarity, structured evidence, and citation readiness inside AI-generated answers such as Google AI Overviews, AI Mode, Perplexity, and ChatGPT. Google treats generative search optimization as an extension of good SEO rather than a separate ranking system.",
  },
  {
    question: "Is llms.txt or special AI schema required to appear in Google AI Overviews?",
    answer:
      "No. Google Search Central explicitly states that websites do not need llms.txt, special AI-only schema, or artificially micro-chunked paragraphs to appear in Google Search, AI Overviews, or AI Mode. Standard crawlable HTML, accurate JSON-LD structured data, clear headings, and original source quality remain what matter most.",
  },
  {
    question: "What is the difference between an API, a Webhook, and MCP?",
    answer:
      "An API is a general software interface where one app sends structured requests to another. A Webhook is an event-driven push notification sent automatically when something happens (like a new form submission). MCP (Model Context Protocol) is an open protocol that standardizes how AI clients discover and call tools, read resources, and use prompt templates exposed by MCP servers — often wrapping underlying APIs cleanly for AI apps.",
  },
  {
    question: "How is an AI Agent different from a Chatbot, RAG, or an AI Workflow?",
    answer:
      "An LLM is the language model itself. A Chatbot is a conversational interface built on top of a model. RAG (Retrieval-Augmented Generation) is a technique that fetches relevant passages from your documents before the model answers. An AI Workflow runs a fixed, predefined sequence of steps. An AI Agent dynamically plans multi-step actions, selects tools or APIs, checks results, and iterates toward a goal under defined permission guardrails.",
  },
  {
    question: "What does E-E-A-T stand for, and is it a direct Google ranking score?",
    answer:
      "E-E-A-T stands for Experience, Expertise, Authoritativeness, and Trustworthiness. It comes from Google's Search Quality Rater Guidelines — it is NOT a single numeric ranking score inside Google's algorithm, but a practical framework for building credible, first-hand, verifiable content that performs well over the long term.",
  },
  {
    question: "What is the difference between Key Events and Conversions in GA4?",
    answer:
      "In Google Analytics 4, a Key Event is an important user action (such as a trial sign-up, lead submission, or purchase) measured inside GA4 reports. Google reserved the term Conversion primarily for advertising systems (such as Google Ads) where imported key events drive campaign reporting and automated bidding.",
  },
  {
    question: "Do digital marketers need to become software engineers in 2027?",
    answer:
      "No. The goal is T-shaped fluency: deep fundamentals in marketing strategy, SEO, content, or growth, paired with practical literacy across analytics, AI workflows, APIs, and basic web concepts (HTML, JSON, SSR vs. CSR) so you can evaluate AI output critically, run safe automations, and collaborate effectively with developers.",
  },
  {
    question: "Can I download this 2027 Digital Marketing & AI Glossary as a free PDF?",
    answer:
      "Yes. You can view or download the complete, text-selectable 2027 Digital Marketing, SEO & AI Field Guide PDF free with no email gate using the Download PDF button at the top or bottom of this page. It includes the Top 20 beginner terms, all 11 categorized acronym tables, system comparison matrices, and the 12-week learning roadmap.",
  },
  {
    question: "How often is this glossary verified and updated?",
    answer:
      "Core marketing and SEO definitions are reviewed every 6 to 12 months or whenever major platform terminology changes. Fast-moving sections — including AI model families, AI search measurement features, and protocols such as MCP, A2A, UCP, and WebMCP — are reviewed quarterly against primary documentation and logged in the visible changelog.",
  },
];

export const PRIMARY_SOURCES: GlossarySourceRef[] = [
  {
    id: "S01",
    publisher: "Google Search Central",
    title: "AI Features and Your Website (Generative AI Search Guidance)",
    url: "https://developers.google.com/search/docs/appearance/ai-features",
    note: "Official Google guidance confirming core SEO practices apply to AI Overviews & AI Mode and clarifying llms.txt, chunking, and schema myths.",
  },
  {
    id: "S02",
    publisher: "Google Search Central",
    title: "SEO Starter Guide & How Search Works",
    url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
    note: "Foundational crawling, indexing, canonicalization, structured data, and helpful-content guidance.",
  },
  {
    id: "S03",
    publisher: "Google Search Console",
    title: "Performance Report & Core Web Vitals Documentation",
    url: "https://support.google.com/webmasters/answer/7576553",
    note: "Clicks, impressions, CTR, average position, LCP/INP/CLS thresholds, and generative AI search performance reporting.",
  },
  {
    id: "S04",
    publisher: "Google Analytics 4",
    title: "Key Events, Engagement Rate & Bounce Rate Documentation",
    url: "https://support.google.com/analytics/answer/12195621",
    note: "Official GA4 definitions distinguishing key events from advertising conversions and defining engaged sessions.",
  },
  {
    id: "S05",
    publisher: "Google Tag Manager",
    title: "Server-Side Tagging Overview",
    url: "https://developers.google.com/tag-platform/tag-manager/server-side",
    note: "Architecture, privacy governance, and data-control trade-offs for server-side measurement.",
  },
  {
    id: "S06",
    publisher: "Model Context Protocol",
    title: "MCP Specification & Authorization Framework",
    url: "https://modelcontextprotocol.io/specification",
    note: "Official open standard for MCP clients, servers, tools, resources, prompts, and OAuth 2.1 HTTP authorization.",
  },
  {
    id: "S07",
    publisher: "OpenAI",
    title: "API Models Catalog, Function Calling & Remote MCP Tools",
    url: "https://platform.openai.com/docs/models",
    note: "Primary reference for GPT model tiers, structured outputs, tool calling, and agentic API capabilities.",
  },
  {
    id: "S08",
    publisher: "Anthropic",
    title: "Claude Models Overview & Release Documentation",
    url: "https://docs.anthropic.com/en/docs/about-claude/models",
    note: "Official Claude model catalog, active release notes, context windows, and tool-use specifications.",
  },
  {
    id: "S09",
    publisher: "Google Cloud / DeepMind",
    title: "Gemini Model Versions & Lifecycle Documentation",
    url: "https://cloud.google.com/vertex-ai/generative-ai/docs/models",
    note: "Official Gemini release lifecycle, model IDs, multimodal capabilities, and API availability.",
  },
  {
    id: "S10",
    publisher: "OWASP",
    title: "OWASP Top 10 for Large Language Model Applications",
    url: "https://genai.owasp.org/llm-top-10/",
    note: "Industry security baseline covering prompt injection, excessive agency, sensitive data disclosure, and insecure output handling.",
  },
  {
    id: "S11",
    publisher: "ACM KDD 2024 (Princeton / Georgia Tech / AllenAI)",
    title: "GEO: Generative Engine Optimization",
    url: "https://arxiv.org/abs/2311.09735",
    note: "Peer-reviewed research introducing Generative Engine Optimization and evidence-backed visibility factors.",
  },
  {
    id: "S12",
    publisher: "C2PA",
    title: "Coalition for Content Provenance and Authenticity Specifications",
    url: "https://c2pa.org/specifications/",
    note: "Technical standard behind Content Credentials for verifiable media origin and edit provenance.",
  },
  {
    id: "S13",
    publisher: "European Commission",
    title: "EU AI Act Implementation Timeline & Article 4 AI Literacy",
    url: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    note: "Phased EU AI Act governance obligations and AI literacy expectations for organizations within scope.",
  },
  {
    id: "S14",
    publisher: "Linux Foundation",
    title: "Agent2Agent (A2A) Open Interoperability Protocol",
    url: "https://a2a-protocol.org/",
    note: "Open protocol enabling cross-platform agent discovery and task delegation.",
  },
  {
    id: "S15",
    publisher: "Do It With AI Research",
    title: "AI Search Readiness Benchmark: 1,129 Live Public Homepages",
    url: "https://doitwithai.tools/case-studies/ai-search-readiness-benchmark",
    note: "Empirical benchmark measuring SSR vs. CSR readability, robots.txt AI crawler access, /llms.txt, and JSON-LD @graph adoption.",
  },
];

export const GLOSSARY_CHANGELOG: GlossaryChangelogItem[] = [
  {
    version: "v1.0",
    date: "December 31, 2026",
    summary:
      "Initial 2027 Field Guide release with 300+ verified Digital Marketing, SEO, AI Search (AEO/GEO), Analytics, LLM, Agent, MCP, API, and Governance terms, 2 system architecture maps, dated Dec 31, 2026 model snapshot, 12-week learning roadmap, and canonical-safe downloadable PDF.",
  },
];
