import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type BlueprintPageSpec,
  type IndustryBlueprintCategory,
} from "../blueprints/pro-industry-blueprints-v4";
import type { ThemeModeV4 } from "../theme/theme-surface-contrast-v4";
import { buildEcommerceStorefrontPagesV5 } from "../blueprints/ecommerce-storefront-blueprint-v5";

export type V5PromptIntentCategory =
  | IndustryBlueprintCategory
  | "ecommerce";

export interface ClassifiedWebsiteIntentV5 {
  category: V5PromptIntentCategory;
  isEcommerceIntent: boolean;
  inferredBrandName: string;
  cleanedPrompt: string;
  recommendedPresetId: string;
  recommendedMode: ThemeModeV4;
  matchedBlueprintId: string;
  targetAudience: string;
  primaryCtaLabel: string;
  reasoningSummary: string;
}

export interface ArchitectPipelineStepV5 {
  id:
    | "analyzing-intent"
    | "selecting-architecture"
    | "composing-pages"
    | "applying-theme-tokens"
    | "ready";
  label: string;
  detail: string;
}

export interface HybridArchitectResultV5 {
  intent: ClassifiedWebsiteIntentV5;
  siteName: string;
  presetId: string;
  mode: ThemeModeV4;
  pages: BlueprintPageSpec[];
}

const ECOMMERCE_KEYWORDS = [
  "ecommerce",
  "e-commerce",
  "online store",
  "webstore",
  "storefront",
  "shop",
  "shopping",
  "boutique",
  "merch",
  "product catalog",
  "cart",
  "checkout",
  "watches",
  "sneakers",
  "clothing",
  "apparel",
  "skincare",
  "jewelry",
  "furniture",
];

const DIRECTORY_KEYWORDS = [
  "directory",
  "multi-tool",
  "multi tool",
  "tool hub",
  "tools hub",
  "aggregator",
  "marketplace directory",
  "listing site",
];

const AGENCY_KEYWORDS = [
  "agency",
  "studio",
  "marketing",
  "branding",
  "design firm",
  "creative",
];

const PORTFOLIO_KEYWORDS = [
  "portfolio",
  "consultant",
  "advisory",
  "freelance",
  "personal site",
  "resume",
];

const LAUNCH_KEYWORDS = [
  "launch",
  "waitlist",
  "coming soon",
  "product drop",
  "hardware",
  "release",
];

function inferBrandNameFromPrompt(prompt: string, category: V5PromptIntentCategory): string {
  const quoted = prompt.match(/["']([^"']{2,36})["']/);
  if (quoted?.[1]) return quoted[1].trim();

  const namedMatch = prompt.match(/\b(?:called|named|for)\s+([A-Z][A-Za-z0-9&\s-]{2,28})/);
  if (namedMatch?.[1]) return namedMatch[1].trim();

  switch (category) {
    case "ecommerce":
      return "Atelier Goods";
    case "ai-tool-hub":
      return "SignalStack Directory";
    case "creative-agency":
      return "Northstar Studio";
    case "consultant-portfolio":
      return "Kestrel Advisory";
    case "product-launch":
      return "Apex One";
    case "b2b-saas":
    default:
      return "VektorFlow";
  }
}

/**
 * Classifies any natural-language website prompt without ever hijacking
 * eCommerce or custom business prompts into a Multi-Tool Directory template.
 */
