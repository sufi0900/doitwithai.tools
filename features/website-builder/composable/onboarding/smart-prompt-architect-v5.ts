import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type BlueprintPageSpec,
  type IndustryBlueprintCategory,
} from "../blueprints/pro-industry-blueprints-v4";
import type { ThemeModeV4 } from "../theme/theme-surface-contrast-v4";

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
      "Detected eCommerce storefront intent — composing Home, Shop Catalog, About, and Contact without tool-directory hijack.";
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

function buildEcommercePagesV5(
  brandName: string,
  prompt: string,
): BlueprintPageSpec[] {
  const shortSummary =
    prompt.length > 140 ? `${prompt.slice(0, 137).trim()}...` : prompt;

  return [
    {
      id: "ecom-home",
      slug: "/",
      title: `${brandName} — Storefront`,
      navLabel: "Home",
      seoTitle: `${brandName} | Curated Online Store`,
      seoDescription: shortSummary,
      surfaceCadenceSummary:
        "Crisp Light Header -> Warm Paper Hero -> Crisp Light Product Showcase -> Brand Tint Comparison -> Midnight Footer",
      blocks: [
        {
          id: "ecom-home-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "STORE",
            surface: "crisp-light",
            stickyBlur: true,
            showThemeToggle: true,
            primaryCtaLabel: "Shop Now",
            primaryCtaHref: "/shop",
            secondaryCtaLabel: "Collections",
            secondaryCtaHref: "/shop",
          },
        },
        {
          id: "ecom-home-hero",
          type: "SplitHeroBlock",
          props: {
            eyebrow: "NEW SEASON COLLECTION",
            heading: `${brandName}: ${shortSummary}`,
            subheading:
              "Crafted for everyday durability with transparent materials, fast shipping, and 30-day hassle-free returns.",
            primaryCtaLabel: "Shop Collection",
            primaryCtaHref: "/shop",
            secondaryCtaLabel: "Our Craft",
            secondaryCtaHref: "/about",
            surface: "warm-paper",
            layoutVariant: "asymmetric-left",
          },
        },
        {
          id: "ecom-home-bento",
          type: "AsymmetricBentoShowcase",
          props: {
            eyebrow: "FEATURED CATEGORIES",
            heading: "Designed for daily carry and lasting utility",
            subheading:
              "Explore our core product lines with verified customer ratings and modular accessories.",
            surface: "crisp-light",
          },
        },
        {
          id: "ecom-home-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
    {
      id: "ecom-shop",
      slug: "/shop",
      title: `${brandName} — Shop Catalog`,
      navLabel: "Shop",
      seoTitle: `Shop All Products | ${brandName}`,
      seoDescription: `Browse the complete ${brandName} catalog with transparent pricing and specifications.`,
      surfaceCadenceSummary: "Crisp Light Header -> Catalog Matrix -> Midnight Footer",
      blocks: [
        {
          id: "ecom-shop-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "CATALOG",
            surface: "crisp-light",
            stickyBlur: true,
            primaryCtaLabel: "View Cart",
            primaryCtaHref: "/shop",
          },
        },
        {
          id: "ecom-shop-matrix",
          type: "CategorizedComparisonMatrixBlock",
          props: {
            eyebrow: "PRODUCT CATALOG",
            heading: "Compare flagship editions",
            subheading:
              "Side-by-side materials, warranty coverage, and fulfillment specs.",
            surface: "warm-paper",
          },
        },
        {
          id: "ecom-shop-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
    {
      id: "ecom-about",
      slug: "/about",
      title: `About ${brandName}`,
      navLabel: "About",
      seoTitle: `About ${brandName}`,
      seoDescription: `Learn how ${brandName} designs, tests, and ships every order.`,
      surfaceCadenceSummary: "Crisp Light Header -> Brand Story -> Midnight Footer",
      blocks: [
        {
          id: "ecom-about-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "STORY",
            surface: "crisp-light",
            stickyBlur: true,
          },
        },
        {
          id: "ecom-about-hero",
          type: "SplitHeroBlock",
          props: {
            eyebrow: "OUR STANDARD",
            heading: `Built to last beyond seasonal trends.`,
            subheading: `Every ${brandName} release undergoes multi-stage quality inspection before leaving our studio.`,
            primaryCtaLabel: "Explore Shop",
            primaryCtaHref: "/shop",
            surface: "crisp-light",
          },
        },
        {
          id: "ecom-about-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
  ];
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
 * Hybrid AI Architect (V5 Phase 3):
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
      pages: buildEcommercePagesV5(intent.inferredBrandName, intent.cleanedPrompt),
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
