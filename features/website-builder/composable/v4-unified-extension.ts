/**
 * Composable AI Website Builder V4 — Unified Drop-in Extension Module (Waves 1–9)
 *
 * Centralizes all 19 new V4 high-craft blocks (expanding the Composable catalog from 44 -> 63 blocks),
 * Puck editor field configurations, surface token options, multi-page blueprints, and uniform
 * React/Puck render normalizers (`renderV4BlockSafe`, `V4_PUCK_RENDER_REGISTRY`).
 */

import React, { type ReactElement } from "react";
import { PRO_LAYOUT_BLOCKS } from "./blocks/pro-layout-blocks";
import { CONVERSION_INTERACTIVE_BLOCKS } from "./blocks/conversion-interactive-blocks";
import { ENTERPRISE_DISCOVERY_BLOCKS } from "./blocks/enterprise-discovery-blocks";
import { INTERACTIVE_WALKTHROUGH_BLOCKS } from "./blocks/interactive-walkthrough-blocks";
import {
  THEME_PRESETS_V4,
  resolveSurfaceClassesV4,
  type SurfaceVariantV4,
  type ThemeModeV4
} from "./theme/theme-surface-contrast-v4";
import { ComposableSiteThemeScope } from "./theme/ComposableSiteThemeScope";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  getIndustryBlueprintById,
  listIndustryBlueprintsByCategory
} from "./blueprints/pro-industry-blueprints-v4";

export const V4_SURFACE_SELECT_OPTIONS: Array<{
  label: string;
  value: SurfaceVariantV4;
}> = [
  { label: "Crisp Light (WCAG AA Light)", value: "crisp-light" },
  { label: "Warm Paper (Editorial Light)", value: "warm-paper" },
  { label: "Brand Tint (Soft Accent Surface)", value: "brand-tint" },
  { label: "Slate Dark (Elevated Dark Surface)", value: "slate-dark" },
  { label: "Midnight Dark (Deep Obsidian Surface)", value: "midnight-dark" }
];

export const V4_UNIFIED_BLOCK_REGISTRY = {
  ...PRO_LAYOUT_BLOCKS,
  ...CONVERSION_INTERACTIVE_BLOCKS,
  ...ENTERPRISE_DISCOVERY_BLOCKS,
  ...INTERACTIVE_WALKTHROUGH_BLOCKS
} as const;

export type V4BlockTypeName = keyof typeof V4_UNIFIED_BLOCK_REGISTRY;

export const V4_BLOCK_TYPE_NAMES: V4BlockTypeName[] = [
  "MegaHeaderBlock",
  "RichMultiColumnFooterBlock",
  "AsymmetricBentoShowcase",
  "CaseStudySpotlightBlock",
  "StickyDocsSidebarLayout",
  "InteractiveRoiCalculatorBlock",
  "MultiStepLeadWizardBlock",
  "CategorizedComparisonMatrixBlock",
  "ProductChangelogTimelineBlock",
  "TeamFounderGridBlock",
  "AnnouncementRibbonBlock",
  "InteractiveFaqCommandSearchBlock",
  "IntegrationEcosystemGridBlock",
  "LiveArchitectureSlaStatusBlock",
  "InteractivePlanRecommenderQuizBlock",
  "InteractiveProductTourTabsBlock",
  "BeforeAfterArchitectureSliderBlock",
  "ArchitectureDiagramFlowBlock",
  "PersonaAdaptiveHeroSwitcherBlock"
];

export const V4_BLOCK_CATEGORIES = {
  navigationAndStructure: [
    "AnnouncementRibbonBlock",
    "MegaHeaderBlock",
    "PersonaAdaptiveHeroSwitcherBlock",
    "StickyDocsSidebarLayout",
    "RichMultiColumnFooterBlock"
  ],
  showcaseAndLayout: [
    "AsymmetricBentoShowcase",
    "InteractiveProductTourTabsBlock",
    "BeforeAfterArchitectureSliderBlock",
    "ArchitectureDiagramFlowBlock",
    "CaseStudySpotlightBlock",
    "IntegrationEcosystemGridBlock"
  ],
  conversionAndInteractive: [
    "InteractiveRoiCalculatorBlock",
    "InteractivePlanRecommenderQuizBlock",
    "MultiStepLeadWizardBlock",
    "CategorizedComparisonMatrixBlock"
  ],
  trustAndAuthority: [
    "LiveArchitectureSlaStatusBlock",
    "ProductChangelogTimelineBlock",
    "InteractiveFaqCommandSearchBlock",
    "TeamFounderGridBlock"
  ]
} as const;