export function classifyWebsitePromptIntentV5(
  rawPrompt: string,
  explicitBrandName?: string,
): ClassifiedWebsiteIntentV5 {
  const cleanedPrompt = (rawPrompt || "").trim() || "Modern responsive website";
  const lower = cleanedPrompt.toLowerCase();

  let category: V5PromptIntentCategory = "b2b-saas";
  let matchedBlueprintId = "b2b-saas-enterprise-v4";
  let recommendedPresetId = "cobalt-slate";
  let recommendedMode: ThemeModeV4 = "light";
  let targetAudience = "Modern buyers and decision makers";
  let primaryCtaLabel = "Get Started";
  let reasoningSummary = "Matched SaaS & product landing architecture";

  if (ECOMMERCE_KEYWORDS.some((kw) => lower.includes(kw))) {
    category = "ecommerce";
    matchedBlueprintId = "ecommerce-storefront-v5";
    recommendedPresetId = "editorial-paper";
    recommendedMode = "light";
    targetAudience = "Online shoppers looking for curated products and fast checkout";
    primaryCtaLabel = "Shop Collection";
    reasoningSummary =
      "Detected eCommerce storefront intent — composing Home, Shop Catalog, Product, and About without tool-directory hijack.";
  } else if (DIRECTORY_KEYWORDS.some((kw) => lower.includes(kw))) {
    category = "ai-tool-hub";
    matchedBlueprintId =
      PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.category === "ai-tool-hub")?.id ||
      "b2b-saas-enterprise-v4";
    recommendedPresetId = "indigo-studio";
    recommendedMode = "dark";
    targetAudience = "Practitioners comparing tools, workflows, and benchmarks";
    primaryCtaLabel = "Browse Directory";
    reasoningSummary = "Detected curated multi-tool directory intent.";
  } else if (AGENCY_KEYWORDS.some((kw) => lower.includes(kw))) {
    category = "creative-agency";
    matchedBlueprintId =
      PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.category === "creative-agency")?.id ||
      "b2b-saas-enterprise-v4";
    recommendedPresetId = "obsidian-noir";
    recommendedMode = "dark";
    targetAudience = "Founders and marketing leaders seeking design and engineering partners";
    primaryCtaLabel = "Book Discovery Call";
    reasoningSummary = "Detected creative/digital agency intent.";
  } else if (PORTFOLIO_KEYWORDS.some((kw) => lower.includes(kw))) {
    category = "consultant-portfolio";
    matchedBlueprintId =
      PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.category === "consultant-portfolio")
        ?.id || "b2b-saas-enterprise-v4";
    recommendedPresetId = "editorial-paper";
    recommendedMode = "light";
    targetAudience = "Executive teams and prospective advisory clients";
    primaryCtaLabel = "Schedule Consultation";
    reasoningSummary = "Detected portfolio & advisory intent.";
  } else if (LAUNCH_KEYWORDS.some((kw) => lower.includes(kw))) {
    category = "product-launch";
    matchedBlueprintId =
      PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.category === "product-launch")?.id ||
      "b2b-saas-enterprise-v4";
    recommendedPresetId = "emerald-fintech";
    recommendedMode = "dark";
    targetAudience = "Early adopters and product evaluators";
    primaryCtaLabel = "Join Early Access";
    reasoningSummary = "Detected flagship product launch intent.";
  }

  const inferredBrandName =
    (explicitBrandName || "").trim() || inferBrandNameFromPrompt(cleanedPrompt, category);

  return {
    category,
    isEcommerceIntent: category === "ecommerce",
    inferredBrandName,
    cleanedPrompt,
    recommendedPresetId,
    recommendedMode,
    matchedBlueprintId,
    targetAudience,
    primaryCtaLabel,
    reasoningSummary,
  };
}

export const ARCHITECT_PIPELINE_STEPS_V5: ArchitectPipelineStepV5[] = [
  {
    id: "analyzing-intent",
    label: "Analyzing prompt intent...",
    detail: "Detecting industry model, audience, and conversion goals",
  },
  {
    id: "selecting-architecture",
    label: "Selecting layout architecture...",
    detail: "Matching multi-page structure without rigid directory hijacks",
  },
  {
    id: "composing-pages",
    label: "Composing responsive sections...",
    detail: "Assembling container-query blocks for Home and supporting pages",
  },
  {
    id: "applying-theme-tokens",
    label: "Applying WCAG AA theme tokens...",
    detail: "Binding semantic Light/Dark variables and typography",
  },
];

/**
 * Hybrid AI Architect (V5 Phase 3 & 4):
 * Runs intent classification + multi-page AST synthesis cleanly without forcing
 * a secondary Multi-Tool Directory screen.
 */
export function runHybridAiArchitectV5(input: {
  prompt: string;
  brandName?: string;
  mode?: ThemeModeV4;
}): HybridArchitectResultV5 {
  const intent = classifyWebsitePromptIntentV5(input.prompt, input.brandName);
  const mode = input.mode || intent.recommendedMode;

  if (intent.isEcommerceIntent) {
    return {
      intent,
      siteName: intent.inferredBrandName,
      presetId: intent.recommendedPresetId,
      mode,
      pages: buildEcommerceStorefrontPagesV5(intent.inferredBrandName, intent.cleanedPrompt),
    };
  }

  const bp =
    PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.category === intent.category) ||
    PRO_INDUSTRY_BLUEPRINTS_V4[0];

  const pages: BlueprintPageSpec[] = bp.pages.map((page, pageIdx) => {
    const isHome = page.slug === "/" || pageIdx === 0;
    return {
      ...page,
      seoTitle: isHome
        ? `${intent.inferredBrandName} — ${page.title}`.slice(0, 60)
        : `${page.title} | ${intent.inferredBrandName}`.slice(0, 60),
      seoDescription: intent.cleanedPrompt.slice(0, 155),
      blocks: page.blocks.map((block) => {
        const nextProps: Record<string, unknown> = { ...block.props };
        if (typeof nextProps.brandName === "string") {
          nextProps.brandName = intent.inferredBrandName;
        }
        if (isHome && block.type.includes("Hero")) {
          nextProps.heading = `${intent.inferredBrandName}: ${intent.cleanedPrompt}`;
          nextProps.primaryCtaLabel = intent.primaryCtaLabel;
        }
        if (block.type === "RichMultiColumnFooterBlock") {
          nextProps.brandName = intent.inferredBrandName;
          nextProps.tagline = intent.cleanedPrompt;
        }
        return {
          ...block,
          id: `${block.id}-v5-${pageIdx}`,
          props: nextProps,
        };
      }),
    };
  });

  return {
    intent,
    siteName: intent.inferredBrandName,
    presetId: intent.recommendedPresetId,
    mode,
    pages,
  };
}
