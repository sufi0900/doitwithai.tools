"use client";

import React from "react";
import type { Config } from "@puckeditor/core";
import { BlockErrorBoundary } from "./BlockErrorBoundary";
import {
  composableRenderConfig,
  type ComposableBlockComponents,
} from "./registry";
import { COMPOSABLE_BLOCK_CATEGORIES } from "./schema";
import {
  BORDER_SELECT_OPTIONS,
  ICON_SELECT_OPTIONS,
  SHADOW_SELECT_OPTIONS,
  SURFACE_SELECT_OPTIONS,
} from "./tokens";
import {
  V4_PUCK_COMPONENT_CONFIGS,
  V4_BLOCK_CATEGORIES,
  V4_PUCK_RENDER_REGISTRY,
  ComposableSiteThemeScope,
  type V4BlockTypeName,
} from "./v4-unified-extension";

function wrapWithEditorBoundary<T extends { id?: string }>(
  blockType: keyof ComposableBlockComponents,
  renderFn: (props: T) => React.ReactElement,
) {
  return function EditorSafeBlock(props: T): React.ReactElement {
    return (
      <BlockErrorBoundary
        blockType={blockType}
        blockId={typeof props?.id === "string" ? props.id : undefined}
        isEditor
      >
        {renderFn(props)}
      </BlockErrorBoundary>
    );
  };
}

function wrapRender<K extends keyof ComposableBlockComponents>(key: K) {
  return wrapWithEditorBoundary(
    key,
    composableRenderConfig.components[key].render as unknown as (
      props: ComposableBlockComponents[K],
    ) => React.ReactElement,
  );
}

const surfaceField = {
  type: "select" as const,
  label: "Surface Theme",
  options: SURFACE_SELECT_OPTIONS,
};

const borderField = {
  type: "select" as const,
  label: "Card Border",
  options: BORDER_SELECT_OPTIONS,
};

const shadowField = {
  type: "select" as const,
  label: "Card Shadow",
  options: SHADOW_SELECT_OPTIONS,
};

const columnsField234 = {
  type: "radio" as const,
  label: "Columns",
  options: [
    { label: "2 Col", value: 2 },
    { label: "3 Col", value: 3 },
    { label: "4 Col", value: 4 },
  ],
};

const iconSelectField = {
  type: "select" as const,
  label: "Icon",
  options: ICON_SELECT_OPTIONS,
};

export const composableEditorConfig: Config<
  ComposableBlockComponents,
  { title?: string; themeMode?: string }