export const V4_PUCK_COMPONENT_CONFIGS: Record<
  V4BlockTypeName,
  {
    label: string;
    defaultProps: Record<string, unknown>;
    fields: Record<string, unknown>;
  }
> = {
  MegaHeaderBlock: {
    label: "Pro Sticky Mega Header",
    defaultProps: {
      brandName: "VektorFlow",
      brandBadge: "PLATFORM",
      surface: "midnight-dark",
      stickyBlur: true,
      showThemeToggle: true,
      primaryCtaLabel: "Start Free Sandbox",
      primaryCtaHref: "/pricing"
    },
    fields: {
      brandName: { type: "text", label: "Brand Name" },
      brandBadge: { type: "text", label: "Brand Pill Badge" },
      primaryCtaLabel: { type: "text", label: "Primary CTA Label" },
      primaryCtaHref: { type: "text", label: "Primary CTA URL" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  RichMultiColumnFooterBlock: {
    label: "Pro Multi-Column Footer",
    defaultProps: {
      brandName: "VektorFlow",
      tagline: "Deterministic workflow orchestration and schema-safe runtime infrastructure.",
      statusLabel: "All edge runtimes operational",
      surface: "midnight-dark",
      showNewsletter: true
    },
    fields: {
      brandName: { type: "text", label: "Brand Name" },
      tagline: { type: "textarea", label: "Brand Tagline" },
      statusLabel: { type: "text", label: "Live System Status Pill" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  AsymmetricBentoShowcase: {
    label: "Asymmetric 12-Col Bento Grid",
    defaultProps: {
      eyebrow: "ENGINE ARCHITECTURE",
      heading: "Designed for high-throughput technical teams",
      subheading: "Every primitive is typed, version-controlled, and observable.",
      surface: "crisp-light",
      layoutRatio: "7-5"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      subheading: { type: "textarea", label: "Subheading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  CaseStudySpotlightBlock: {
    label: "Interactive Case Study Spotlight",
    defaultProps: {
      eyebrow: "ARCHITECTURAL CASE STUDIES",
      heading: "Inspect how teams solve conversion and scaling bottlenecks",
      surface: "midnight-dark"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  StickyDocsSidebarLayout: {
    label: "Sticky Sidebar Docs & Guide Layout",
    defaultProps: {
      eyebrow: "TECHNICAL DOCUMENTATION",
      heading: "Quickstart & Runtime Specification",
      surface: "crisp-light",
      showCopyCodeButtons: true
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  InteractiveRoiCalculatorBlock: {
    label: "Interactive ROI & Savings Calculator",
    defaultProps: {
      eyebrow: "VALUE ESTIMATOR",
      heading: "Estimate monthly engineering hours and cost savings",
      surface: "warm-paper",
      defaultTeamSize: 8,
      defaultHoursSavedPerMember: 5,
      defaultHourlyRate: 75,
      platformMonthlyCost: 149
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  MultiStepLeadWizardBlock: {
    label: "3-Step Lead Qualification Wizard",
    defaultProps: {
      eyebrow: "PROJECT DISCOVERY WIZARD",
      heading: "Tell us about your timeline and architecture goals",
      surface: "crisp-light",
      submitButtonLabel: "Request Tailored Roadmap"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      submitButtonLabel: { type: "text", label: "Submit CTA Label" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  CategorizedComparisonMatrixBlock: {
    label: "Categorized Feature Comparison Matrix",
    defaultProps: {
      eyebrow: "CAPABILITY BREAKDOWN",
      heading: "Compare runtime quotas, security controls, and SLA coverage",
      surface: "crisp-light"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  ProductChangelogTimelineBlock: {
    label: "Filterable Product Changelog Timeline",
    defaultProps: {
      eyebrow: "CONTINUOUS DELIVERY",
      heading: "What we have shipped recently",
      surface: "crisp-light"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  TeamFounderGridBlock: {
    label: "Team & Principal Leadership Grid",
    defaultProps: {
      eyebrow: "PRACTICE LEADERSHIP",
      heading: "Direct collaboration with principal architects",
      surface: "warm-paper"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  AnnouncementRibbonBlock: {
    label: "Top Announcement & Launch Ribbon",
    defaultProps: {
      badge: "NEW RELEASE",
      message: "Composable Website Builder V4 with WCAG AA Light/Dark isolation is now live.",
      ctaLabel: "Explore What's New",
      ctaHref: "/changelog",
      surface: "midnight-dark",
      dismissible: true
    },
    fields: {
      badge: { type: "text", label: "Badge Pill" },
      message: { type: "text", label: "Announcement Message" },
      ctaLabel: { type: "text", label: "CTA Label" },
      ctaHref: { type: "text", label: "CTA URL" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  InteractiveFaqCommandSearchBlock: {
    label: "Interactive Command-Search FAQ",
    defaultProps: {
      eyebrow: "SELF-SERVE KNOWLEDGE BASE",
      heading: "Search technical architecture, billing, and security answers",
      surface: "crisp-light"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  IntegrationEcosystemGridBlock: {
    label: "Filterable Integration Ecosystem Grid",
    defaultProps: {
      eyebrow: "INTEGRATION ECOSYSTEM",
      heading: "Connect your existing data, AI models, and edge infrastructure",
      surface: "warm-paper"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  LiveArchitectureSlaStatusBlock: {
    label: "Trust Center & Subsystem Status Board",
    defaultProps: {
      eyebrow: "TRUST CENTER & SYSTEM ARCHITECTURE",
      heading: "Engineered for deterministic reliability, security, and WCAG accessibility",
      surface: "midnight-dark"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  InteractivePlanRecommenderQuizBlock: {
    label: "Interactive Plan Recommender Quiz",
    defaultProps: {
      eyebrow: "GUIDED PLAN SELECTOR",
      heading: "Find the right workspace tier for your team in three clicks",
      surface: "brand-tint"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  InteractiveProductTourTabsBlock: {
    label: "Interactive Product Tour Walkthrough",
    defaultProps: {
      eyebrow: "INTERACTIVE PRODUCT WALKTHROUGH",
      heading: "Experience the full workflow before writing a single line of glue code",
      surface: "midnight-dark"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  BeforeAfterArchitectureSliderBlock: {
    label: "Interactive Before/After Comparison Slider",
    defaultProps: {
      eyebrow: "ARCHITECTURAL TRANSFORMATION",
      heading: "Compare legacy page builders against Composable V4 token isolation",
      surface: "crisp-light",
      initialPosition: 60
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  ArchitectureDiagramFlowBlock: {
    label: "Interactive Node Pipeline Diagram",
    defaultProps: {
      eyebrow: "FLOW-FIRST SYSTEM ARCHITECTURE",
      heading: "Inspect how data moves from blueprint schema to verified production code",
      surface: "slate-dark"
    },
    fields: {
      eyebrow: { type: "text", label: "Eyebrow" },
      heading: { type: "text", label: "Heading" },
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  },
  PersonaAdaptiveHeroSwitcherBlock: {
    label: "Persona-Adaptive Role Switcher Hero",
    defaultProps: {
      surface: "midnight-dark"
    },
    fields: {
      surface: {
        type: "select",
        label: "Surface Contrast Token",
        options: V4_SURFACE_SELECT_OPTIONS
      }
    }
  }
};

type PuckDescriptorOrComponent =
  | React.ComponentType<Record<string, unknown>>
  | { render: (props: Record<string, unknown>) => ReactElement };

/**
 * Safely renders any of the 19 V4 blocks regardless of whether it was authored as a
 * Puck `{ render }` descriptor (Waves 2–3) or a direct React component (Waves 6 & 9).
 */
export function renderV4BlockSafe(
  blockType: string,
  props: Record<string, unknown>
): ReactElement | null {
  const entry = (
    V4_UNIFIED_BLOCK_REGISTRY as unknown as Record<
      string,
      PuckDescriptorOrComponent | undefined
    >
  )[blockType];
  if (!entry) return null;
  if (typeof entry === "function") {
    const Component = entry;
    return React.createElement(Component, props);
  }
  if (typeof entry === "object" && typeof entry.render === "function") {
    return entry.render(props);
  }
  return null;
}

/**
 * Uniform Puck `{ render }` registry map for all 19 V4 blocks (drop-in for registry.tsx / puck-editor-config.tsx).
 */
export const V4_PUCK_RENDER_REGISTRY: Record<
  V4BlockTypeName,
  { render: (props: Record<string, unknown>) => ReactElement }
> = Object.fromEntries(
  V4_BLOCK_TYPE_NAMES.map((name) => [
    name,
    {
      render: (props: Record<string, unknown>) =>
        renderV4BlockSafe(name, props) ?? React.createElement("div")
    }
  ])
) as Record<V4BlockTypeName, { render: (props: Record<string, unknown>) => ReactElement }>;

export function mergeV4ComposableCatalog<T extends Record<string, unknown>>(
  existingRegistry: T
): T & typeof V4_PUCK_RENDER_REGISTRY {
  return {
    ...existingRegistry,
    ...V4_PUCK_RENDER_REGISTRY
  };
}

export {
  THEME_PRESETS_V4,
  resolveSurfaceClassesV4,
  ComposableSiteThemeScope,
  PRO_INDUSTRY_BLUEPRINTS_V4,
  getIndustryBlueprintById,
  listIndustryBlueprintsByCategory
};
