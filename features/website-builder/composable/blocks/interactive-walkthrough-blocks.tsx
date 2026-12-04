import React from "react";
import {
  InteractiveProductTourTabsIsland,
  BeforeAfterArchitectureSliderIsland,
  ArchitectureDiagramFlowIsland,
  PersonaAdaptiveHeroSwitcherIsland,
  type ProductTourStepSpec,
  type BeforeAfterSideSpec,
  type ArchitectureFlowNodeSpec,
  type BuyerPersonaViewSpec
} from "./client/InteractiveWalkthroughIslands";
import {
  resolveSurfaceClassesV4,
  type SurfaceVariantV4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";

function safeRenderWave9<P>(
  blockName: string,
  Component: React.ComponentType<P>
): React.FC<P> {
  const Wrapped: React.FC<P> = (props: P) => {
    try {
      return <Component {...props} />;
    } catch {
      return (
        <section
          data-fallback-block={blockName}
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200"
        >
          Unable to render {blockName}
        </section>
      );
    }
  };
  Wrapped.displayName = `SafeWave9(${blockName})`;
  return Wrapped;
}

function isDarkSurfaceVariant(surface?: SurfaceVariantV4, mode?: ThemeModeV4): boolean {
  if (surface === "midnight-dark" || surface === "slate-dark") return true;
  if (surface === "crisp-light" || surface === "warm-paper") return false;
  return mode === "dark";
}

/* ============================================================================
 * 1. InteractiveProductTourTabsBlock
 * ========================================================================== */

export interface InteractiveProductTourTabsBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  steps?: ProductTourStepSpec[];
}

const DEFAULT_TOUR_STEPS: ProductTourStepSpec[] = [
  {
    id: "tour-step-1",
    stepNumber: "01",
    title: "Select a Multi-Page Industry Blueprint",
    summary: "Load a 3-to-4 page architecture pre-configured with alternating Light and Dark surfaces.",
    windowUrl: "studio://blueprints/b2b-saas-enterprise-v4",
    hotspotTitle: "16 Pre-Wired Pages Across 5 Industries",
    hotspotDetail: "Every page includes a MegaHeaderBlock, alternating content surfaces, and a RichMultiColumnFooterBlock.",
    commandSnippet: "loadedBlueprint: 'b2b-saas-enterprise-v4' (4 pages, 22 blocks, WCAG AA verified)",
    deliverableBadge: "Multi-Page AST"
  },
  {
    id: "tour-step-2",
    stepNumber: "02",
    title: "Customize Surface Contrast & Brand Voice DNA",
    summary: "Cycle semantic surface tokens in 1 click or restyle section copy with instant revision rollback.",
    windowUrl: "studio://theme/obsidian-emerald",
    hotspotTitle: "Zero Dark-Mode Ancestor Leakage",
    hotspotDetail: "ComposableSiteThemeScope isolates --cw-* CSS variables so Studio chrome never hijacks Light-mode pages.",
    commandSnippet: "contrastAudit: 90/90 pairs >= 4.5:1 (Heading 15.8:1, Muted 7.2:1)",
    deliverableBadge: "WCAG AA Pass"
  },
  {
    id: "tour-step-3",
    stepNumber: "03",
    title: "Audit SEO & Export Clean Next.js or HTML5 Source",
    summary: "Verify 580px SERP title budgets and 1200×630 OpenGraph cards, then export zero-lock-in source code.",
    windowUrl: "studio://export/nextjs-app-router",
    hotspotTitle: "Portable Next.js TSX + Standalone HTML5 + JSON AST",
    hotspotDetail: "Take your clean React Server Component or self-contained HTML5 bundle anywhere with zero vendor lock-in.",
    commandSnippet: "auditScore: 100/100 · exported: ['app/page.tsx', 'index.html', 'site-blueprint.json']",
    deliverableBadge: "Zero Lock-In"
  }
];

