import {
  COMPOSABLE_BLOCK_CATEGORIES,
  normalizeComposableSiteSlug,
  type ComposablePageRecord,
  type ComposableSiteDocument,
  type ComposableThemeTokens,
} from "../schema";
import {
  sanitizeAndRepairComposableSite,
  type GenerateSiteArchetype,
  type GenerateSiteRequest,
} from "./ast-validator";

export type ModelRoutingTier = "fast" | "reasoning";

export interface PromptIntentClassification {
  archetype: Exclude<GenerateSiteArchetype, "auto">;
  modelTier: ModelRoutingTier;
  suggestedModel: string;
  inferredSiteName: string;
  inferredTheme: ComposableThemeTokens;
  inferredToolSlugs: string[];
  targetPageCount: number;
}

export interface GenerateComposableSiteResult {
  site: ComposableSiteDocument;
  meta: {
    source: "llm" | "deterministic-fallback";
    archetype: Exclude<GenerateSiteArchetype, "auto">;
    modelTier: ModelRoutingTier;
    modelUsed: string;
    warnings: string[];
    repairedBlockCount: number;
    droppedBlockCount: number;
    latencyMs: number;
  };
}

/**
 * Compact 44-block catalog summary for static-prefix prompt caching.
 * Keeps token overhead minimal while covering every registered Puck category.
 */
export const COMPOSABLE_COMPACT_BLOCK_CATALOG = [
  `Tool Website (6): ${COMPOSABLE_BLOCK_CATEGORIES.toolWebsite.join(", ")}`,
  `Heroes (5): ${COMPOSABLE_BLOCK_CATEGORIES.heroes.join(", ")}`,
  `Marketing (10): ${COMPOSABLE_BLOCK_CATEGORIES.marketing.join(", ")}`,
  `Layout (6): ${COMPOSABLE_BLOCK_CATEGORIES.layout.join(", ")}`,
  `Media & Interactive (6): ${COMPOSABLE_BLOCK_CATEGORIES.mediaInteractive.join(", ")}`,
  `Data & Charts (6): ${COMPOSABLE_BLOCK_CATEGORIES.dataCharts.join(", ")}`,
  `Forms & Conversion (5): ${COMPOSABLE_BLOCK_CATEGORIES.formsConversion.join(", ")}`,
].join("\n");

const KEYWORD_TOOL_SLUGS: Array<{ pattern: RegExp; slugs: string[] }> = [
  {
    pattern: /\b(seo|serp|on-page|meta|schema|keyword|aeo|geo|rank)\b/i,
    slugs: [
      "on-page-ai-seo-analyzer",
      "meta-title-generator",
      "schema-markup-generator",
      "keyword-clustering-tool",
      "readability-checker",
      "ai-faq-generator",
    ],
  },
  {
    pattern: /\b(write|writer|blog|content|copy|article|readability|headline)\b/i,
    slugs: [
      "readability-checker",
      "ai-faq-generator",
      "meta-title-generator",
      "on-page-ai-seo-analyzer",
    ],
  },
  {
    pattern: /\b(schema|json-ld|structured data|rich snippet)\b/i,
    slugs: ["schema-markup-generator", "on-page-ai-seo-analyzer"],
  },
];

const DEFAULT_TOOL_SLUGS = [
  "on-page-ai-seo-analyzer",
  "meta-title-generator",
  "schema-markup-generator",
  "keyword-clustering-tool",
  "readability-checker",
  "ai-faq-generator",
];