> = {
  root: {
    fields: {
      title: { type: "text", label: "Page Title" },
    },
    render: ({ children, themeMode }) => (
      <ComposableSiteThemeScope
        presetId="cobalt-slate"
        mode={themeMode === "dark" ? "dark" : "light"}
      >
        {children}
      </ComposableSiteThemeScope>
    ),
  },

  categories: {
    toolWebsite: {
      title: "Tool Website Blocks",
      defaultExpanded: true,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.toolWebsite],
    },
    heroes: {
      title: "Heroes",
      defaultExpanded: true,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.heroes],
    },
    marketing: {
      title: "Content & Marketing",
      defaultExpanded: false,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.marketing],
    },
    layout: {
      title: "Layout & Navigation",
      defaultExpanded: false,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.layout],
    },
    dataCharts: {
      title: "Data, Grids & Charts",
      defaultExpanded: false,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.dataCharts],
    },
    mediaInteractive: {
      title: "Media & Interactive",
      defaultExpanded: false,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.mediaInteractive],
    },
    formsConversion: {
      title: "Forms & Conversion",
      defaultExpanded: false,
      components: [...COMPOSABLE_BLOCK_CATEGORIES.formsConversion],
    },
    v4Navigation: {
      title: "Pro Navigation & Structure",
      defaultExpanded: false,
      components: [...V4_BLOCK_CATEGORIES.navigationAndStructure],
    },
    v4Showcase: {
      title: "Pro Showcase & Diagrams",
      defaultExpanded: false,
      components: [...V4_BLOCK_CATEGORIES.showcaseAndLayout],
    },
    v4Conversion: {
      title: "Pro Conversion & Quizzes",
      defaultExpanded: false,
      components: [...V4_BLOCK_CATEGORIES.conversionAndInteractive],
    },
    v4Trust: {
      title: "Pro Trust & Authority",
      defaultExpanded: false,
      components: [...V4_BLOCK_CATEGORIES.trustAndAuthority],
    },
    other: {
      visible: false,
    },
  },

  components: {
    SiteHeader: {
      label: "Site Header",
      defaultProps: {
        brandName: "DoItWithAI Studio",
        logoText: "DW",
        surface: "crisp-light",
        links: [
          { label: "Tools", href: "/tools" },
          { label: "Guides", href: "/ai-seo" },
          { label: "Pricing", href: "/pricing" },
        ],
        ctaLabel: "Open Tools",
        ctaHref: "/tools",
      },
      fields: {
        brandName: { type: "text", label: "Brand Name" },
        logoText: { type: "text", label: "Monogram (2 chars)" },
        surface: surfaceField,
        ctaLabel: { type: "text", label: "Primary Button Label" },
        ctaHref: { type: "text", label: "Primary Button URL" },
        links: {
          type: "array",
          label: "Navigation Links (max 5)",
          arrayFields: {
            label: { type: "text", label: "Label" },
            href: { type: "text", label: "URL" },
          },
        },
      },
      render: wrapRender("SiteHeader"),
    },

    SiteFooter: {
      label: "Site Footer",
      defaultProps: {
        brandName: "DoItWithAI Studio",
        tagline:
          "Structured websites and interactive AI tools running fast on edge-cached server components.",
        surface: "matte-dark",
        columns: [
          {
            title: "Product",
            links: [
              { label: "AI Tools", href: "/tools" },
              { label: "Website Builder", href: "/ai-website-builder" },
            ],
          },
          {
            title: "Resources",
            links: [
              { label: "AI SEO Guides", href: "/ai-seo" },
              { label: "Pricing", href: "/pricing" },
            ],
          },
        ],
        copyright: "© 2026 DoItWithAI. Built with Composable Engine.",
      },
      fields: {
        brandName: { type: "text", label: "Brand Name" },
        tagline: { type: "textarea", label: "Tagline" },
        surface: surfaceField,
        copyright: { type: "text", label: "Copyright Line" },
        columns: {
          type: "array",
          label: "Footer Columns",
          arrayFields: {
            title: { type: "text", label: "Column Title" },
            links: {
              type: "array",
              label: "Links",
              arrayFields: {
                label: { type: "text", label: "Label" },
                href: { type: "text", label: "URL" },
              },
            },
          },
        },
      },
      render: wrapRender("SiteFooter"),
    },

    ContainerSection: {
      label: "Container Section",
      defaultProps: {
        surface: "crisp-light",
        width: "standard",
        padding: "standard",
        eyebrow: "SECTION CONTAINER",
        heading: "Structured Content Container",
        body: "Use a container band to introduce a page section with predictable width and vertical rhythm.",
        ctaLabel: "",
        ctaHref: "#",
      },
      fields: {
        surface: surfaceField,
        width: {
          type: "radio",
          label: "Container Width",
          options: [
            { label: "Narrow", value: "narrow" },
            { label: "Standard", value: "standard" },
            { label: "Wide", value: "wide" },
          ],
        },
        padding: {
          type: "radio",
          label: "Vertical Padding",
          options: [
            { label: "Compact", value: "compact" },
            { label: "Standard", value: "standard" },
            { label: "Spacious", value: "spacious" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        body: { type: "textarea", label: "Body Copy" },
        ctaLabel: { type: "text", label: "Button Label (Optional)" },
        ctaHref: { type: "text", label: "Button URL" },
      },
      render: wrapRender("ContainerSection"),
    },

    TwoColumnSplit: {
      label: "Two-Column Split",
      defaultProps: {
        surface: "crisp-light",
        ratio: "50-50",
        mediaPosition: "right",
        eyebrow: "SYSTEM ARCHITECTURE",
        heading: "Pair Narrative Clarity With Concrete Proof",
        body: "Explain outcomes cleanly on one side while surfacing a structured benchmark panel opposite it.",
        bullets: [
          { text: "Zero raw code execution or fragile JSX syntax" },
          { text: "WCAG AA surface contrast tokens across themes" },
          { text: "Direct routing into dedicated interactive workspaces" },
        ],
        ctaLabel: "Explore Tools",
        ctaHref: "/tools",
        panelTitle: "Edge-Cached Public Delivery",
        panelCaption:
          "Published composable routes stream static server-rendered HTML while keeping visual studio editing fast.",
        panelStatValue: "< 5 ms",
        panelStatLabel: "Target Cached SSR Hit",
      },
      fields: {
        surface: surfaceField,
        ratio: {
          type: "radio",
          label: "Column Ratio",
          options: [
            { label: "50 / 50", value: "50-50" },
            { label: "60 / 40", value: "60-40" },
            { label: "40 / 60", value: "40-60" },
          ],
        },
        mediaPosition: {
          type: "radio",
          label: "Panel Side",
          options: [
            { label: "Right", value: "right" },
            { label: "Left", value: "left" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        body: { type: "textarea", label: "Body" },
        bullets: {
          type: "array",
          label: "Checklist Items",
          arrayFields: {
            text: { type: "text", label: "Bullet" },
          },
        },
        ctaLabel: { type: "text", label: "CTA Label" },
        ctaHref: { type: "text", label: "CTA URL" },
        panelTitle: { type: "text", label: "Panel Title" },
        panelCaption: { type: "textarea", label: "Panel Description" },
        panelStatValue: { type: "text", label: "Panel Stat Value" },
        panelStatLabel: { type: "text", label: "Panel Stat Label" },
      },
      render: wrapRender("TwoColumnSplit"),
    },

    GridColumns: {
      label: "Grid Columns",
      defaultProps: {
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Structured Column Grid",
        subheading: "Organize capabilities, workflows, or resources evenly across columns.",
        items: [
          {
            icon: "layers",
            badge: "AST",
            title: "Typed Block Schema",
            description: "Every block validates cleanly with strict enums and fallback boundaries.",
            linkLabel: "Learn more",
            href: "/tools",
          },
          {
            icon: "zap",
            badge: "RSC",
            title: "Fast Server HTML",
            description: "Visitors receive cached server-rendered HTML with minimal client bundle overhead.",
            linkLabel: "Learn more",
            href: "/tools",
          },
          {
            icon: "shield",
            badge: "Safe",
            title: "URL & Fault Guards",
            description: "Malformed links and partial JSON degrade cleanly per block without white screens.",
            linkLabel: "Learn more",
            href: "/tools",
          },
        ],
      },
      fields: {
        columns: columnsField234,
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        items: {
          type: "array",
          label: "Grid Items",
          arrayFields: {
            icon: iconSelectField,
            badge: { type: "text", label: "Badge" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
            linkLabel: { type: "text", label: "Link Label (Optional)" },
            href: { type: "text", label: "Link URL" },
          },
        },
      },
      render: wrapRender("GridColumns"),
    },

    SpacerDivider: {
      label: "Spacer & Divider",
      defaultProps: {
        surface: "crisp-light",
        height: "md",
        line: "hairline",
        label: "NEXT SECTION",
      },
      fields: {
        surface: surfaceField,
        height: {
          type: "radio",
          label: "Spacing",
          options: [
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
          ],
        },
        line: {
          type: "radio",
          label: "Divider Style",
          options: [
            { label: "Hairline", value: "hairline" },
            { label: "Labeled", value: "labeled" },
            { label: "Blank Space", value: "none" },
          ],
        },
        label: { type: "text", label: "Divider Label (when Labeled)" },
      },
      render: wrapRender("SpacerDivider"),
    },

    HeroSplitMedia: {
      label: "Hero: Split Media",
      defaultProps: {
        variant: "crisp-light",
        mediaPosition: "right",
        eyebrow: "STRUCTURED LANDING HERO",
        heading: "Ship Credible Tool & SaaS Pages Without Visual Clutter",
        subheading:
          "Pair high-contrast typography with a focused product panel or verified preview media.",
        primaryCtaLabel: "Explore Interactive Tools",
        primaryCtaHref: "/tools",
        secondaryCtaLabel: "Read Guides",
        secondaryCtaHref: "/ai-seo",
        imageUrl: "",
        imageAlt: "Product preview card",
        highlightTitle: "Verified System Readiness",
        metricValue: "100%",
        metricLabel: "RSC Safe",
        highlights: [
          { label: "Zero runtime JSX compilation or brittle templates" },
          { label: "Consistent Light & Dark surface tokens across sections" },
          { label: "Direct deep links into full interactive tools" },
        ],
      },
      fields: {
        variant: surfaceField,
        mediaPosition: {
          type: "radio",
          label: "Visual Side",
          options: [
            { label: "Right", value: "right" },
            { label: "Left", value: "left" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        secondaryCtaLabel: { type: "text", label: "Secondary Button Label" },
        secondaryCtaHref: { type: "text", label: "Secondary Button URL" },
        imageUrl: { type: "text", label: "Image URL (Optional, leave blank for Spec Panel)" },
        imageAlt: { type: "text", label: "Image Alt Text" },
        highlightTitle: { type: "text", label: "Panel Title" },
        metricValue: { type: "text", label: "Metric Value" },
        metricLabel: { type: "text", label: "Metric Label" },
        highlights: {
          type: "array",
          label: "Checklist Items",
          arrayFields: {
            label: { type: "text", label: "Point" },
          },
        },
      },
      render: wrapRender("HeroSplitMedia"),
    },

    HeroCenteredEditorial: {
      label: "Hero: Centered Editorial",
      defaultProps: {
        variant: "warm-paper",
        eyebrow: "EDITORIAL SERIES",
        heading: "Built for Clarity, Search Intent & Real Execution",
        subheading:
          "Front-load your value proposition cleanly with generous editorial whitespace and focused actions.",
        primaryCtaLabel: "Start Building",
        primaryCtaHref: "/tools",
        secondaryCtaLabel: "View Methodology",
        secondaryCtaHref: "/ai-seo",
        metaLine: "Zero signup required · Platform Default API enabled",
      },
      fields: {
        variant: surfaceField,
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        secondaryCtaLabel: { type: "text", label: "Secondary Button Label" },
        secondaryCtaHref: { type: "text", label: "Secondary Button URL" },
        metaLine: { type: "text", label: "Trust Meta Line" },
      },
      render: wrapRender("HeroCenteredEditorial"),
    },

    HeroMatteDarkPrompt: {
      label: "Hero: Matte Dark Prompt",
      defaultProps: {
        eyebrow: "INSTANT WORKSPACE ROUTER",
        heading: "Describe Your SEO or Content Task in Seconds",
        subheading:
          "Jump straight to interactive audits, structured data validators, or SERP optimization tools.",
        placeholder: "Search meta title checker, JSON-LD schema, SEO audit...",
        ctaLabel: "Find Tool",
        targetHref: "/tools",
        presets: [
          { label: "On-Page SEO Audit", query: "on-page seo analyzer" },
          { label: "Meta Title Checker", query: "meta title" },
          { label: "Schema Validator", query: "json-ld schema" },
        ],
      },
      fields: {
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        placeholder: { type: "text", label: "Input Placeholder" },
        ctaLabel: { type: "text", label: "Submit Label" },
        targetHref: { type: "text", label: "Target Directory URL" },
        presets: {
          type: "array",
          label: "Quick Preset Chips",
          arrayFields: {
            label: { type: "text", label: "Chip Label" },
            query: { type: "text", label: "Search Query" },
          },
        },
      },
      render: wrapRender("HeroMatteDarkPrompt"),
    },

    HeroProductShowcase: {
      label: "Hero: Product Showcase",
      defaultProps: {
        variant: "crisp-light",
        eyebrow: "PRODUCT BENCHMARK",
        heading: "Measure Real Capabilities Above the Fold",
        subheading:
          "Pair clear editorial copy with structured tabular-nums benchmarks inside a single hairline frame.",
        primaryCtaLabel: "Launch Workspace",
        primaryCtaHref: "/tools/on-page-ai-seo-analyzer",
        showcaseTitle: "Composable Website Telemetry",
        showcaseBadge: "Edge Ready",
        stats: [
          { value: "27", label: "Phase C2 Blocks" },
          { value: "< 5ms", label: "Cached Edge SSR" },
          { value: "100%", label: "MIT / ISC Licensed" },
          { value: "0", label: "Raw Eval Calls" },
        ],
      },
      fields: {
        variant: surfaceField,
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        showcaseTitle: { type: "text", label: "Showcase Panel Title" },
        showcaseBadge: { type: "text", label: "Showcase Badge" },
        stats: {
          type: "array",
          label: "Benchmark Metrics",
          arrayFields: {
            value: { type: "text", label: "Value" },
            label: { type: "text", label: "Label" },
          },
        },
      },
      render: wrapRender("HeroProductShowcase"),
    },

    HeroMinimalTypographic: {
      label: "Hero: Minimal Typographic",
      defaultProps: {
        variant: "crisp-light",
        align: "left",
        heading: "Clean Editorial Page Header",
        subheading:
          "Zero noise, solid ink typography, and one focused next step for readers.",
        primaryCtaLabel: "Browse Directory",
        primaryCtaHref: "/tools",
        metaNote: "Updated for 2026 standards",
      },
      fields: {
        variant: surfaceField,
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
          ],
        },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        metaNote: { type: "text", label: "Inline Note" },
      },
      render: wrapRender("HeroMinimalTypographic"),
    },

    FeatureBentoGrid: {
      label: "Feature Bento Grid",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Bento Feature Grid",
        subheading: "Pair a primary spotlight card with structured supporting capabilities.",
        leadBadge: "Core System",
        leadTitle: "Bidirectional Visual Editing Without Rebuilding Templates",
        leadDescription:
          "Every layout edits visually in Puck while streaming clean, edge-cached HTML to visitors.",
        leadMetric: "Zero Lock-In",
        items: [
          {
            icon: "layers",
            badge: "Modular",
            title: "Discrete Style Tokens",
            description: "Restricts surfaces and shadows to verified WCAG combinations.",
          },
          {
            icon: "shield",
            badge: "Resilient",
            title: "Per-Block Boundaries",
            description: "Isolates block errors gracefully without taking down sibling sections.",
          },
          {
            icon: "wrench",
            badge: "Tools",
            title: "Authentic Tool Routing",
            description: "Links seamlessly into full interactive /tools/[slug] workspaces.",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Section Heading" },
        subheading: { type: "textarea", label: "Section Subheading" },
        leadBadge: { type: "text", label: "Lead Card Badge" },
        leadTitle: { type: "text", label: "Lead Card Title" },
        leadDescription: { type: "textarea", label: "Lead Card Description" },
        leadMetric: { type: "text", label: "Lead Card Metric" },
        items: {
          type: "array",
          label: "Supporting Cards",
          arrayFields: {
            icon: iconSelectField,
            badge: { type: "text", label: "Badge" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
          },
        },
      },
      render: wrapRender("FeatureBentoGrid"),
    },

    IconCardGrid: {
      label: "Icon Card Grid",
      defaultProps: {
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Clean 4-Element Workflow Cards",
        subheading: "Icon + title, 2-line description, category meta, and quiet link cue.",
        items: [
          {
            icon: "search",
            badge: "Audit",
            title: "Page SEO Inspection",
            description: "Verify heading hierarchy, snippet fit, and structured entity coverage.",
            ctaLabel: "Open",
            href: "/tools/on-page-ai-seo-analyzer",
          },
          {
            icon: "code",
            badge: "JSON-LD",
            title: "Schema Generation",
            description: "Produce valid Schema.org graphs ready for rich snippet verification.",
            ctaLabel: "Open",
            href: "/tools/schema-markup-generator",
          },
          {
            icon: "file-text",
            badge: "Writing",
            title: "Readability & E-E-A-T",
            description: "Highlight dense sentences and sharpen clarity with immediate feedback.",
            ctaLabel: "Open",
            href: "/tools/readability-checker",
          },
        ],
      },
      fields: {
        columns: columnsField234,
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        items: {
          type: "array",
          label: "Cards",
          arrayFields: {
            icon: iconSelectField,
            badge: { type: "text", label: "Category Meta" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
            ctaLabel: { type: "text", label: "Link Label" },
            href: { type: "text", label: "Link URL" },
          },
        },
      },
      render: wrapRender("IconCardGrid"),
    },

    PricingTierTable: {
      label: "Pricing Tier Table",
      defaultProps: {
        surface: "crisp-light",
        heading: "Clear Pricing Tiers",
        subheading: "Only one recommended plan receives a solid primary highlight CTA.",
        tiers: [
          {
            name: "Starter",
            price: "$0",
            period: "/ month",
            description: "Manual visual composer and static publishing.",
            badge: "Free",
            highlighted: false,
            ctaLabel: "Get Started",
            ctaHref: "/ai-website-builder",
            features: [
              { text: "Visual drag-and-drop editing" },
              { text: "Multi-page routing" },
            ],
          },
          {
            name: "Pro Creator",
            price: "$12",
            period: "/ month",
            description: "Full AI Website Agent credits and synced Writer workflow.",
            badge: "Popular",
            highlighted: true,
            ctaLabel: "Choose Pro",
            ctaHref: "/pricing",
            features: [
              { text: "100 monthly AI layout agent credits" },
              { text: "Synced AI Content Writer guides" },
            ],
          },
          {
            name: "Pro Plus",
            price: "$29",
            period: "/ month",
            description: "For agencies scaling multiple client sites and directories.",
            badge: "Agency",
            highlighted: false,
            ctaLabel: "Learn More",
            ctaHref: "/pricing",
            features: [
              { text: "400 monthly AI layout agent credits" },
              { text: "Priority routing & exports" },
            ],
          },
        ],
      },
      fields: {
        surface: surfaceField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        tiers: {
          type: "array",
          label: "Pricing Tiers",
          arrayFields: {
            name: { type: "text", label: "Tier Name" },
            price: { type: "text", label: "Price" },
            period: { type: "text", label: "Billing Period" },
            badge: { type: "text", label: "Badge" },
            description: { type: "textarea", label: "Description" },
            highlighted: {
              type: "radio",
              label: "Highlighted Tier",
              options: [
                { label: "No", value: false },
                { label: "Yes", value: true },
              ],
            },
            ctaLabel: { type: "text", label: "Button Label" },
            ctaHref: { type: "text", label: "Button URL" },
            features: {
              type: "array",
              label: "Included Features",
              arrayFields: {
                text: { type: "text", label: "Feature" },
              },
            },
          },
        },
      },
      render: wrapRender("PricingTierTable"),
    },

    TestimonialCarousel: {
      label: "Testimonial Carousel (Embla)",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Trusted by SEO Teams & Product Builders",
        subheading: "Interactive MIT Embla slider with keyboard-accessible navigation controls.",
        items: [
          {
            metric: "3x Faster Launch",
            quote:
              "We composed a full 4-page SEO tool hub in minutes without writing fragile layout code.",
            author: "Maya Lin",
            role: "Growth Lead",
            company: "Northstar SEO",
          },
          {
            metric: "0 Layout Bugs",
            quote:
              "Every section stays readable in both Light and Dark modes on mobile and desktop.",
            author: "Daniel Brooks",
            role: "Engineering Lead",
            company: "Verge Labs",
          },
          {
            metric: "Authentic Tools",
            quote:
              "Visitors move cleanly from directory search straight into working browser tools.",
            author: "Sana Patel",
            role: "SEO Strategist",
            company: "RankCraft",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        items: {
          type: "array",
          label: "Testimonials",
          arrayFields: {
            metric: { type: "text", label: "Outcome Metric" },
            quote: { type: "textarea", label: "Quote" },
            author: { type: "text", label: "Author" },
            role: { type: "text", label: "Role" },
            company: { type: "text", label: "Company" },
          },
        },
      },
      render: wrapRender("TestimonialCarousel"),
    },

    LogoCloud: {
      label: "Logo Cloud",
      defaultProps: {
        surface: "warm-paper",
        variant: "row",
        heading: "Powered by Permissive Production Primitives",
        logos: [
          { name: "Puck Core", category: "Visual Editor" },
          { name: "Embla Carousel", category: "Sliders" },
          { name: "Next.js RSC", category: "Server HTML" },
          { name: "Zod Schema", category: "AST Validation" },
        ],
      },
      fields: {
        surface: surfaceField,
        variant: {
          type: "radio",
          label: "Layout",
          options: [
            { label: "Inline Row", value: "row" },
            { label: "Structured Grid", value: "grid" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        logos: {
          type: "array",
          label: "Partner Items",
          arrayFields: {
            name: { type: "text", label: "Name" },
            category: { type: "text", label: "Subtitle" },
          },
        },
      },
      render: wrapRender("LogoCloud"),
    },

    ComparisonTable: {
      label: "Comparison Table",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        heading: "Structured Comparison",
        subheading: "Compare approaches clearly in one scannable hairline table.",
        primaryColumnLabel: "Composable Engine",
        secondaryColumnLabel: "Manual Codegen",
        rows: [
          {
            feature: "Visual + AI Editing",
            primaryValue: "Shared Block AST + Undo",
            secondaryValue: "Fragile round-trips",
          },
          {
            feature: "Cloudflare Workers Runtime",
            primaryValue: "Edge-cached RSC HTML",
            secondaryValue: "Client bundle heavy",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryColumnLabel: { type: "text", label: "Primary Column Label" },
        secondaryColumnLabel: { type: "text", label: "Secondary Column Label" },
        rows: {
          type: "array",
          label: "Comparison Rows",
          arrayFields: {
            feature: { type: "text", label: "Feature" },
            primaryValue: { type: "text", label: "Primary Value" },
            secondaryValue: { type: "text", label: "Secondary Value" },
          },
        },
      },
      render: wrapRender("ComparisonTable"),
    },

    TimelineSteps: {
      label: "Timeline Steps",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        layout: "horizontal",
        heading: "Execution Steps",
        subheading: "Walk visitors through a numbered process clearly.",
        steps: [
          {
            stepNumber: "01",
            duration: "Minute 1",
            title: "Select Verified Blocks",
            description: "Pick heroes, tool hubs, pricing tables, or FAQs from categorized panels.",
          },
          {
            stepNumber: "02",
            duration: "Minute 2",
            title: "Connect Tool Catalog",
            description: "Embed real searchable directory grids linking to interactive workspaces.",
          },
          {
            stepNumber: "03",
            duration: "Minute 3",
            title: "Customize & Preview",
            description: "Switch surface contrast, column counts, and responsive viewports live.",
          },
          {
            stepNumber: "04",
            duration: "Publish",
            title: "Deliver Fast Edge HTML",
            description: "Serve clean RSC pages with zero build latency.",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        layout: {
          type: "radio",
          label: "Orientation",
          options: [
            { label: "Horizontal Grid", value: "horizontal" },
            { label: "Vertical Stack", value: "vertical" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        steps: {
          type: "array",
          label: "Steps",
          arrayFields: {
            stepNumber: { type: "text", label: "Step Number" },
            duration: { type: "text", label: "Timing / Tag" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
          },
        },
      },
      render: wrapRender("TimelineSteps"),
    },

    FaqAccordion: {
      label: "FAQ Accordion",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        heading: "Frequently Asked Questions",
        subheading: "Accessible accordion list with keyboard toggle controls.",
        defaultOpenFirst: true,
        items: [
          {
            question: "Are the 16 existing signature templates untouched?",
            answer:
              "Yes. Composable websites run in a completely isolated engine with dedicated routes and schemas.",
          },
          {
            question: "How do tool cards connect to full tools?",
            answer:
              "Every tool card links directly to its authentic /tools/[slug] workspace with Platform Default API support.",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        defaultOpenFirst: {
          type: "radio",
          label: "Open First Question on Load",
          options: [
            { label: "Yes", value: true },
            { label: "No", value: false },
          ],
        },
        items: {
          type: "array",
          label: "FAQ Items",
          arrayFields: {
            question: { type: "text", label: "Question" },
            answer: { type: "textarea", label: "Answer" },
          },
        },
      },
      render: wrapRender("FaqAccordion"),
    },

    RichTextArticle: {
      label: "Rich Text Article",
      defaultProps: {
        surface: "crisp-light",
        width: "editorial",
        eyebrow: "EDITORIAL NOTE",
        heading: "Design Around Reading Measure & Restraint",
        lead: "Keep long-form reading columns centered at roughly 60–75 characters per line for effortless scanning.",
        body:
          "Structured sections give authors complete control over hierarchy without hand-coding media queries.\n\nUse optional callout boxes sparingly to surface key takeaways or direct methodology notes.",
        calloutTitle: "Editorial Principle",
        calloutBody:
          "Readable typography and crisp hairline contrast convert better than decorative gradients.",
      },
      fields: {
        surface: surfaceField,
        width: {
          type: "radio",
          label: "Column Measure",
          options: [
            { label: "Editorial (720px)", value: "editorial" },
            { label: "Wide", value: "wide" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        lead: { type: "textarea", label: "Lead Paragraph" },
        body: { type: "textarea", label: "Article Body (blank line between paragraphs)" },
        calloutTitle: { type: "text", label: "Callout Title (Optional)" },
        calloutBody: { type: "textarea", label: "Callout Copy (Optional)" },
      },
      render: wrapRender("RichTextArticle"),
    },

    CtaBanner: {
      label: "CTA Banner",
      defaultProps: {
        variant: "cobalt",
        heading: "Start Building Your Next Page",
        description:
          "Combine reusable marketing blocks with real catalog tools in minutes.",
        buttonLabel: "Explore Tools",
        buttonHref: "/tools",
      },
      fields: {
        variant: {
          type: "select",
          label: "Banner Style",
          options: [
            { label: "Cobalt Accent", value: "cobalt" },
            { label: "Matte Dark", value: "matte-dark" },
            { label: "Crisp Light", value: "crisp-light" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        description: { type: "textarea", label: "Description" },
        buttonLabel: { type: "text", label: "Button Label" },
        buttonHref: { type: "text", label: "Button URL" },
      },
      render: wrapRender("CtaBanner"),
    },

    ToolHubHeroBlock: {
      label: "Tool Hub Hero (5 Variants)",
      defaultProps: {
        variant: "matte-search-first",
        eyebrow: "FLAGSHIP MULTI-TOOL HERO",
        heading: "Free AI SEO & Content Optimization Hub",
        subheading:
          "Search live interactive tools below and jump straight into any dedicated workspace with Platform Default API enabled.",
        searchPlaceholder: "Search On-Page Analyzer, Meta Title, Schema Generator...",
        primaryCtaLabel: "Launch Featured Tool",
        primaryCtaHref: "/tools/on-page-ai-seo-analyzer",
        toolSlugsCsv:
          "on-page-ai-seo-analyzer,meta-title-generator,schema-markup-generator,keyword-clustering-tool,readability-checker,ai-faq-generator",
        maxQuickTools: 6,
      },
      fields: {
        variant: {
          type: "select",
          label: "Hero Style Variant",
          options: [
            { label: "Matte Search First", value: "matte-search-first" },
            { label: "Split Live Mini Preview", value: "split-live-mini" },
            { label: "Centered Editorial", value: "centered-editorial" },
            { label: "Bento Quick Launch", value: "bento-quick-launch" },
            { label: "Minimal Typographic", value: "minimal-typographic" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        searchPlaceholder: { type: "text", label: "Search Placeholder" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Fallback URL" },
        toolSlugsCsv: { type: "text", label: "Tool Slugs (comma-separated)" },
        maxQuickTools: { type: "number", label: "Max Quick Tools", min: 1, max: 12 },
      },
      render: wrapRender("ToolHubHeroBlock"),
    },

    ToolDirectoryGridBlock: {
      label: "Tool Directory Grid (5 Styles)",
      defaultProps: {
        variant: "clean-4-element",
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Interactive Tool Directory",
        subheading: "Filter live catalog tools and launch full interactive workspaces.",
        categorySlug: "all",
        toolSlugsCsv: "",
        maxItems: 9,
        showSearch: true,
      },
      fields: {
        variant: {
          type: "select",
          label: "Grid / Card Variant",
          options: [
            { label: "Clean 4-Element Cards", value: "clean-4-element" },
            { label: "Compact Icon Row (Raycast)", value: "compact-icon-row" },
            { label: "Category Buckets (Ahrefs)", value: "category-buckets" },
            { label: "Bento Featured", value: "bento-featured" },
            { label: "Searchable Table", value: "searchable-table" },
          ],
        },
        columns: columnsField234,
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        categorySlug: {
          type: "select",
          label: "Initial Category Filter",
          options: [
            { label: "All Categories", value: "all" },
            { label: "AI SEO", value: "ai-seo" },
            { label: "Content Writing", value: "content-writing" },
            { label: "Content Conversion", value: "content-conversion" },
            { label: "Productivity", value: "productivity" },
          ],
        },
        toolSlugsCsv: { type: "text", label: "Specific Tool Slugs CSV (Optional)" },
        maxItems: { type: "number", label: "Max Tools", min: 1, max: 24 },
        showSearch: {
          type: "radio",
          label: "Show Search & Category Bar",
          options: [
            { label: "Yes", value: true },
            { label: "No", value: false },
          ],
        },
      },
      render: wrapRender("ToolDirectoryGridBlock"),
    },

    SingleToolHeroWorkspaceBlock: {
      label: "Single Tool Hero Workspace",
      defaultProps: {
        layout: "overlapping-card",
        surface: "crisp-light",
        toolSlug: "on-page-ai-seo-analyzer",
        eyebrow: "DEDICATED MICRO-TOOL",
        heading: "On-Page AI SEO Analyzer",
        subheading:
          "Run a quick check inline or launch the full 28-point interactive studio on /tools/on-page-ai-seo-analyzer.",
        inputLabel: "Keyword, URL, or content draft",
        defaultInput: "on-page seo audit checklist for landing pages",
        runButtonLabel: "Run Quick Preview",
      },
      fields: {
        layout: {
          type: "select",
          label: "Workspace Layout",
          options: [
            { label: "Overlapping Card (Ahrefs)", value: "overlapping-card" },
            { label: "Split Input & Output", value: "split-input-preview" },
            { label: "Full-Bleed Band", value: "full-bleed" },
          ],
        },
        surface: surfaceField,
        toolSlug: { type: "text", label: "Catalog Tool Slug" },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Headline" },
        subheading: { type: "textarea", label: "Subheading" },
        inputLabel: { type: "text", label: "Input Label" },
        defaultInput: { type: "textarea", label: "Default Input Value" },
        runButtonLabel: { type: "text", label: "Run Button Label" },
      },
      render: wrapRender("SingleToolHeroWorkspaceBlock"),
    },

    ToolCategorySpotlightBlock: {
      label: "Tool Category Spotlight",
      defaultProps: {
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        categorySlug: "ai-seo",
        heading: "AI SEO Category Spotlight",
        subheading:
          "Curated tools pulled live from the verified catalog for this category.",
        maxItems: 3,
        ctaLabel: "View Category Directory",
      },
      fields: {
        columns: columnsField234,
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        categorySlug: {
          type: "select",
          label: "Catalog Category",
          options: [
            { label: "AI SEO", value: "ai-seo" },
            { label: "Content Writing", value: "content-writing" },
            { label: "Content Conversion", value: "content-conversion" },
            { label: "Productivity", value: "productivity" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        maxItems: { type: "number", label: "Max Tools", min: 1, max: 12 },
        ctaLabel: { type: "text", label: "Category Link Label" },
      },
      render: wrapRender("ToolCategorySpotlightBlock"),
    },

    ToolComparisonMatrixBlock: {
      label: "Tool Comparison Matrix",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        heading: "Compare Interactive Tools Side-by-Side",
        subheading:
          "Highlight capabilities, output specs, and direct /tools/[slug] links.",
        toolSlugsCsv:
          "on-page-ai-seo-analyzer,meta-title-generator,schema-markup-generator",
        maxTools: 3,
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        toolSlugsCsv: { type: "text", label: "Tool Slugs (comma-separated)" },
        maxTools: { type: "number", label: "Max Tools (2–4)", min: 2, max: 4 },
      },
      render: wrapRender("ToolComparisonMatrixBlock"),
    },

    SyncedWriterBlogGridBlock: {
      label: "Synced Writer Blog Grid",
      defaultProps: {
        variant: "editorial-cards",
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Guides Synced from AI Content Writer",
        subheading:
          "Publish articles in 1 click from AI Content Writer straight into your composable site.",
        posts: [],
      },
      fields: {
        variant: {
          type: "select",
          label: "Blog Layout Variant",
          options: [
            { label: "Editorial Cards", value: "editorial-cards" },
            { label: "Magazine Featured", value: "magazine-featured" },
            { label: "Compact List", value: "compact-list" },
          ],
        },
        columns: {
          type: "radio",
          label: "Columns",
          options: [
            { label: "2 Columns", value: 2 },
            { label: "3 Columns", value: 3 },
          ],
        },
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        posts: {
          type: "array",
          label: "Custom Override Posts (Optional)",
          arrayFields: {
            slug: { type: "text", label: "Slug" },
            title: { type: "text", label: "Title" },
            excerpt: { type: "textarea", label: "Excerpt" },
            category: { type: "text", label: "Category" },
            date: { type: "text", label: "Date" },
            readTime: { type: "text", label: "Read Time" },
            href: { type: "text", label: "Article URL" },
          },
        },
      },
      render: wrapRender("SyncedWriterBlogGridBlock"),
    },

    HeroSection: {
      label: "Hero Section (Starter)",
      defaultProps: {
        variant: "matte-dark",
        align: "left",
        eyebrow: "NEW SECTION",
        heading: "Launch Clear, Composable Pages in Minutes",
        subheading:
          "Customize copy, layout alignment, and surface theme cleanly without brittle code edits.",
        primaryCtaLabel: "Get Started",
        primaryCtaHref: "#features",
        secondaryCtaLabel: "Learn More",
        secondaryCtaHref: "#",
      },
      fields: {
        variant: surfaceField,
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        secondaryCtaLabel: { type: "text", label: "Secondary Button Label" },
        secondaryCtaHref: { type: "text", label: "Secondary Button URL" },
      },
      render: wrapRender("HeroSection"),
    },

    FeatureGrid: {
      label: "Feature Grid (Starter)",
      defaultProps: {
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Key Features",
        subheading: "Structured modular cards with responsive columns.",
        items: [
          {
            badge: "Fast",
            title: "Zero-Build Runtime",
            description: "All blocks compile cleanly into static SSR markup.",
          },
          {
            badge: "Modular",
            title: "Visual Drag & Drop",
            description: "Reorder cards and tweak surface tokens visually.",
          },
          {
            badge: "Safe",
            title: "Validated Props",
            description: "Per-block fault boundaries keep pages resilient.",
          },
        ],
      },
      fields: {
        heading: { type: "text", label: "Section Heading" },
        subheading: { type: "textarea", label: "Section Description" },
        columns: {
          type: "radio",
          label: "Columns",
          options: [
            { label: "2 Columns", value: 2 },
            { label: "3 Columns", value: 3 },
          ],
        },
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        items: {
          type: "array",
          label: "Feature Cards",
          arrayFields: {
            badge: { type: "text", label: "Badge" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
          },
        },
      },
      render: wrapRender("FeatureGrid"),
    },

    RichTextBlock: {
      label: "Rich Text Block (Starter)",
      defaultProps: {
        width: "narrow",
        surface: "crisp-light",
        heading: "Structured Editorial Section",
        body:
          "Use this section for clean product narratives, guides, methodology explanations, or documentation.\n\nSeparate paragraphs with a blank line for optimal typography and reading measure.",
      },
      fields: {
        heading: { type: "text", label: "Heading" },
        body: { type: "textarea", label: "Body Content" },
        width: {
          type: "radio",
          label: "Column Width",
          options: [
            { label: "Editorial (Narrow)", value: "narrow" },
            { label: "Wide", value: "wide" },
          ],
        },
        surface: surfaceField,
      },
      render: wrapRender("RichTextBlock"),
    },

    ImageGalleryCarousel: {
      label: "Image Gallery Carousel",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Visual Walkthrough Gallery",
        subheading: "Responsive horizontal media slider built on Embla Carousel.",
        items: [
          { tag: "Studio", title: "Puck Drag & Drop Composer", caption: "7 clean component categories." },
          { tag: "Tools", title: "Live Catalog Bridge", caption: "Direct links into interactive /tools/[slug]." },
          { tag: "Edge", title: "RSC HTML Streaming", caption: "Fast public delivery with CDN headers." },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        items: {
          type: "array",
          label: "Slides",
          arrayFields: {
            tag: { type: "text", label: "Tag" },
            title: { type: "text", label: "Title" },
            caption: { type: "textarea", label: "Caption" },
            imageUrl: { type: "text", label: "Image URL (Optional)" },
            imageAlt: { type: "text", label: "Image Alt" },
          },
        },
      },
      render: wrapRender("ImageGalleryCarousel"),
    },

    BeforeAfterSlider: {
      label: "Before / After Slider",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        heading: "Before & After Optimization",
        subheading: "Compare legacy workflows against composable edge execution.",
        beforeLabel: "Before",
        beforeTitle: "Uncached Root SSR",
        beforeMetric: "122 ms CPU",
        beforeDescription: "Public pages re-executed dynamic server renders per hit.",
        afterLabel: "After",
        afterTitle: "Cached Edge RSC",
        afterMetric: "< 5 ms CPU",
        afterDescription: "Deterministic Block AST streams cached HTML cleanly.",
        initialPosition: 65,
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        beforeLabel: { type: "text", label: "Before Badge" },
        beforeTitle: { type: "text", label: "Before Title" },
        beforeMetric: { type: "text", label: "Before Metric" },
        beforeDescription: { type: "textarea", label: "Before Summary" },
        afterLabel: { type: "text", label: "After Badge" },
        afterTitle: { type: "text", label: "After Title" },
        afterMetric: { type: "text", label: "After Metric" },
        afterDescription: { type: "textarea", label: "After Summary" },
        initialPosition: { type: "number", label: "Initial Slider (%)", min: 15, max: 85 },
      },
      render: wrapRender("BeforeAfterSlider"),
    },

    VideoEmbedCard: {
      label: "Video Walkthrough Card",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Interactive Product Walkthrough",
        subheading: "Paste a YouTube, Vimeo, or Loom link for a strict privacy-checked embed.",
        videoUrl: "",
        durationLabel: "3 min walkthrough",
        highlights: [
          { text: "Studio drag & drop editing" },
          { text: "Live /tools/[slug] integration" },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        videoUrl: { type: "text", label: "YouTube / Vimeo / Loom URL" },
        durationLabel: { type: "text", label: "Duration Label" },
        highlights: {
          type: "array",
          label: "Chapter Highlights",
          arrayFields: {
            text: { type: "text", label: "Chapter" },
          },
        },
      },
      render: wrapRender("VideoEmbedCard"),
    },

    TabsShowcase: {
      label: "Tabs Showcase",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Explore Workflows by Task",
        subheading: "Switch tabs cleanly to highlight specific capabilities.",
        tabs: [
          {
            id: "seo",
            label: "Technical Audit",
            title: "28-Point On-Page SEO Audit",
            description: "Inspect H1–H6 structure, canonical signals, and entity gaps.",
            metricValue: "28 Checks",
            metricLabel: "Per Page Scan",
            bullets: [
              { text: "Zero API setup via Platform Default" },
              { text: "Actionable export recommendations" },
            ],
            ctaLabel: "Open SEO Analyzer",
            ctaHref: "/tools/on-page-ai-seo-analyzer",
          },
          {
            id: "schema",
            label: "JSON-LD Builder",
            title: "Connected Schema Graph",
            description: "Generate validated JSON-LD structured data blocks effortlessly.",
            metricValue: "@graph",
            metricLabel: "Validated Markup",
            bullets: [
              { text: "Article, FAQPage, and SoftwareApplication schemas" },
              { text: "One-click validator handoff" },
            ],
            ctaLabel: "Open Schema Generator",
            ctaHref: "/tools/schema-markup-generator",
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        tabs: {
          type: "array",
          label: "Tabs",
          arrayFields: {
            id: { type: "text", label: "Tab ID" },
            label: { type: "text", label: "Tab Button Label" },
            title: { type: "text", label: "Panel Title" },
            description: { type: "textarea", label: "Panel Copy" },
            metricValue: { type: "text", label: "Metric Value" },
            metricLabel: { type: "text", label: "Metric Label" },
            ctaLabel: { type: "text", label: "CTA Label" },
            ctaHref: { type: "text", label: "CTA URL" },
            bullets: {
              type: "array",
              label: "Bullets",
              arrayFields: {
                text: { type: "text", label: "Bullet" },
              },
            },
          },
        },
      },
      render: wrapRender("TabsShowcase"),
    },

    ModalDialogTrigger: {
      label: "Modal Dialog Trigger",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        heading: "Architecture Safeguard Summary",
        description: "Open a clean accessible summary dialog without leaving the current page.",
        triggerLabel: "Open Details Modal",
        modalTitle: "Composable Security & Performance",
        modalBody: "All data visualizations lazy-load while user embeds enforce strict tag sanitization.",
        modalPoints: [
          { text: "MIT & Apache-2.0 licensed chart and table stack" },
          { text: "Escape-key and backdrop-dismiss modal controls" },
        ],
        ctaLabel: "Open Tools",
        ctaHref: "/tools",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Section Heading" },
        description: { type: "textarea", label: "Section Description" },
        triggerLabel: { type: "text", label: "Trigger Button Label" },
        modalTitle: { type: "text", label: "Modal Title" },
        modalBody: { type: "textarea", label: "Modal Body" },
        modalPoints: {
          type: "array",
          label: "Modal Checklist",
          arrayFields: {
            text: { type: "text", label: "Item" },
          },
        },
        ctaLabel: { type: "text", label: "Modal Action Label" },
        ctaHref: { type: "text", label: "Modal Action URL" },
      },
      render: wrapRender("ModalDialogTrigger"),
    },

    InteractiveStatsRow: {
      label: "Interactive Stats Row",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        heading: "Interactive Telemetry Switcher",
        subheading: "Switch dataset views cleanly in place.",
        segments: [
          {
            id: "blocks",
            label: "Block System",
            stats: [
              { value: "44", label: "Core Blocks", note: "7 Puck categories" },
              { value: "5", label: "Lazy Modules", note: "ssr: false" },
              { value: "0", label: "MUI OEM Locks", note: "100% permissive" },
              { value: "16", label: "Signature Templates", note: "Untouched" },
            ],
          },
          {
            id: "edge",
            label: "Edge Budget",
            stats: [
              { value: "< 5 ms", label: "Cached Edge Hit", note: "Worker CPU" },
              { value: "3600s", label: "ISR Revalidate", note: "SWR 86400s" },
              { value: "no-store", label: "Studio Headers", note: "Private + noindex" },
              { value: "100%", label: "Sanitized URLs", note: "safeHref enforced" },
            ],
          },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        segments: {
          type: "array",
          label: "Segmented Views",
          arrayFields: {
            id: { type: "text", label: "Segment ID" },
            label: { type: "text", label: "Toggle Label" },
            stats: {
              type: "array",
              label: "Metrics",
              arrayFields: {
                value: { type: "text", label: "Value" },
                label: { type: "text", label: "Label" },
                note: { type: "text", label: "Note" },
              },
            },
          },
        },
      },
      render: wrapRender("InteractiveStatsRow"),
    },

    SortableDataGrid: {
      label: "Sortable Data Grid (TanStack)",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Sortable Performance Grid",
        subheading: "Powered by TanStack Table v9 with search, sort, pagination, and mobile List View.",
        primaryColumnLabel: "Catalog Tool",
        metricColumnLabel: "Score",
        pageSize: 5,
        rows: [
          { label: "On-page AI SEO Analyzer", category: "AI SEO", metric: 96, metricUnit: "pts", delta: "+14%", status: "positive" },
          { label: "Meta Title Generator", category: "On-Page", metric: 93, metricUnit: "pts", delta: "+11%", status: "positive" },
          { label: "Schema Markup Generator", category: "Technical", metric: 91, metricUnit: "pts", delta: "+9%", status: "positive" },
          { label: "Readability & E-E-A-T", category: "Writing", metric: 86, metricUnit: "pts", delta: "+5%", status: "neutral" },
          { label: "Keyword Clustering Tool", category: "Keywords", metric: 79, metricUnit: "pts", delta: "-2%", status: "warning" },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryColumnLabel: { type: "text", label: "Primary Column Header" },
        metricColumnLabel: { type: "text", label: "Metric Column Header" },
        pageSize: { type: "number", label: "Rows per Page", min: 3, max: 20 },
        rows: {
          type: "array",
          label: "Table Rows",
          arrayFields: {
            label: { type: "text", label: "Name / Label" },
            category: { type: "text", label: "Segment" },
            metric: { type: "number", label: "Metric Number" },
            metricUnit: { type: "text", label: "Unit" },
            delta: { type: "text", label: "Delta Text" },
            status: {
              type: "select",
              label: "Badge Tone",
              options: [
                { label: "Positive", value: "positive" },
                { label: "Neutral", value: "neutral" },
                { label: "Warning", value: "warning" },
              ],
            },
          },
        },
      },
      render: wrapRender("SortableDataGrid"),
    },

    BarLineAreaChart: {
      label: "Bar / Line / Area Chart (Recharts)",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        chartType: "bar",
        heading: "Weekly Tool Sessions vs Exports",
        subheading: "Lazy-loaded Recharts SVG visualization.",
        primaryLabel: "Tool Runs",
        secondaryLabel: "Exports",
        points: [
          { label: "Week 1", primary: 1420, secondary: 510 },
          { label: "Week 2", primary: 1960, secondary: 720 },
          { label: "Week 3", primary: 2490, secondary: 980 },
          { label: "Week 4", primary: 3180, secondary: 1340 },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        chartType: {
          type: "radio",
          label: "Chart Style",
          options: [
            { label: "Bar", value: "bar" },
            { label: "Line", value: "line" },
            { label: "Area", value: "area" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryLabel: { type: "text", label: "Primary Series Label" },
        secondaryLabel: { type: "text", label: "Secondary Series Label" },
        points: {
          type: "array",
          label: "Data Points",
          arrayFields: {
            label: { type: "text", label: "X Label" },
            primary: { type: "number", label: "Primary Value" },
            secondary: { type: "number", label: "Secondary Value" },
          },
        },
      },
      render: wrapRender("BarLineAreaChart"),
    },

    PieDonutChart: {
      label: "Pie / Donut Chart (Recharts)",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        shadow: "soft",
        variant: "donut",
        heading: "Category Usage Distribution",
        subheading: "Proportional share alongside an accessible tabular key.",
        slices: [
          { name: "AI SEO Audits", value: 46 },
          { name: "Metadata & SERP", value: 24 },
          { name: "JSON-LD Schema", value: 18 },
          { name: "Writing & AEO", value: 12 },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        variant: {
          type: "radio",
          label: "Chart Shape",
          options: [
            { label: "Donut", value: "donut" },
            { label: "Solid Pie", value: "pie" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        slices: {
          type: "array",
          label: "Slices",
          arrayFields: {
            name: { type: "text", label: "Label" },
            value: { type: "number", label: "Value" },
          },
        },
      },
      render: wrapRender("PieDonutChart"),
    },

    FunnelChartBlock: {
      label: "Funnel Chart (Apache ECharts)",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Conversion Funnel (ECharts)",
        subheading: "Tree-shaken Apache ECharts SVG renderer with responsive resize.",
        stages: [
          { stage: "Visitors", value: 10000 },
          { stage: "Directory Search", value: 6200 },
          { stage: "Tool Run", value: 3800 },
          { stage: "Saved Export", value: 1900 },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        stages: {
          type: "array",
          label: "Funnel Stages",
          arrayFields: {
            stage: { type: "text", label: "Stage Name" },
            value: { type: "number", label: "Count" },
          },
        },
      },
      render: wrapRender("FunnelChartBlock"),
    },

    HeatmapChartBlock: {
      label: "Heatmap Chart (Apache ECharts)",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        shadow: "soft",
        heading: "Weekly Activity Heatmap (ECharts)",
        subheading: "Visualize cadence by weekday and time window.",
        cells: [
          { xLabel: "Mon", yLabel: "Morning", value: 36 },
          { xLabel: "Tue", yLabel: "Morning", value: 52 },
          { xLabel: "Wed", yLabel: "Morning", value: 68 },
          { xLabel: "Thu", yLabel: "Morning", value: 61 },
          { xLabel: "Fri", yLabel: "Morning", value: 45 },
          { xLabel: "Mon", yLabel: "Afternoon", value: 60 },
          { xLabel: "Tue", yLabel: "Afternoon", value: 78 },
          { xLabel: "Wed", yLabel: "Afternoon", value: 92 },
          { xLabel: "Thu", yLabel: "Afternoon", value: 84 },
          { xLabel: "Fri", yLabel: "Afternoon", value: 67 },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        cells: {
          type: "array",
          label: "Heatmap Cells",
          arrayFields: {
            xLabel: { type: "text", label: "X Label" },
            yLabel: { type: "text", label: "Y Label" },
            value: { type: "number", label: "Value" },
          },
        },
      },
      render: wrapRender("HeatmapChartBlock"),
    },

    KpiMetricStrip: {
      label: "KPI Metric Strip (RSC)",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Key Operational Benchmarks",
        subheading: "Zero-JS server-rendered metric cards with sparklines and tabular-nums.",
        metrics: [
          { label: "Composable Blocks", value: "44", delta: "7 groups", trend: "up", note: "MIT / Apache / ISC" },
          { label: "Cached Edge Hit", value: "< 5 ms", delta: "-95% CPU", trend: "up", note: "Worker target" },
          { label: "Catalog Links", value: "126+", delta: "Live", trend: "neutral", note: "Platform Default key" },
          { label: "Eval Risk", value: "0", delta: "Sanitized", trend: "up", note: "Strict AST" },
        ],
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        metrics: {
          type: "array",
          label: "KPI Metrics",
          arrayFields: {
            label: { type: "text", label: "Metric Label" },
            value: { type: "text", label: "Metric Value" },
            delta: { type: "text", label: "Delta Badge" },
            trend: {
              type: "select",
              label: "Trend",
              options: [
                { label: "Up", value: "up" },
                { label: "Neutral", value: "neutral" },
                { label: "Down", value: "down" },
              ],
            },
            note: { type: "text", label: "Foot Note" },
          },
        },
      },
      render: wrapRender("KpiMetricStrip"),
    },

    ContactLeadForm: {
      label: "Contact & Lead Form",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Tell Us About Your Project",
        subheading: "Accessible inline validation and instant confirmation feedback.",
        submitLabel: "Send Inquiry",
        successMessage: "Thanks — your message has been captured cleanly.",
        privacyNote: "No spam · Direct reply only",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        submitLabel: { type: "text", label: "Submit Label" },
        successMessage: { type: "text", label: "Success Confirmation" },
        privacyNote: { type: "text", label: "Privacy Note" },
      },
      render: wrapRender("ContactLeadForm"),
    },

    NewsletterSubscribeBar: {
      label: "Newsletter Subscribe Bar",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        heading: "Weekly Technical SEO Playbooks",
        subheading: "Practical workflows and tool updates in a single weekly digest.",
        placeholder: "you@company.com",
        buttonLabel: "Subscribe",
        privacyNote: "Unsubscribe in one click.",
        successMessage: "Subscribed — check your inbox soon.",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        placeholder: { type: "text", label: "Email Placeholder" },
        buttonLabel: { type: "text", label: "Button Label" },
        privacyNote: { type: "text", label: "Privacy Note" },
        successMessage: { type: "text", label: "Success Message" },
      },
      render: wrapRender("NewsletterSubscribeBar"),
    },

    WaitlistCaptureCard: {
      label: "Waitlist Capture Card",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        badge: "EARLY ACCESS",
        heading: "Join Early Access",
        subheading: "Reserve access for upcoming composable blocks and AI workflows.",
        emailPlaceholder: "work@domain.com",
        roleOptions: [
          { label: "SEO & Growth Lead" },
          { label: "Founder / Product" },
          { label: "Agency Partner" },
        ],
        buttonLabel: "Join Waitlist",
        successMessage: "You are on the early-access list.",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        shadow: shadowField,
        badge: { type: "text", label: "Eyebrow Badge" },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        emailPlaceholder: { type: "text", label: "Email Placeholder" },
        roleOptions: {
          type: "array",
          label: "Role Select Options",
          arrayFields: {
            label: { type: "text", label: "Option Label" },
          },
        },
        buttonLabel: { type: "text", label: "Submit Label" },
        successMessage: { type: "text", label: "Success Message" },
      },
      render: wrapRender("WaitlistCaptureCard"),
    },

    BookingLinkBanner: {
      label: "Booking Link Banner",
      defaultProps: {
        surface: "crisp-light",
        border: "hairline",
        eyebrow: "LIVE DEMO",
        heading: "Book a 20-Min Architecture Walkthrough",
        description: "Review multi-tool hub composition and edge caching setup live.",
        durationText: "20 min call",
        availabilityText: "Mon–Fri · UTC / EST",
        buttonLabel: "Schedule Call",
        buttonHref: "#contact",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        description: { type: "textarea", label: "Description" },
        durationText: { type: "text", label: "Duration Label" },
        availabilityText: { type: "text", label: "Availability Label" },
        buttonLabel: { type: "text", label: "Button Label" },
        buttonHref: { type: "text", label: "Booking URL" },
      },
      render: wrapRender("BookingLinkBanner"),
    },

    CustomHtmlEmbed: {
      label: "Custom HTML Embed (Sanitized)",
      defaultProps: {
        surface: "warm-paper",
        border: "hairline",
        heading: "Sanitized Editorial HTML",
        caption: "Only allowlisted formatting tags and safe URLs render.",
        html: "<h3>Release Note</h3><p>Editorial markup renders cleanly while scripts, iframes, and unsafe handlers are automatically removed.</p>",
      },
      fields: {
        surface: surfaceField,
        border: borderField,
        heading: { type: "text", label: "Heading" },
        caption: { type: "text", label: "Caption" },
        html: { type: "textarea", label: "HTML Snippet" },
      },
      render: wrapRender("CustomHtmlEmbed"),
    },
    ...(Object.fromEntries(
      (Object.keys(V4_PUCK_COMPONENT_CONFIGS) as V4BlockTypeName[]).map((key) => [
        key,
        {
          ...V4_PUCK_COMPONENT_CONFIGS[key],
          render: wrapWithEditorBoundary(
            key,
            V4_PUCK_RENDER_REGISTRY[key].render as (
              props: Record<string, unknown>,
            ) => React.ReactElement,
          ),
        },
      ]),
    ) as unknown as Pick<
      Config<ComposableBlockComponents>["components"],
      V4BlockTypeName
    >),
  },
};
