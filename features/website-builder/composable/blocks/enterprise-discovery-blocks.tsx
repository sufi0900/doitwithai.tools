import React from "react";
import {
  InteractiveFaqCommandSearchIsland,
  IntegrationEcosystemGridIsland,
  LiveArchitectureSlaStatusIsland,
  InteractivePlanRecommenderQuizIsland,
  type FaqCommandItem,
  type IntegrationConnectorItem,
  type ArchitectureSubsystemSpec,
  type SecurityCompliancePillar
} from "./client/EnterpriseDiscoveryIslands";
import {
  resolveSurfaceClassesV4,
  type SurfaceVariantV4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";

function safeRenderWave6<P>(
  blockName: string,
  Component: React.ComponentType<P>
): React.FC<P> {
  const Wrapped: React.FC<P> = (props: P) => {
    try {
      return <Component {...props} />;
    } catch (err) {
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
  Wrapped.displayName = `SafeWave6(${blockName})`;
  return Wrapped;
}

function isDarkSurfaceVariant(surface?: SurfaceVariantV4, mode?: ThemeModeV4): boolean {
  if (surface === "midnight-dark" || surface === "slate-dark") return true;
  if (surface === "crisp-light" || surface === "warm-paper") return false;
  return mode === "dark";
}

/* ============================================================================
 * 1. InteractiveFaqCommandSearchBlock
 * ========================================================================== */

export interface InteractiveFaqCommandSearchBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  searchPlaceholder?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  items?: FaqCommandItem[];
}

const DEFAULT_FAQ_ITEMS: FaqCommandItem[] = [
  {
    id: "faq-theme-isolation",
    category: "Architecture",
    question: "How does the builder prevent dark-mode styles from leaking into light-mode pages?",
    answer:
      "Each site canvas renders inside an isolated ComposableSiteThemeScope with explicit --cw-* semantic CSS variables and colorScheme scoping, preventing parent Studio dark chrome from hijacking light surfaces.",
    docHref: "/docs",
    docLabel: "Inspect Theme Token Spec"
  },
  {
    id: "faq-wcag-contrast",
    category: "Accessibility",
    question: "Are all theme presets verified for WCAG AA readability?",
    answer:
      "Yes. All 5 theme presets across both Light and Dark modes (90 foreground/background pairs) are deterministically tested to maintain >= 4.5:1 body text contrast and >= 3.0:1 UI accent contrast.",
    docHref: "/docs",
    docLabel: "View Contrast Audit Matrix"
  },
  {
    id: "faq-seo-opengraph",
    category: "SEO & Publishing",
    question: "Can I customize meta titles, descriptions, and 1200×630 OpenGraph cards per page?",
    answer:
      "Every page in a multi-page blueprint includes an SEO & OpenGraph Inspector with real-time 580px SERP truncation checks, 120–160 character description meters, and a zero-token block-to-SEO synthesizer.",
    docHref: "/pricing",
    docLabel: "Explore Publishing Features"
  },
  {
    id: "faq-schema-safety",
    category: "Security & Privacy",
    question: "How are external links and form submissions sanitized?",
    answer:
      "All user-configured links pass through protocol whitelisting (blocking javascript: and data: URIs), and every section block renders inside an SSR-safe error boundary.",
    docHref: "/docs",
    docLabel: "Read Security Architecture"
  }
];

export const InteractiveFaqCommandSearchBlock = safeRenderWave6<InteractiveFaqCommandSearchBlockProps>(
  "InteractiveFaqCommandSearchBlock",
  function InteractiveFaqCommandSearchBlockInner({
    eyebrow = "SELF-SERVE KNOWLEDGE BASE",
    heading = "Search technical architecture, billing, and security answers",
    subheading = "Filter by category or type a keyword to jump directly to verified documentation.",
    searchPlaceholder,
    surface = "crisp-light",
    themePresetId = "obsidian-emerald",
    themeMode = "light",
    items = DEFAULT_FAQ_ITEMS
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="InteractiveFaqCommandSearchBlock"
        data-surface={surface}
        className={`w-full overflow-x-clip py-16 md:py-24 ${surfaceClasses.sectionClass}`}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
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
            <InteractiveFaqCommandSearchIsland
              searchPlaceholder={searchPlaceholder}
              items={items}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 2. IntegrationEcosystemGridBlock
 * ========================================================================== */

export interface IntegrationEcosystemGridBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  connectors?: IntegrationConnectorItem[];
}

const DEFAULT_CONNECTORS: IntegrationConnectorItem[] = [
  {
    id: "conn-cloudflare-workers-ai",
    name: "Cloudflare Workers AI",
    category: "AI & LLMs",
    protocolBadge: "Edge Binding",
    summary: "Run low-latency image synthesis and edge inference directly inside your Worker runtime.",
    docsHref: "/docs"
  },
  {
    id: "conn-gemini-flash",
    name: "Google Gemini Flash",
    category: "AI & LLMs",
    protocolBadge: "REST SDK",
    summary: "Structured JSON schema generation, art direction prompts, and content research pipelines.",
    docsHref: "/docs"
  },
  {
    id: "conn-supabase-postgres",
    name: "Supabase Postgres & RLS",
    category: "Data & Storage",
    protocolBadge: "Postgres TLS",
    summary: "Row-level security enforced credit ledgers, project persistence, and multi-tenant auth.",
    docsHref: "/docs"
  },
  {
    id: "conn-sanity-cms",
    name: "Sanity Content Lake",
    category: "Data & Storage",
    protocolBadge: "GROQ / Webhook",
    summary: "Structured editorial content, portable text blocks, and real-time ISR cache revalidation.",
    docsHref: "/docs"
  },
  {
    id: "conn-resend-email",
    name: "Transactional Email & Webhooks",
    category: "Messaging & Ops",
    protocolBadge: "Signed Webhook",
    summary: "Instant lead qualification alerts, onboarding sequences, and delivery receipts.",
    docsHref: "/docs"
  },
  {
    id: "conn-opengraph-compositor",
    name: "1200×630 PNG Social Compositor",
    category: "Messaging & Ops",
    protocolBadge: "Edge Canvas",
    summary: "Deterministic crisp typography overlay and social card rendering for every published page.",
    docsHref: "/docs"
  }
];

export const IntegrationEcosystemGridBlock = safeRenderWave6<IntegrationEcosystemGridBlockProps>(
  "IntegrationEcosystemGridBlock",
  function IntegrationEcosystemGridBlockInner({
    eyebrow = "INTEGRATION ECOSYSTEM",
    heading = "Connect your existing data, AI models, and edge infrastructure",
    subheading = "Filter by category or protocol to inspect supported connectors and typed webhook schemas.",
    surface = "warm-paper",
    themePresetId = "obsidian-emerald",
    themeMode = "light",
    connectors = DEFAULT_CONNECTORS
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="IntegrationEcosystemGridBlock"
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
            <IntegrationEcosystemGridIsland
              connectors={connectors}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 3. LiveArchitectureSlaStatusBlock
 * ========================================================================== */

export interface LiveArchitectureSlaStatusBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  trustCenterHref?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
  subsystems?: ArchitectureSubsystemSpec[];
  securityPillars?: SecurityCompliancePillar[];
}

const DEFAULT_SUBSYSTEMS: ArchitectureSubsystemSpec[] = [
  {
    id: "sub-edge-ssr",
    name: "Edge SSR & Composable Page Renderer",
    architectureNote: "Zero-CLS section boundaries with isolated theme variable scoping",
    verificationMethod: "SSR Boundary Check",
    statusLabel: "Operational"
  },
  {
    id: "sub-schema-validator",
    name: "Zod Lazy AST & Prop Sanitizer",
    architectureNote: "Deterministic URL protocol filtering and schema fallback recovery",
    verificationMethod: "Runtime Schema Guard",
    statusLabel: "Operational"
  },
  {
    id: "sub-asset-pipeline",
    name: "Hybrid Infographic & 1200×630 OG Compositor",
    architectureNote: "Edge-cached raster & SVG typography overlay pipeline",
    verificationMethod: "Asset Integrity Check",
    statusLabel: "Operational"
  },
  {
    id: "sub-persistence-rls",
    name: "Workspace State & Credit Ledger Persistence",
    architectureNote: "Row-Level Security isolated workspace documents and atomic ledger writes",
    verificationMethod: "RLS Policy Guard",
    statusLabel: "Operational"
  }
];

const DEFAULT_SECURITY_PILLARS: SecurityCompliancePillar[] = [
  {
    id: "isolation",
    title: "Tenant & Theme Isolation",
    summary:
      "Every workspace document and theme scope executes within strict boundary guardrails.",
    controls: [
      "Scoped CSS custom properties (--cw-*) prevent cross-context style bleed",
      "Per-block error boundaries prevent a malformed block from crashing a page",
      "Strict protocol sanitization blocks unsafe javascript: and data: URIs"
    ]
  },
  {
    id: "data-governance",
    title: "Data & Schema Governance",
    summary:
      "All page blueprints and user inputs are validated against typed schemas before storage.",
    controls: [
      "Deterministic Zod schema validation on save and publish",
      "Supabase Row-Level Security (RLS) isolates user workspace records",
      "Zero third-party tracking scripts injected into published layouts"
    ]
  },
  {
    id: "accessibility",
    title: "WCAG AA Accessibility",
    summary:
      "Built-in contrast and keyboard navigation checks keep every page inclusive.",
    controls: [
      "All 90 preset surface pairs verified at >= 4.5:1 text contrast ratio",
      "Keyboard Escape dismiss and aria-expanded semantics on interactive drawers",
      "Responsive mobile card fallbacks eliminate horizontal scroll bars at 390px"
    ]
  }
];

export const LiveArchitectureSlaStatusBlock = safeRenderWave6<LiveArchitectureSlaStatusBlockProps>(
  "LiveArchitectureSlaStatusBlock",
  function LiveArchitectureSlaStatusBlockInner({
    eyebrow = "TRUST CENTER & SYSTEM ARCHITECTURE",
    heading = "Engineered for deterministic reliability, security, and WCAG accessibility",
    subheading = "Inspect our runtime subsystem status and technical governance controls before deploying to production.",
    trustCenterHref = "/docs",
    surface = "midnight-dark",
    themePresetId = "obsidian-emerald",
    themeMode = "dark",
    subsystems = DEFAULT_SUBSYSTEMS,
    securityPillars = DEFAULT_SECURITY_PILLARS
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="LiveArchitectureSlaStatusBlock"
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
            <LiveArchitectureSlaStatusIsland
              subsystems={subsystems}
              securityPillars={securityPillars}
              trustCenterHref={trustCenterHref}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

/* ============================================================================
 * 4. InteractivePlanRecommenderQuizBlock
 * ========================================================================== */

export interface InteractivePlanRecommenderQuizBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  ctaBaseHref?: string;
  surface?: SurfaceVariantV4;
  themePresetId?: string;
  themeMode?: ThemeModeV4;
}

export const InteractivePlanRecommenderQuizBlock = safeRenderWave6<InteractivePlanRecommenderQuizBlockProps>(
  "InteractivePlanRecommenderQuizBlock",
  function InteractivePlanRecommenderQuizBlockInner({
    eyebrow = "GUIDED PLAN SELECTOR",
    heading = "Find the right workspace tier for your team in three clicks",
    subheading = "Select your team scale, workflow stage, and governance requirements to see your recommended architecture tier.",
    ctaBaseHref = "/pricing",
    surface = "brand-tint",
    themePresetId = "obsidian-emerald",
    themeMode = "light"
  }) {
    const surfaceClasses = resolveSurfaceClassesV4(themePresetId, themeMode, surface);
    const isDark = isDarkSurfaceVariant(surface, themeMode);

    return (
      <section
        data-composable-block="InteractivePlanRecommenderQuizBlock"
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
            <InteractivePlanRecommenderQuizIsland
              ctaBaseHref={ctaBaseHref}
              isDarkSurface={isDark}
            />
          </div>
        </div>
      </section>
    );
  }
);

export const ENTERPRISE_DISCOVERY_BLOCKS = {
  InteractiveFaqCommandSearchBlock,
  IntegrationEcosystemGridBlock,
  LiveArchitectureSlaStatusBlock,
  InteractivePlanRecommenderQuizBlock
} as const;