function inferSiteNameFromPrompt(prompt: string, explicitName?: string): string {
  if (explicitName && explicitName.trim()) {
    return explicitName.trim().slice(0, 80);
  }
  const namedMatch = prompt.match(
    /(?:called|named|for|brand)\s+["']?([A-Z][A-Za-z0-9&.\-\s]{2,40})["']?/,
  );
  if (namedMatch?.[1]) {
    const cleaned = namedMatch[1]
      .split(/\s+(?:with|that|featuring|including|using|having|and|for)\b/i)[0]
      .trim()
      .replace(/[.,;:!?]+$/, "");
    if (cleaned.length >= 2) return cleaned;
  }
  const words = prompt
    .replace(/[^A-Za-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 2 &&
        !/^(build|create|make|website|site|for|with|that|this|using|from|and|the|page|pages|app|tool|tools)$/i.test(
          w,
        ),
    )
    .slice(0, 3);
  if (words.length > 0) {
    return words
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ")
      .concat(" Studio");
  }
  return "Composable AI Site";
}

/**
 * Classifies plain-English prompts into a site archetype and 2-tier LLM route.
 */
export function classifyPromptIntent(
  input: GenerateSiteRequest,
): PromptIntentClassification {
  const prompt = input.prompt.trim();
  const lower = prompt.toLowerCase();

  let archetype: Exclude<GenerateSiteArchetype, "auto"> = "saas-product";
  if (input.preferredArchetype && input.preferredArchetype !== "auto") {
    archetype = input.preferredArchetype;
  } else if (
    /\b(multi-tool|tool hub|tools directory|directory of tools|ai tools site|seo tools hub|suite of tools)\b/i.test(
      lower,
    )
  ) {
    archetype = "multi-tool-hub";
  } else if (
    /\b(single tool|calculator|analyzer|generator tool|converter|checker app|micro-tool)\b/i.test(
      lower,
    )
  ) {
    archetype = "single-tool-app";
  } else if (
    /\b(dashboard|analytics|metrics|kpi|funnel|heatmap|data grid|reporting|benchmark)\b/i.test(
      lower,
    )
  ) {
    archetype = "analytics-dashboard";
  } else if (
    /\b(agency|portfolio|studio|freelance|consultant|case stud)/i.test(lower)
  ) {
    archetype = "agency-portfolio";
  } else if (
    /\b(blog|magazine|newsletter|editorial|guide|publication)\b/i.test(lower)
  ) {
    archetype = "editorial-landing";
  }

  const wantsDark = /\b(dark|matte|noir|midnight|obsidian)\b/i.test(lower);
  const wantsWarm = /\b(warm|paper|editorial|magazine|minimal|ivory)\b/i.test(lower);

  const mode: ComposableThemeTokens["mode"] =
    input.preferredThemeMode ?? (wantsDark ? "dark" : "light");
  const surface: ComposableThemeTokens["surface"] = wantsDark
    ? "matte-dark"
    : wantsWarm
      ? "warm-paper"
      : "crisp-light";

  let accent: ComposableThemeTokens["accent"] = "cobalt";
  if (/\b(emerald|green|eco|finance|health)\b/i.test(lower)) accent = "emerald";
  else if (/\b(indigo|violet|purple|ai)\b/i.test(lower)) accent = "indigo";
  else if (/\b(amber|orange|gold|warm)\b/i.test(lower)) accent = "amber";
  else if (/\b(rose|pink|coral|red)\b/i.test(lower)) accent = "rose";

  const radius: ComposableThemeTokens["radius"] = /\b(sharp|brutalist|minimal)\b/i.test(
    lower,
  )
    ? "sharp"
    : /\b(rounded|pill|friendly)\b/i.test(lower)
      ? "rounded"
      : "soft";

  const matchedSlugs = new Set<string>();
  for (const rule of KEYWORD_TOOL_SLUGS) {
    if (rule.pattern.test(prompt)) {
      for (const s of rule.slugs) matchedSlugs.add(s);
    }
  }
  const inferredToolSlugs =
    matchedSlugs.size > 0 ? Array.from(matchedSlugs) : DEFAULT_TOOL_SLUGS;

  const targetPageCount =
    input.pageCount ??
    (archetype === "multi-tool-hub" || archetype === "analytics-dashboard" ? 3 : 2);

  const isComplex =
    targetPageCount >= 3 ||
    prompt.length > 260 ||
    archetype === "multi-tool-hub" ||
    archetype === "analytics-dashboard";

  const modelTier: ModelRoutingTier = isComplex ? "reasoning" : "fast";
  const suggestedModel =
    modelTier === "reasoning"
      ? process.env.COMPOSABLE_AI_REASONING_MODEL || "gemini-flash-latest"
      : process.env.COMPOSABLE_AI_FAST_MODEL || "gemini-flash-lite-latest";

  return {
    archetype,
    modelTier,
    suggestedModel,
    inferredSiteName: inferSiteNameFromPrompt(prompt, input.siteName),
    inferredTheme: { mode, surface, accent, radius },
    inferredToolSlugs,
    targetPageCount,
  };
}

/**
 * Static-prefix system prompt for Gemini/LLM prompt caching.
 */
export function buildPromptToSiteSystemPrompt(): string {
  return [
    "You are the DoItWithAI Composable Website Architect.",
    "Output ONLY valid JSON (no markdown fences, no commentary) matching this shape:",
    '{"name":string,"slug":string,"theme":{"mode":"light"|"dark"|"auto","surface":"crisp-light"|"matte-dark"|"warm-paper","accent":"cobalt"|"emerald"|"indigo"|"amber"|"rose","radius":"sharp"|"soft"|"rounded"},"pages":[{"slug":string,"title":string,"seoDescription":string,"data":{"root":{"props":{"title":string}},"content":[{"type":string,"props":object}]}}]}',
    "",
    "STRICT RULES:",
    "1. Use ONLY registered block types from the 44-block catalog below.",
    "2. First page slug MUST be \"home\". Keep 2-4 focused pages unless asked otherwise.",
    "3. Alternate surfaces cleanly (crisp-light, warm-paper, matte-dark) for high visual contrast.",
    "4. Never output raw JSX, <script>, javascript: hrefs, or fabricated customer reviews/revenue claims.",
    "5. For Multi-Tool or Single-Tool websites, use ToolHubHeroBlock, ToolDirectoryGridBlock, SingleToolHeroWorkspaceBlock, ToolCategorySpotlightBlock, ToolComparisonMatrixBlock, and SyncedWriterBlogGridBlock with real /tools/[slug] links.",
    "",
    "REGISTERED 44-BLOCK CATALOG:",
    COMPOSABLE_COMPACT_BLOCK_CATALOG,
  ].join("\n");
}

export function buildPromptToSiteUserPrompt(
  input: GenerateSiteRequest,
  intent: PromptIntentClassification,
): string {
  return [
    `User Prompt: ${input.prompt}`,
    `Target Site Name: ${intent.inferredSiteName}`,
    `Archetype: ${intent.archetype}`,
    `Target Pages: ${intent.targetPageCount} (first page slug must be "home")`,
    `Theme Preference: ${JSON.stringify(intent.inferredTheme)}`,
    `Suggested Tool Slugs (if tool blocks used): ${intent.inferredToolSlugs.join(", ")}`,
    "Return strictly valid JSON.",
  ].join("\n");
}

/**
 * Deterministic high-craft fallback generator so Prompt-to-Site works reliably
 * with zero crashes even when LLM keys are absent or rate-limited.
 */
export function buildDeterministicFallbackSite(
  input: GenerateSiteRequest,
  intent: PromptIntentClassification,
): ComposableSiteDocument {
  const name = intent.inferredSiteName;
  const slug = normalizeComposableSiteSlug(name);
  const { surface, accent } = intent.inferredTheme;
  const altSurface = surface === "crisp-light" ? "warm-paper" : "crisp-light";
  const toolCsv = intent.inferredToolSlugs.join(",");
  const primaryToolSlug = intent.inferredToolSlugs[0] || "on-page-ai-seo-analyzer";

  const pages: ComposablePageRecord[] = [];

  if (intent.archetype === "multi-tool-hub") {
    pages.push({
      slug: "home",
      title: "Home",
      seoDescription: `${name} — interactive multi-tool hub built from verified composable blocks.`,
      data: {
        root: { props: { title: `${name} — Multi-Tool Hub` } },
        content: [
          {
            type: "ToolHubHeroBlock",
            props: {
              id: "gen-toolhub-hero-1",
              variant: "split-live-mini",
              eyebrow: name.toUpperCase(),
              heading: `${name}: Interactive AI & SEO Tool Hub`,
              subheading: input.prompt.slice(0, 180),
              searchPlaceholder: "Search analyzers, generators, and utilities...",
              primaryCtaLabel: "Launch Featured Tool",
              primaryCtaHref: `/tools/${primaryToolSlug}`,
              toolSlugsCsv: toolCsv,
              maxQuickTools: 6,
            },
          },
          {
            type: "ToolDirectoryGridBlock",
            props: {
              id: "gen-tool-dir-1",
              variant: "clean-4-element",
              columns: 3,
              surface: "crisp-light",
              border: "hairline",
              shadow: "soft",
              heading: "Interactive Tools Directory",
              subheading:
                "Filter tools by task and open any workspace directly with Platform Default credentials.",
              categorySlug: "all",
              toolSlugsCsv: toolCsv,
              maxItems: 6,
              showSearch: true,
            },
          },
          {
            type: "ToolComparisonMatrixBlock",
            props: {
              id: "gen-tool-compare-1",
              surface: altSurface,
              border: "hairline",
              heading: "Compare Core Tools Side-by-Side",
              subheading: "Inspect inputs, outputs, and direct workspace routes.",
              toolSlugsCsv: intent.inferredToolSlugs.slice(0, 3).join(","),
              maxTools: 3,
            },
          },
          {
            type: "SyncedWriterBlogGridBlock",
            props: {
              id: "gen-writer-blog-1",
              variant: "editorial-cards",
              columns: 3,
              surface: "crisp-light",
              border: "hairline",
              shadow: "soft",
              heading: "Playbooks & Guides",
              subheading: "Editorial guides synced directly from AI Content Writer.",
              posts: [],
            },
          },
          {
            type: "NewsletterSubscribeBar",
            props: {
              id: "gen-newsletter-1",
              surface: altSurface,
              border: "hairline",
              heading: `Stay Updated with ${name}`,
              subheading: "New tool releases and practical workflows, once a week.",
              placeholder: "you@company.com",
              buttonLabel: "Subscribe",
              privacyNote: "No spam. Unsubscribe anytime.",
              successMessage: "Subscribed cleanly.",
            },
          },
        ],
      },
    });
  } else if (intent.archetype === "single-tool-app") {
    pages.push({
      slug: "home",
      title: "Home",
      seoDescription: `${name} — focused single-tool workspace.`,
      data: {
        root: { props: { title: `${name} — Interactive Tool` } },
        content: [
          {
            type: "SingleToolHeroWorkspaceBlock",
            props: {
              id: "gen-single-tool-1",
              layout: "overlapping-card",
              surface,
              toolSlug: primaryToolSlug,
              eyebrow: name.toUpperCase(),
              heading: `${name} Workspace`,
              subheading: input.prompt.slice(0, 180),
              inputLabel: "Enter your topic, URL, or draft text",
              defaultInput: "technical seo checklist for SaaS landing pages",
              runButtonLabel: "Run Tool Preview",
            },
          },
          {
            type: "TimelineSteps",
            props: {
              id: "gen-steps-1",
              surface: altSurface,
              border: "hairline",
              layout: "horizontal",
              heading: "How It Works",
              subheading: "Three predictable steps from input to structured output.",
              steps: [
                {
                  stepNumber: "01",
                  duration: "Input",
                  title: "Paste Target Content",
                  description: "Provide a URL, keyword, or draft directly in the workspace.",
                },
                {
                  stepNumber: "02",
                  duration: "Analyze",
                  title: "Run Structured Checks",
                  description: "Execute validated heuristics with Platform Default credentials.",
                },
                {
                  stepNumber: "03",
                  duration: "Ship",
                  title: "Export Clean Results",
                  description: "Copy or export structured recommendations immediately.",
                },
              ],
            },
          },
          {
            type: "FaqAccordion",
            props: {
              id: "gen-faq-1",
              surface: "crisp-light",
              border: "hairline",
              heading: "Frequently Asked Questions",
              subheading: "Quick answers on usage, privacy, and customization.",
              defaultOpenFirst: true,
              items: [
                {
                  question: "Do I need my own API key to run this tool?",
                  answer:
                    "No. Platform Default credentials work out of the box, with optional BYOK support.",
                },
                {
                  question: "Can I customize every section on this page?",
                  answer:
                    "Yes. Drag, reorder, or edit any block visually inside the Composable Studio.",
                },
              ],
            },
          },
        ],
      },
    });
  } else if (intent.archetype === "analytics-dashboard") {
    pages.push({
      slug: "home",
      title: "Overview",
      seoDescription: `${name} — structured KPI, data grid, and visual analytics showcase.`,
      data: {
        root: { props: { title: `${name} — Analytics Overview` } },
        content: [
          {
            type: "HeroMinimalTypographic",
            props: {
              id: "gen-hero-analytics-1",
              variant: surface,
              eyebrow: name.toUpperCase(),
              heading: `${name}: Live Performance & Metrics`,
              subheading: input.prompt.slice(0, 180),
              primaryCtaLabel: "Inspect Data Grid",
              primaryCtaHref: "#grid",
              secondaryCtaLabel: "Contact Team",
              secondaryCtaHref: "#contact",
            },
          },
          {
            type: "KpiMetricStrip",
            props: {
              id: "gen-kpi-1",
              surface: altSurface,
              border: "hairline",
              shadow: "soft",
              heading: "Key Performance Indicators",
              subheading: "Server-rendered KPI cards with crisp tabular numerals.",
              metrics: [
                { label: "Active Workflows", value: "24", delta: "+12%", trend: "up", note: "Last 30 days" },
                { label: "Completion Rate", value: "94.2%", delta: "+3.1%", trend: "up", note: "Verified runs" },
                { label: "Avg Response", value: "1.4s", delta: "-18%", trend: "up", note: "Edge cached" },
                { label: "Error Rate", value: "0.2%", delta: "Stable", trend: "neutral", note: "24h window" },
              ],
            },
          },
          {
            type: "BarLineAreaChart",
            props: {
              id: "gen-chart-1",
              surface: "crisp-light",
              border: "hairline",
              shadow: "soft",
              chartType: "area",
              heading: "Growth Trend Overview",
              subheading: "Interactive Recharts visualization loaded lazily on client.",
              primaryLabel: "Sessions",
              secondaryLabel: "Conversions",
              points: [
                { label: "Week 1", primary: 1200, secondary: 340 },
                { label: "Week 2", primary: 1640, secondary: 490 },
                { label: "Week 3", primary: 2180, secondary: 680 },
                { label: "Week 4", primary: 2790, secondary: 890 },
              ],
            },
          },
          {
            type: "SortableDataGrid",
            props: {
              id: "gen-grid-1",
              surface: altSurface,
              border: "hairline",
              shadow: "soft",
              heading: "Sortable Breakdown Matrix",
              subheading: "Search, sort, and paginate across desktop and mobile list views.",
              primaryColumnLabel: "Segment",
              metricColumnLabel: "Score",
              pageSize: 5,
              rows: [
                { label: "Organic Search", category: "Acquisition", metric: 94, metricUnit: "pts", delta: "+11%", status: "positive" },
                { label: "Direct Product", category: "Retention", metric: 89, metricUnit: "pts", delta: "+7%", status: "positive" },
                { label: "Partner Referrals", category: "Growth", metric: 82, metricUnit: "pts", delta: "+3%", status: "neutral" },
              ],
            },
          },
        ],
      },
    });
  } else {
    pages.push({
      slug: "home",
      title: "Home",
      seoDescription: `${name} — structured landing page built with verified composable blocks.`,
      data: {
        root: { props: { title: `${name} — Home` } },
        content: [
          {
            type: "HeroSplitMedia",
            props: {
              id: "gen-hero-split-1",
              variant: surface,
              mediaPosition: "right",
              eyebrow: name.toUpperCase(),
              heading: `${name}: Designed for Clarity & Speed`,
              subheading: input.prompt.slice(0, 180),
              primaryCtaLabel: "Get Started",
              primaryCtaHref: "#contact",
              secondaryCtaLabel: "Explore Features",
              secondaryCtaHref: "#features",
            },
          },
          {
            type: "FeatureBentoGrid",
            props: {
              id: "gen-bento-1",
              surface: altSurface,
              border: "hairline",
              shadow: "soft",
              heading: `Why Teams Choose ${name}`,
              subheading: "Modular capabilities structured for fast iteration.",
              leadBadge: "Core Architecture",
              leadTitle: "Every Section Editable Visually & With AI",
              leadDescription:
                "Customize typography, surfaces, grids, and interactive tools from one clean Block AST.",
              leadMetric: "100% Editable",
              items: [
                {
                  icon: "zap",
                  badge: "Speed",
                  title: "Edge-Cached Delivery",
                  description: "Clean React Server Components stream fast worldwide.",
                },
                {
                  icon: "layers",
                  badge: "Modular",
                  title: "44 Verified Blocks",
                  description: "Mix heroes, grids, charts, forms, and live tool directories.",
                },
                {
                  icon: "shield",
                  badge: "Safe",
                  title: "Strict Schema Guardrails",
                  description: "Sanitized links, embeds, and per-block fault isolation.",
                },
              ],
            },
          },
          {
            type: "PricingTierTable",
            props: {
              id: "gen-pricing-1",
              surface: "crisp-light",
              heading: "Transparent Plans",
              subheading: "Start free and scale when your team needs more volume.",
              tiers: [
                {
                  name: "Starter",
                  price: "$0",
                  period: "/ month",
                  description: "Everything you need to prototype and launch.",
                  badge: "Free",
                  highlighted: false,
                  ctaLabel: "Start Free",
                  ctaHref: "#contact",
                  features: [
                    { text: "Unlimited visual edits" },
                    { text: "Responsive Light & Dark themes" },
                  ],
                },
                {
                  name: "Pro",
                  price: "$19",
                  period: "/ month",
                  description: "Built for growing teams and active publishers.",
                  badge: "Popular",
                  highlighted: true,
                  ctaLabel: "Choose Pro",
                  ctaHref: "#contact",
                  features: [
                    { text: "Multi-page publishing" },
                    { text: "AI Website Agent credits" },
                    { text: "Priority support" },
                  ],
                },
              ],
            },
          },
          {
            type: "ContactLeadForm",
            props: {
              id: "gen-contact-1",
              surface: altSurface,
              border: "hairline",
              shadow: "soft",
              heading: `Connect with ${name}`,
              subheading: "Share your requirements and we will reply within one business day.",
              submitLabel: "Send Message",
              successMessage: "Thanks — your inquiry has been captured.",
              privacyNote: "We never share your email.",
            },
          },
        ],
      },
    });
  }

  if (intent.targetPageCount >= 2) {
    pages.push({
      slug: "about",
      title: "About",
      seoDescription: `About ${name} — mission, workflow, and contact details.`,
      data: {
        root: { props: { title: `${name} — About` } },
        content: [
          {
            type: "HeroCenteredEditorial",
            props: {
              id: "gen-about-hero-1",
              variant: altSurface,
              eyebrow: "ABOUT US",
              heading: `Built to Keep ${name} Fast & Focused`,
              subheading:
                "Every page uses structured composable blocks so updates stay consistent across desktop and mobile.",
              primaryCtaLabel: "Back to Home",
              primaryCtaHref: `/c/${slug}`,
              secondaryCtaLabel: "Contact Us",
              secondaryCtaHref: "#contact",
            },
          },
          {
            type: "ContactLeadForm",
            props: {
              id: "gen-about-contact-1",
              surface: "crisp-light",
              border: "hairline",
              shadow: "soft",
              heading: "Start a Conversation",
              subheading: "Tell us what you are building next.",
              submitLabel: "Send Inquiry",
              successMessage: "Message received cleanly.",
              privacyNote: "Direct reply only.",
            },
          },
        ],
      },
    });
  }

  if (intent.targetPageCount >= 3) {
    pages.push({
      slug: "pricing",
      title: "Pricing",
      seoDescription: `Compare plans and frequently asked questions for ${name}.`,
      data: {
        root: { props: { title: `${name} — Pricing` } },
        content: [
          {
            type: "PricingTierTable",
            props: {
              id: "gen-pricing-page-1",
              surface: "crisp-light",
              heading: `${name} Plans`,
              subheading: "Simple pricing with zero hidden build fees.",
              tiers: [
                {
                  name: "Free",
                  price: "$0",
                  period: "/ month",
                  description: "For solo creators testing ideas.",
                  badge: "Starter",
                  highlighted: false,
                  ctaLabel: "Start Free",
                  ctaHref: `/c/${slug}/about`,
                  features: [
                    { text: "Unlimited manual editing" },
                    { text: "Full 44-block library" },
                  ],
                },
                {
                  name: "Pro",
                  price: "$19",
                  period: "/ month",
                  description: "For active teams and multi-page sites.",
                  badge: "Recommended",
                  highlighted: true,
                  ctaLabel: "Upgrade to Pro",
                  ctaHref: `/c/${slug}/about`,
                  features: [
                    { text: "AI Website Agent credits" },
                    { text: "Custom analytics & forms" },
                  ],
                },
              ],
            },
          },
          {
            type: "CtaBanner",
            props: {
              id: "gen-pricing-cta-1",
              variant: accent === "cobalt" ? "cobalt" : "matte-dark",
              heading: "Need a tailored enterprise rollout?",
              description: "Reach out directly for custom workspace quotas and onboarding.",
              buttonLabel: "Contact Sales",
              buttonHref: `/c/${slug}/about`,
            },
          },
        ],
      },
    });
  }

  return sanitizeAndRepairComposableSite(
    {
      name,
      slug,
      theme: intent.inferredTheme,
      pages,
    },
    {
      projectId: input.projectId || `composable-${slug}`,
      fallbackName: name,
      fallbackTheme: intent.inferredTheme,
    },
  ).site;
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() || trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("No JSON object found in model output.");
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

async function callGeminiComposableGenerator(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
): Promise<unknown> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(18_000),
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  if (!text.trim()) {
    throw new Error("Gemini returned an empty response.");
  }
  return extractJsonObject(text);
}

/**
 * Main Phase C4 Prompt-to-Site orchestrator with 2-tier model routing,
 * lazy Zod AST validation, and deterministic fallback safety.
 */
export async function generateComposableSiteFromPrompt(
  input: GenerateSiteRequest,
): Promise<GenerateComposableSiteResult> {
  const startedAt = Date.now();
  const intent = classifyPromptIntent(input);
  const projectId =
    input.projectId?.trim() ||
    `composable-${normalizeComposableSiteSlug(intent.inferredSiteName)}-${Date.now().toString(36)}`;

  const apiKey =
    process.env.STUDIO_GEMINI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    "";

  if (!input.deterministicOnly && apiKey) {
    try {
      const systemPrompt = buildPromptToSiteSystemPrompt();
      const userPrompt = buildPromptToSiteUserPrompt(input, intent);
      const rawBlueprint = await callGeminiComposableGenerator(
        intent.suggestedModel,
        systemPrompt,
        userPrompt,
        apiKey,
      );

      const repaired = sanitizeAndRepairComposableSite(rawBlueprint, {
        projectId,
        fallbackName: intent.inferredSiteName,
        fallbackTheme: intent.inferredTheme,
      });

      return {
        site: repaired.site,
        meta: {
          source: "llm",
          archetype: intent.archetype,
          modelTier: intent.modelTier,
          modelUsed: intent.suggestedModel,
          warnings: repaired.warnings,
          repairedBlockCount: repaired.repairedBlockCount,
          droppedBlockCount: repaired.droppedBlockCount,
          latencyMs: Date.now() - startedAt,
        },
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Unknown LLM error";
      const fallbackSite = buildDeterministicFallbackSite(
        { ...input, projectId },
        intent,
      );
      return {
        site: fallbackSite,
        meta: {
          source: "deterministic-fallback",
          archetype: intent.archetype,
          modelTier: intent.modelTier,
          modelUsed: `${intent.suggestedModel} (fallback)`,
          warnings: [`LLM generation fell back cleanly: ${reason}`],
          repairedBlockCount: 0,
          droppedBlockCount: 0,
          latencyMs: Date.now() - startedAt,
        },
      };
    }
  }

  const fallbackSite = buildDeterministicFallbackSite(
    { ...input, projectId },
    intent,
  );
  return {
    site: fallbackSite,
    meta: {
      source: "deterministic-fallback",
      archetype: intent.archetype,
      modelTier: intent.modelTier,
      modelUsed: "deterministic-blueprint-v1",
      warnings: input.deterministicOnly
        ? []
        : ["No GEMINI_API_KEY configured; returned deterministic composable blueprint."],
      repairedBlockCount: 0,
      droppedBlockCount: 0,
      latencyMs: Date.now() - startedAt,
    },
  };
}