export const InteractiveProductTourTabsBlock = safeRenderWave9<InteractiveProductTourTabsBlockProps>(
  "InteractiveProductTourTabsBlock",
  function InteractiveProductTourTabsBlockInner({
    eyebrow = "INTERACTIVE PRODUCT WALKTHROUGH",
    heading = "Experience the full workflow before writing a single line of glue code",
    subheading = "Click through each stage of the studio pipeline to inspect runtime state and deliverable guarantees.",
    ctaLabel = "Open Interactive Studio",
    ctaHref = "/pricing",
    surface = "midnight-dark",
    themePresetId = "obsidian-emerald",
    themeMode = "dark",
    steps = DEFAULT_TOUR_STEPS
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="InteractiveProductTourTabsBlock"
        data-surface={surface}
        className={`w-full overflow-x-clip py-16 md:py-24 ${surfaceClasses.sectionClass}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className={`text-xs font-bold uppercase tracking-widest ${surfaceClasses.accentClass}`}>
              {eyebrow}
            </span>
            <h2 className={`mt-2 text-2xl font-bold tracking-tight sm:text-4xl ${surfaceClasses.headingClass}`}>
              {heading}
            </h2>
            <p className={`mt-3 text-sm sm:text-base ${surfaceClasses.mutedClass}`}>
              {subheading}
            </p>
          </div>

          <div className="mt-10">
            <InteractiveProductTourTabsIsland
              steps={steps}
              ctaLabel={ctaLabel}
              ctaHref={ctaHref}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 2. BeforeAfterArchitectureSliderBlock
 * ========================================================================== */

export interface BeforeAfterArchitectureSliderBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  initialPosition?: number;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  beforeSide?: BeforeAfterSideSpec;
  afterSide?: BeforeAfterSideSpec;
}

const DEFAULT_BEFORE_SIDE: BeforeAfterSideSpec = {
  badge: "LEGACY BUILDER",
  title: "Fragmented Single-Page Templates & Dark-Mode Bleed",
  summary: "Hardcoded Tailwind dark: classes allow parent Studio UI to corrupt light-mode canvas contrast.",
  bulletPoints: [
    "Low-contrast gray text on dark backgrounds failing WCAG AA",
    "Rigid single-page layouts with no multi-page route management",
    "Proprietary lock-in with no Next.js TSX or clean HTML5 code export"
  ],
  codeOrMetricLabel: "Contrast: 2.4:1 (Fail) · Export: Locked · Overflow: Horizontal Scroll"
};

const DEFAULT_AFTER_SIDE: BeforeAfterSideSpec = {
  badge: "COMPOSABLE V4 ENGINE",
  title: "Scoped WCAG AA Surface Tokens & 63 High-Craft Blocks",
  summary: "Isolated --cw-* CSS variables guarantee deterministic Light and Dark rendering across every viewport.",
  bulletPoints: [
    "90/90 palette pairs verified at >= 4.5:1 WCAG AA contrast ratio",
    "5 complete multi-page industry blueprints with 1-click surface cycling",
    "Zero-lock-in export to Next.js App Router TSX, Semantic HTML5, and JSON AST"
  ],
  codeOrMetricLabel: "Contrast: >= 4.5:1 (AA Pass) · Export: Next.js TSX / HTML5 · CLS < 0.1"
};

export const BeforeAfterArchitectureSliderBlock = safeRenderWave9<BeforeAfterArchitectureSliderBlockProps>(
  "BeforeAfterArchitectureSliderBlock",
  function BeforeAfterArchitectureSliderBlockInner({
    eyebrow = "ARCHITECTURAL TRANSFORMATION",
    heading = "Compare legacy page builders against Composable V4 token isolation",
    subheading = "Drag the comparison slider to inspect how semantic surface scoping and multi-page blueprints eliminate design debt.",
    initialPosition = 60,
    surface = "crisp-light",
    themePresetId = "obsidian-emerald",
    themeMode = "light",
    beforeSide = DEFAULT_BEFORE_SIDE,
    afterSide = DEFAULT_AFTER_SIDE
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="BeforeAfterArchitectureSliderBlock"
        data-surface={surface}
        className={`w-full overflow-x-clip py-16 md:py-24 ${surfaceClasses.sectionClass}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className={`text-xs font-bold uppercase tracking-widest ${surfaceClasses.accentClass}`}>
              {eyebrow}
            </span>
            <h2 className={`mt-2 text-2xl font-bold tracking-tight sm:text-4xl ${surfaceClasses.headingClass}`}>
              {heading}
            </h2>
            <p className={`mt-3 text-sm sm:text-base ${surfaceClasses.mutedClass}`}>
              {subheading}
            </p>
          </div>

          <div className="mt-10">
            <BeforeAfterArchitectureSliderIsland
              beforeSide={beforeSide}
              afterSide={afterSide}
              initialPosition={initialPosition}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 3. ArchitectureDiagramFlowBlock
 * ========================================================================== */

export interface ArchitectureDiagramFlowBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  nodes?: ArchitectureFlowNodeSpec[];
}

const DEFAULT_FLOW_NODES: ArchitectureFlowNodeSpec[] = [
  {
    id: "node-ingest",
    stageLabel: "STAGE 01 · INGEST",
    title: "Blueprint & Prompt Schema Parser",
    subtitle: "Validates multi-page route slugs and block AST definitions",
    inputContract: "ComposableSiteDocument (JSON AST / Blueprint ID)",
    outputContract: "Validated BlueprintPageSpec[] with unique block IDs",
    securityGuardrail: "sanitizeRouteSlugV4 & safeHref protocol whitelist",
    failureRecovery: "Automatic fallback to default page schema without data loss"
  },
  {
    id: "node-theme-scope",
    stageLabel: "STAGE 02 · THEME SCOPE",
    title: "Scoped CSS Variable & WCAG Isolation",
    subtitle: "Injects --cw-* tokens and isolates Light/Dark colorScheme",
    inputContract: "presetId (5 presets) + ThemeModeV4 ('light' | 'dark')",
    outputContract: "Scoped DOM wrapper with 90/90 WCAG AA verified pairs",
    securityGuardrail: "Prevents parent .dark class from bleeding into light canvases",
    failureRecovery: "Defaults to obsidian-emerald verified contrast tokens"
  },
  {
    id: "node-ssr-boundary",
    stageLabel: "STAGE 03 · RENDER ENGINE",
    title: "63-Block SafeRender & Island Hydration",
    subtitle: "Renders interactive calculators, wizards, and matrices at < 0.1 CLS",
    inputContract: "Typed Block Props + SurfaceVariantV4 token",
    outputContract: "Zero-overflow responsive DOM (390px / 768px / 100%)",
    securityGuardrail: "Per-block error boundary isolates any malformed prop payload",
    failureRecovery: "Renders graceful amber diagnostic banner instead of crashing page"
  },
  {
    id: "node-audit-export",
    stageLabel: "STAGE 04 · AUDIT & EXPORT",
    title: "Pre-Publish Auditor & Portable Code Generator",
    subtitle: "Audits SEO/contrast and exports Next.js TSX, HTML5, or JSON",
    inputContract: "Audited Multi-Page Document (0–100 Readiness Score)",
    outputContract: "Deployable Next.js page.tsx, standalone index.html, or JSON AST",
    securityGuardrail: "Strips forbidden corporate buzzwords and duplicate route slugs",
    failureRecovery: "10-step section revision stack & 30-step Undo/Redo rollback"
  }
];

export const ArchitectureDiagramFlowBlock = safeRenderWave9<ArchitectureDiagramFlowBlockProps>(
  "ArchitectureDiagramFlowBlock",
  function ArchitectureDiagramFlowBlockInner({
    eyebrow = "FLOW-FIRST SYSTEM ARCHITECTURE",
    heading = "Inspect how data moves from blueprint schema to verified production code",
    subheading = "Click any stage in the execution pipeline below to inspect its input/output contract, security guardrail, and recovery policy.",
    surface = "slate-dark",
    themePresetId = "obsidian-emerald",
    themeMode = "dark",
    nodes = DEFAULT_FLOW_NODES
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="ArchitectureDiagramFlowBlock"
        data-surface={surface}
        className={`w-full overflow-x-clip py-16 md:py-24 ${surfaceClasses.sectionClass}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className={`text-xs font-bold uppercase tracking-widest ${surfaceClasses.accentClass}`}>
              {eyebrow}
            </span>
            <h2 className={`mt-2 text-2xl font-bold tracking-tight sm:text-4xl ${surfaceClasses.headingClass}`}>
              {heading}
            </h2>
            <p className={`mt-3 text-sm sm:text-base ${surfaceClasses.mutedClass}`}>
              {subheading}
            </p>
          </div>

          <div className="mt-10">
            <ArchitectureDiagramFlowIsland
              nodes={nodes}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 4. PersonaAdaptiveHeroSwitcherBlock
 * ========================================================================== */

export interface PersonaAdaptiveHeroSwitcherBlockProps {
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  personas?: BuyerPersonaViewSpec[];
}

const DEFAULT_PERSONAS: BuyerPersonaViewSpec[] = [
  {
    id: "developer",
    roleLabel: "Engineers & Architects",
    eyebrow: "TYPED AST & PORTABLE NEXT.JS EXPORT",
    headline: "Build visually with 63 typed blocks and export clean Next.js App Router TSX.",
    subheadline: "No proprietary runtime lock-in. Every section maps to a deterministic TypeScript component with scoped CSS variables and automated node:test verification.",
    valueBullets: [
      "Zero dark-mode ancestor bleed via ComposableSiteThemeScope (--cw-* variables)",
      "1-click export to Next.js page.tsx, standalone Semantic HTML5, or JSON AST",
      "Per-block SSR error boundaries and strict URL protocol whitelisting"
    ],
    codeOrArchitectureTitle: "Exported Next.js Server Component",
    codeOrArchitectureSnippet: `<ComposableSiteThemeScope presetId="obsidian-emerald" mode="dark">\n  <MegaHeaderBlock surface="midnight-dark" stickyBlur />\n  <AsymmetricBentoShowcase surface="crisp-light" layoutRatio="7-5" />\n  <InteractiveRoiCalculatorBlock surface="warm-paper" />\n</ComposableSiteThemeScope>`,
    primaryCtaLabel: "Inspect Portable Code Exporter",
    primaryCtaHref: "/docs"
  },
  {
    id: "growth-marketer",
    roleLabel: "Product & Growth Leads",
    eyebrow: "SELF-SERVE CONVERSION & SEO ENGINE",
    headline: "Launch multi-page campaigns with interactive ROI calculators and 1200×630 social cards.",
    subheadline: "Assemble high-converting B2B SaaS, agency, and launch pages in minutes with built-in SERP pixel meters and 3-step lead qualification wizards.",
    valueBullets: [
      "Interactive ROI calculator, 3-step lead wizard, and guided plan recommender quiz",
      "Real-time 580px Google SERP title meter and 1200×630 OpenGraph preview",
      "0-token Brand Voice DNA section refiner with 1-click revision rollback"
    ],
    codeOrArchitectureTitle: "Conversion & SEO Readiness Summary",
    codeOrArchitectureSnippet: `Page Route: /pricing\nMeta Title: 52/60 chars (~494px / 580px optimal)\nOpenGraph: 1200×630 card verified\nInteractive Blocks: ROI Calculator + Categorized Matrix + Lead Wizard`,
    primaryCtaLabel: "Explore Multi-Page Blueprints",
    primaryCtaHref: "/pricing"
  },
  {
    id: "enterprise-buyer",
    roleLabel: "Technical Evaluators & Execs",
    eyebrow: "WCAG AA COMPLIANCE & GOVERNANCE",
    headline: "Deterministic accessibility, transparent SLA architecture boards, and pre-publish audits.",
    subheadline: "Every theme preset and component is audited against WCAG AA contrast thresholds (>= 4.5:1) and pre-flight launch readiness checks.",
    valueBullets: [
      "All 90 foreground/background pairs across 5 presets pass WCAG AA (>= 4.5:1)",
      "Built-in Trust Center & Subsystem Health Board block for procurement reviews",
      "Automated 0–100 Pre-Publish Site Readiness Auditor across all site routes"
    ],
    codeOrArchitectureTitle: "Pre-Publish Governance Audit",
    codeOrArchitectureSnippet: `Launch Readiness Score: 100 / 100\nWCAG AA Contrast: Verified (Min 5.12:1)\nRoute & Title Uniqueness: 4/4 Pages Pass\nSurface Contrast Cadence: Optimal Alternation`,
    primaryCtaLabel: "Review Trust & Governance Spec",
    primaryCtaHref: "/docs"
  }
];

export const PersonaAdaptiveHeroSwitcherBlock = safeRenderWave9<PersonaAdaptiveHeroSwitcherBlockProps>(
  "PersonaAdaptiveHeroSwitcherBlock",
  function PersonaAdaptiveHeroSwitcherBlockInner({
    surface = "midnight-dark",
    themePresetId = "obsidian-emerald",
    themeMode = "dark",
    personas = DEFAULT_PERSONAS
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="PersonaAdaptiveHeroSwitcherBlock"
        data-surface={surface}
        className={`w-full overflow-x-clip py-16 md:py-24 ${surfaceClasses.sectionClass}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PersonaAdaptiveHeroSwitcherIsland
            personas={personas}
            isDarkSurface={isDark}
          />
        </div>
      </section>
    );
  }
);

export const INTERACTIVE_WALKTHROUGH_BLOCKS = {
  InteractiveProductTourTabsBlock,
  BeforeAfterArchitectureSliderBlock,
  ArchitectureDiagramFlowBlock,
  PersonaAdaptiveHeroSwitcherBlock
} as const;
