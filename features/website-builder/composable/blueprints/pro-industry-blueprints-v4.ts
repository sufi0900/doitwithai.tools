/**
 * Composable AI Website Builder — Wave 4: Multi-Page Industry Website Blueprints
 *
 * Provides 5 complete, production-ready multi-page website architectures (3-4 pages each)
 * built across the 55-block Composable catalog (including Wave 2 Pro Navigation/Layout
 * and Wave 3 High-Converting Interactive blocks) with cohesive Light/Dark surface cadence
 * and WCAG AA contrast compliance.
 *
 * Strictly zero fake testimonials, zero fabricated revenue claims, and zero placeholder Loren Ipsum.
 */

export type IndustryBlueprintCategory =
  | "b2b-saas"
  | "creative-agency"
  | "ai-tool-hub"
  | "consultant-portfolio"
  | "product-launch";

export interface BlueprintBlockInstance {
  id: string;
  type: string;
  props: Record<string, unknown>;
}

export interface BlueprintPageSpec {
  id: string;
  slug: string;
  title: string;
  navLabel: string;
  seoTitle: string;
  seoDescription: string;
  surfaceCadenceSummary: string;
  blocks: BlueprintBlockInstance[];
}

export interface MultiPageIndustryBlueprint {
  id: string;
  category: IndustryBlueprintCategory;
  name: string;
  tagline: string;
  recommendedPresetId: string;
  defaultMode: "light" | "dark";
  targetAudience: string;
  conversionGoal: string;
  keyHighlights: string[];
  pages: BlueprintPageSpec[];
}

export const PRO_INDUSTRY_BLUEPRINTS_V4: MultiPageIndustryBlueprint[] = [
  {
    id: "b2b-saas-enterprise-v4",
    category: "b2b-saas",
    name: "B2B SaaS & Workflow Platform",
    tagline: "Buying-committee architecture with self-serve ROI calculator, technical docs, and release changelog.",
    recommendedPresetId: "obsidian-emerald",
    defaultMode: "dark",
    targetAudience: "Technical evaluators, engineering leads, and operations buyers",
    conversionGoal: "Self-serve workspace activation & technical architecture evaluation",
    keyHighlights: [
      "4 cohesive pages: Overview, Pricing & ROI, Architecture Docs, and Release Changelog",
      "Alternating Obsidian Dark and Crisp Light surfaces for scanability across long pages",
      "Uses MegaHeaderBlock, AsymmetricBentoShowcase, InteractiveRoiCalculatorBlock, and StickyDocsSidebarLayout"
    ],
    pages: [
      {
        id: "saas-page-home",
        slug: "/",
        title: "Platform Overview",
        navLabel: "Overview",
        seoTitle: "Autonomous Workflow Infrastructure | B2B SaaS Blueprint",
        seoDescription: "Orchestrate data pipelines, policy guardrails, and team workflows with deterministic execution.",
        surfaceCadenceSummary: "Midnight Dark Hero -> Crisp Light Bento Grid -> Midnight Dark Case Spotlight -> Crisp Light Matrix -> Midnight Footer",
        blocks: [
          {
            id: "saas-home-ribbon",
            type: "AnnouncementRibbonBlock",
            props: {
              badge: "RELEASE 4.2",
              message: "Scoped runtime isolation and deterministic workflow logs are now available across all workspaces.",
              ctaLabel: "Read Changelog",
              ctaHref: "/changelog",
              surface: "midnight-dark",
              dismissible: true
            }
          },
          {
            id: "saas-home-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "VektorFlow",
              brandBadge: "CORE ENGINE",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Start Free Sandbox",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Read Docs",
              secondaryCtaHref: "/docs"
            }
          },
          {
            id: "saas-home-hero",
            type: "SplitHeroBlock",
            props: {
              eyebrow: "DETERMINISTIC WORKFLOW RUNTIME",
              heading: "Ship mission-critical automations with verifiable audit trails.",
              subheading: "Connect internal APIs, enforce schema validation at every boundary, and monitor execution health in real time without brittle glue scripts.",
              primaryCtaLabel: "Launch Interactive Sandbox",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Explore Architecture Docs",
              secondaryCtaHref: "/docs",
              surface: "midnight-dark",
              layoutVariant: "asymmetric-left"
            }
          },
          {
            id: "saas-home-bento",
            type: "AsymmetricBentoShowcase",
            props: {
              eyebrow: "ENGINE ARCHITECTURE",
              heading: "Designed for high-throughput technical teams",
              subheading: "Every primitive is typed, version-controlled, and observable from local development to edge execution.",
              surface: "crisp-light",
              layoutRatio: "7-5"
            }
          },
          {
            id: "saas-home-case-study",
            type: "CaseStudySpotlightBlock",
            props: {
              eyebrow: "WORKFLOW ARCHITECTURE BLUEPRINT",
              heading: "How distributed engineering teams structure multi-stage validation pipelines",
              subheading: "Switch between pipeline stages to inspect schema checkpoints, retry policies, and latency budgets.",
              surface: "midnight-dark"
            }
          },
          {
            id: "saas-home-cta",
            type: "CtaBannerBlock",
            props: {
              heading: "Ready to benchmark your workflow throughput?",
              subheading: "Use our transparent ROI calculator or spin up a sandbox environment in under two minutes.",
              primaryCtaLabel: "Calculate Team ROI",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Inspect API Reference",
              secondaryCtaHref: "/docs",
              surface: "brand-tint"
            }
          },
          {
            id: "saas-home-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "VektorFlow",
              tagline: "Deterministic workflow orchestration and schema-safe runtime infrastructure.",
              statusLabel: "All edge runtimes operational",
              surface: "midnight-dark",
              showNewsletter: true
            }
          }
        ]
      },
      {
        id: "saas-page-pricing",
        slug: "/pricing",
        title: "Pricing & ROI Calculator",
        navLabel: "Pricing",
        seoTitle: "Transparent Usage Pricing & ROI Calculator | VektorFlow",
        seoDescription: "Model your engineering hours saved, compare plan capabilities, and start with predictable monthly tiers.",
        surfaceCadenceSummary: "Midnight Header -> Crisp Light Pricing Table -> Warm Paper ROI Calculator -> Crisp Light Comparison Matrix -> Midnight Footer",
        blocks: [
          {
            id: "saas-pricing-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "VektorFlow",
              brandBadge: "PRICING",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Start Free Sandbox",
              primaryCtaHref: "#lead-wizard",
              secondaryCtaLabel: "Architecture Docs",
              secondaryCtaHref: "/docs"
            }
          },
          {
            id: "saas-pricing-table",
            type: "PricingTableBlock",
            props: {
              eyebrow: "PREDICTABLE TIERS",
              heading: "Transparent pricing built for engineering teams",
              subheading: "Start in the free development sandbox and scale seamlessly as your workflow volume grows.",
              surface: "crisp-light",
              showBillingToggle: true
            }
          },
          {
            id: "saas-pricing-roi",
            type: "InteractiveRoiCalculatorBlock",
            props: {
              eyebrow: "VALUE ESTIMATOR",
              heading: "Estimate monthly engineering hours and cost savings",
              subheading: "Adjust your team size, weekly automation runs, and average engineering hourly cost to model expected return.",
              surface: "warm-paper",
              defaultTeamSize: 8,
              defaultHoursSavedPerMember: 5,
              defaultHourlyRate: 75,
              platformMonthlyCost: 149,
              ctaLabel: "Request Custom Architecture Review",
              ctaHref: "#lead-wizard"
            }
          },
          {
            id: "saas-pricing-matrix",
            type: "CategorizedComparisonMatrixBlock",
            props: {
              eyebrow: "CAPABILITY BREAKDOWN",
              heading: "Compare runtime quotas, security controls, and SLA coverage",
              subheading: "Filter by category to verify exact specifications across Starter, Growth, and Enterprise tiers.",
              surface: "crisp-light"
            }
          },
          {
            id: "saas-pricing-faq",
            type: "FaqAccordionBlock",
            props: {
              eyebrow: "FREQUENTLY ASKED QUESTIONS",
              heading: "Billing, security evaluation, and deployment answers",
              surface: "warm-paper"
            }
          },
          {
            id: "saas-pricing-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "VektorFlow",
              tagline: "Deterministic workflow orchestration and schema-safe runtime infrastructure.",
              statusLabel: "All edge runtimes operational",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "saas-page-docs",
        slug: "/docs",
        title: "Architecture & Integration Guide",
        navLabel: "Docs",
        seoTitle: "Technical Architecture & SDK Guide | VektorFlow",
        seoDescription: "Step-by-step runtime configuration, webhook verification, and schema guardrail documentation.",
        surfaceCadenceSummary: "Midnight Header -> Crisp Light Sticky Sidebar Docs -> Midnight Dark Terminal Preview -> Midnight Footer",
        blocks: [
          {
            id: "saas-docs-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "VektorFlow",
              brandBadge: "DOCS",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Get API Key",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Changelog",
              secondaryCtaHref: "/changelog"
            }
          },
          {
            id: "saas-docs-sidebar-layout",
            type: "StickyDocsSidebarLayout",
            props: {
              eyebrow: "DEVELOPER DOCUMENTATION",
              heading: "Quickstart & Runtime Security Specification",
              subheading: "Configure deterministic execution policies, typed payloads, and edge retries in under 10 minutes.",
              surface: "crisp-light",
              showCopyCodeButtons: true
            }
          },
          {
            id: "saas-docs-code-tabs",
            type: "CodeSnippetTabsBlock",
            props: {
              eyebrow: "SDK EXAMPLES",
              heading: "Typed workflow definitions in TypeScript, Python, and cURL",
              surface: "midnight-dark"
            }
          },
          {
            id: "saas-docs-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "VektorFlow",
              tagline: "Deterministic workflow orchestration and schema-safe runtime infrastructure.",
              statusLabel: "All edge runtimes operational",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "saas-page-changelog",
        slug: "/changelog",
        title: "Product Changelog & Roadmap",
        navLabel: "Changelog",
        seoTitle: "Product Changelog & Engineering Releases | VektorFlow",
        seoDescription: "Track weekly runtime improvements, new connectors, and security patches.",
        surfaceCadenceSummary: "Midnight Header -> Crisp Light Changelog Timeline -> Brand Tint CTA -> Midnight Footer",
        blocks: [
          {
            id: "saas-changelog-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "VektorFlow",
              brandBadge: "RELEASES",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Start Free Sandbox",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Read Docs",
              secondaryCtaHref: "/docs"
            }
          },
          {
            id: "saas-changelog-timeline",
            type: "ProductChangelogTimelineBlock",
            props: {
              eyebrow: "CONTINUOUS DELIVERY",
              heading: "What we have shipped recently",
              subheading: "Filter release entries by New Features, Performance Improvements, and Security Fixes.",
              surface: "crisp-light"
            }
          },
          {
            id: "saas-changelog-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "VektorFlow",
              tagline: "Deterministic workflow orchestration and schema-safe runtime infrastructure.",
              statusLabel: "All edge runtimes operational",
              surface: "midnight-dark",
              showNewsletter: true
            }
          }
        ]
      }
    ]
  },
  {
    id: "creative-design-agency-v4",
    category: "creative-agency",
    name: "Creative & AI Systems Studio",
    tagline: "Editorial showcase with interactive case studies, transparent capability matrix, and multi-step project intake.",
    recommendedPresetId: "terracotta-editorial",
    defaultMode: "light",
    targetAudience: "Founders, VP of Marketing, and Product leaders commissioning web or AI systems",
    conversionGoal: "Qualified project scope submission via multi-step discovery wizard",
    keyHighlights: [
      "3 pages: Studio Showcase, Selected Work & Architecture Case Studies, and Project Discovery Intake",
      "Warm Paper and Crisp Light editorial cadence paired with high-contrast Carbon Dark spotlights",
      "Includes CaseStudySpotlightBlock, AsymmetricBentoShowcase, TeamFounderGridBlock, and MultiStepLeadWizardBlock"
    ],
    pages: [
      {
        id: "agency-page-home",
        slug: "/",
        title: "Studio Overview",
        navLabel: "Studio",
        seoTitle: "Digital Product & AI Systems Studio | Creative Agency Blueprint",
        seoDescription: "We design and engineer high-converting brand systems, design tokens, and full-stack web applications.",
        surfaceCadenceSummary: "Warm Paper Header & Hero -> Carbon Dark Bento Showcase -> Crisp Light Process Timeline -> Carbon Footer",
        blocks: [
          {
            id: "agency-home-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Atelier Forma",
              brandBadge: "DESIGN & SYSTEMS",
              surface: "warm-paper",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Scope a Project",
              primaryCtaHref: "/contact",
              secondaryCtaLabel: "Selected Work",
              secondaryCtaHref: "/work"
            }
          },
          {
            id: "agency-home-hero",
            type: "CenteredHeroBlock",
            props: {
              eyebrow: "PRODUCT DESIGN & FULL-STACK ENGINEERING",
              heading: "We craft digital flagship experiences that turn complex products into clear category leaders.",
              subheading: "Combining editorial typography, WCAG-verified token architectures, and edge-native performance for ambitious product teams.",
              primaryCtaLabel: "Start Project Discovery",
              primaryCtaHref: "/contact",
              secondaryCtaLabel: "Explore Case Studies",
              secondaryCtaHref: "/work",
              surface: "warm-paper"
            }
          },
          {
            id: "agency-home-bento",
            type: "AsymmetricBentoShowcase",
            props: {
              eyebrow: "CORE CAPABILITIES",
              heading: "End-to-end execution from design system tokens to production deployment",
              subheading: "No handoff friction between brand strategy, interactive UI engineering, and technical SEO.",
              surface: "midnight-dark",
              layoutRatio: "7-5"
            }
          },
          {
            id: "agency-home-process",
            type: "ProcessTimelineBlock",
            props: {
              eyebrow: "HOW WE WORK",
              heading: "A structured four-week sprint cadence with transparent weekly deliverables",
              surface: "crisp-light"
            }
          },
          {
            id: "agency-home-team",
            type: "TeamFounderGridBlock",
            props: {
              eyebrow: "SENIOR LEADERSHIP",
              heading: "Direct collaboration with principal designers and systems architects",
              subheading: "Every engagement is led directly by senior practitioners with deep domain expertise.",
              surface: "warm-paper"
            }
          },
          {
            id: "agency-home-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Atelier Forma",
              tagline: "Editorial design systems and high-performance web applications.",
              statusLabel: "Booking Q1/Q2 product sprints",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "agency-page-work",
        slug: "/work",
        title: "Selected Case Studies",
        navLabel: "Work",
        seoTitle: "Selected Work & System Case Studies | Atelier Forma",
        seoDescription: "Deep-dive architectural breakdowns across B2B SaaS redesigns, design systems, and interactive web apps.",
        surfaceCadenceSummary: "Warm Paper Header -> Crisp Light Case Study Spotlight -> Midnight Dark Before/After -> Warm Paper CTA -> Midnight Footer",
        blocks: [
          {
            id: "agency-work-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Atelier Forma",
              brandBadge: "CASE STUDIES",
              surface: "warm-paper",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Scope a Project",
              primaryCtaHref: "/contact",
              secondaryCtaLabel: "Studio Overview",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "agency-work-spotlight",
            type: "CaseStudySpotlightBlock",
            props: {
              eyebrow: "ARCHITECTURAL CASE STUDIES",
              heading: "Inspect how we solve conversion bottlenecks and design-debt challenges",
              subheading: "Switch tabs to review problem context, token system implementation, and verifiable deliverable architecture.",
              surface: "crisp-light"
            }
          },
          {
            id: "agency-work-compare",
            type: "BeforeAfterBlock",
            props: {
              eyebrow: "SYSTEM TRANSFORMATION",
              heading: "From fragmented legacy pages to a unified composable design language",
              surface: "midnight-dark"
            }
          },
          {
            id: "agency-work-cta",
            type: "CtaBannerBlock",
            props: {
              heading: "Have a flagship launch or platform redesign on your roadmap?",
              subheading: "Share your timeline and technical goals to receive a tailored sprint architecture proposal.",
              primaryCtaLabel: "Open Project Scope Wizard",
              primaryCtaHref: "/contact",
              surface: "warm-paper"
            }
          },
          {
            id: "agency-work-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Atelier Forma",
              tagline: "Editorial design systems and high-performance web applications.",
              statusLabel: "Booking Q1/Q2 product sprints",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "agency-page-contact",
        slug: "/contact",
        title: "Project Discovery & Intake",
        navLabel: "Start a Project",
        seoTitle: "Scope Your Project | Atelier Forma",
        seoDescription: "Complete our 3-step project discovery wizard to outline your deliverables, timeline, and engineering requirements.",
        surfaceCadenceSummary: "Warm Paper Header -> Crisp Light Multi-Step Intake Wizard -> Warm Paper FAQ -> Midnight Footer",
        blocks: [
          {
            id: "agency-contact-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Atelier Forma",
              brandBadge: "DISCOVERY",
              surface: "warm-paper",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "View Case Studies",
              primaryCtaHref: "/work",
              secondaryCtaLabel: "Studio Home",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "agency-contact-wizard",
            type: "MultiStepLeadWizardBlock",
            props: {
              eyebrow: "PROJECT SCOPE WIZARD",
              heading: "Tell us about your product, timeline, and design system goals",
              subheading: "Complete three quick steps so our principal architects can prepare a concrete sprint roadmap before our first call.",
              surface: "crisp-light",
              submitButtonLabel: "Request Tailored Sprint Proposal"
            }
          },
          {
            id: "agency-contact-faq",
            type: "FaqAccordionBlock",
            props: {
              eyebrow: "ENGAGEMENT DETAILS",
              heading: "Common questions about sprint deliverables, code ownership, and handoff",
              surface: "warm-paper"
            }
          },
          {
            id: "agency-contact-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Atelier Forma",
              tagline: "Editorial design systems and high-performance web applications.",
              statusLabel: "Booking Q1/Q2 product sprints",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      }
    ]
  },
  {
    id: "ai-multi-tool-hub-v4",
    category: "ai-tool-hub",
    name: "AI Multi-Tool & Directory Hub",
    tagline: "Interactive tool discovery directory with feature comparison matrix, integration docs, and credit calculator.",
    recommendedPresetId: "cobalt-enterprise",
    defaultMode: "light",
    targetAudience: "Creators, marketers, and developers comparing and running specialized AI workflows",
    conversionGoal: "Tool workspace activation and credit tier selection",
    keyHighlights: [
      "3 pages: Tool Directory Hub, Workflow & Integration Guide, and Credit Plans & ROI",
      "High-clarity Crisp Light and Brand Tint surfaces with Midnight Dark technical blocks",
      "Combines CategorizedComparisonMatrixBlock, AsymmetricBentoShowcase, and InteractiveRoiCalculatorBlock"
    ],
    pages: [
      {
        id: "hub-page-home",
        slug: "/",
        title: "AI Tool Directory & Hub",
        navLabel: "Tools Hub",
        seoTitle: "Unified AI Studio & Workflow Directory | AI Multi-Tool Blueprint",
        seoDescription: "Explore specialized AI generators, compare model capabilities, and launch browser-native workflows.",
        surfaceCadenceSummary: "Crisp Light Header & Hero -> Brand Tint Bento Showcase -> Crisp Light Comparison Matrix -> Midnight Footer",
        blocks: [
          {
            id: "hub-home-ribbon",
            type: "AnnouncementRibbonBlock",
            props: {
              badge: "NEW STUDIO",
              message: "Composable Website Builder V4 and Infographic Compositor are now live in your workspace.",
              ctaLabel: "Explore Tools",
              ctaHref: "#tool-matrix",
              surface: "brand-tint",
              dismissible: true
            }
          },
          {
            id: "hub-home-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "SynthHub AI",
              brandBadge: "MULTI-TOOL OS",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Open Studio",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Workflow Guides",
              secondaryCtaHref: "/guides"
            }
          },
          {
            id: "hub-home-hero",
            type: "SplitHeroBlock",
            props: {
              eyebrow: "ALL-IN-ONE CREATIVE & TECHNICAL WORKSPACE",
              heading: "One unified workspace for long-form content, visual assets, and composable web pages.",
              subheading: "Eliminate tab fatigue across disconnected subscriptions. Run structured prompts, verify outputs, and export production-ready assets.",
              primaryCtaLabel: "Launch Free Workspace",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Browse Workflow Guides",
              secondaryCtaHref: "/guides",
              surface: "crisp-light",
              layoutVariant: "asymmetric-left"
            }
          },
          {
            id: "hub-home-bento",
            type: "AsymmetricBentoShowcase",
            props: {
              eyebrow: "MODULAR STUDIOS",
              heading: "Purpose-built interfaces instead of generic chat boxes",
              subheading: "Each tool provides structured controls, live previews, and deterministic export formats.",
              surface: "brand-tint",
              layoutRatio: "6-6"
            }
          },
          {
            id: "hub-home-matrix",
            type: "CategorizedComparisonMatrixBlock",
            props: {
              eyebrow: "STUDIO CAPABILITY MATRIX",
              heading: "Compare input formats, export targets, and workspace quotas",
              subheading: "Switch categories to inspect exact specifications across every integrated studio tool.",
              surface: "crisp-light"
            }
          },
          {
            id: "hub-home-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "SynthHub AI",
              tagline: "Structured AI studios for content, infographics, and composable web systems.",
              statusLabel: "All generation pipelines online",
              surface: "midnight-dark",
              showNewsletter: true
            }
          }
        ]
      },
      {
        id: "hub-page-guides",
        slug: "/guides",
        title: "Workflow Playbooks & Documentation",
        navLabel: "Playbooks",
        seoTitle: "AI Workflow Playbooks & Prompt Architecture | SynthHub AI",
        seoDescription: "Step-by-step guides for chaining research, visual generation, and page publishing.",
        surfaceCadenceSummary: "Crisp Light Header -> Warm Paper Sticky Sidebar Playbooks -> Midnight Dark Changelog -> Midnight Footer",
        blocks: [
          {
            id: "hub-guides-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "SynthHub AI",
              brandBadge: "PLAYBOOKS",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Open Studio",
              primaryCtaHref: "/pricing",
              secondaryCtaLabel: "Tools Hub",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "hub-guides-docs",
            type: "StickyDocsSidebarLayout",
            props: {
              eyebrow: "STEP-BY-STEP PLAYBOOKS",
              heading: "How to chain research, brand voice DNA, and visual generation",
              subheading: "Follow repeatable playbooks to produce verified articles, social graphics, and landing pages.",
              surface: "warm-paper",
              showCopyCodeButtons: true
            }
          },
          {
            id: "hub-guides-changelog",
            type: "ProductChangelogTimelineBlock",
            props: {
              eyebrow: "MODEL & STUDIO UPDATES",
              heading: "Recent pipeline upgrades and new export formats",
              subheading: "Track weekly additions across our writing, visual, and website builder studios.",
              surface: "midnight-dark"
            }
          },
          {
            id: "hub-guides-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "SynthHub AI",
              tagline: "Structured AI studios for content, infographics, and composable web systems.",
              statusLabel: "All generation pipelines online",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "hub-page-pricing",
        slug: "/pricing",
        title: "Workspace Plans & Credit Calculator",
        navLabel: "Pricing",
        seoTitle: "Workspace Plans & Subscription Consolidation Calculator | SynthHub AI",
        seoDescription: "Compare credit allowances and calculate how much your team saves by consolidating standalone AI tools.",
        surfaceCadenceSummary: "Crisp Light Header & Pricing -> Brand Tint ROI Calculator -> Crisp Light FAQ -> Midnight Footer",
        blocks: [
          {
            id: "hub-pricing-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "SynthHub AI",
              brandBadge: "PLANS",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Start Free Plan",
              primaryCtaHref: "#plans",
              secondaryCtaLabel: "View Playbooks",
              secondaryCtaHref: "/guides"
            }
          },
          {
            id: "hub-pricing-table",
            type: "PricingTableBlock",
            props: {
              eyebrow: "FLEXIBLE WORKSPACE TIERS",
              heading: "Start with daily free runs or unlock higher batch concurrency",
              surface: "crisp-light",
              showBillingToggle: true
            }
          },
          {
            id: "hub-pricing-roi",
            type: "InteractiveRoiCalculatorBlock",
            props: {
              eyebrow: "CONSOLIDATION SAVINGS",
              heading: "Calculate hours and subscription spend saved across your team",
              subheading: "Model weekly content and design output across your team members.",
              surface: "brand-tint",
              defaultTeamSize: 5,
              defaultHoursSavedPerMember: 6,
              defaultHourlyRate: 55,
              platformMonthlyCost: 49,
              ctaLabel: "Activate Workspace Now",
              ctaHref: "#plans"
            }
          },
          {
            id: "hub-pricing-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "SynthHub AI",
              tagline: "Structured AI studios for content, infographics, and composable web systems.",
              statusLabel: "All generation pipelines online",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      }
    ]
  },
  {
    id: "consultant-advisory-portfolio-v4",
    category: "consultant-portfolio",
    name: "Technical Advisor & Consultant Portfolio",
    tagline: "Authority-driven advisory architecture with clear engagement models, technical case breakdowns, and intake booking.",
    recommendedPresetId: "nordic-amber",
    defaultMode: "light",
    targetAudience: "CTOs, Founders, and VP Engineering seeking architecture audits or fractional advisory",
    conversionGoal: "Advisory inquiry & technical audit booking via structured qualification form",
    keyHighlights: [
      "3 pages: Advisory Overview, Architecture Case Breakdowns, and Audit Intake Form",
      "Editorial Warm Paper and Crisp Light contrast paired with Slate Dark deep-dives",
      "Uses CaseStudySpotlightBlock, CategorizedComparisonMatrixBlock, and MultiStepLeadWizardBlock"
    ],
    pages: [
      {
        id: "consultant-page-home",
        slug: "/",
        title: "Advisory & Architecture Overview",
        navLabel: "Advisory",
        seoTitle: "Principal Systems Advisory & Architecture Audits | Consultant Blueprint",
        seoDescription: "Independent technical due diligence, cloud cost optimization, and AI systems architecture for scaling teams.",
        surfaceCadenceSummary: "Crisp Light Header & Hero -> Warm Paper Engagement Tiers -> Midnight Dark Case Spotlight -> Midnight Footer",
        blocks: [
          {
            id: "consultant-home-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Kestrel Advisory",
              brandBadge: "SYSTEMS PRACTICE",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Book Architecture Audit",
              primaryCtaHref: "/book",
              secondaryCtaLabel: "Case Breakdowns",
              secondaryCtaHref: "/case-studies"
            }
          },
          {
            id: "consultant-home-hero",
            type: "SplitHeroBlock",
            props: {
              eyebrow: "FRACTIONAL ARCHITECTURE & TECHNICAL DUE DILIGENCE",
              heading: "Eliminate scaling bottlenecks before they stall your product roadmap.",
              subheading: "Hands-on systems audits, edge migration roadmaps, and AI cost-governance frameworks for Series A–C engineering organizations.",
              primaryCtaLabel: "Schedule Discovery Assessment",
              primaryCtaHref: "/book",
              secondaryCtaLabel: "Review Technical Breakdowns",
              secondaryCtaHref: "/case-studies",
              surface: "crisp-light",
              layoutVariant: "asymmetric-left"
            }
          },
          {
            id: "consultant-home-matrix",
            type: "CategorizedComparisonMatrixBlock",
            props: {
              eyebrow: "ENGAGEMENT MODELS",
              heading: "Structured advisory formats with clear deliverables",
              subheading: "Compare our 2-Week Architecture Audit, Monthly Fractional Advisory, and Board Technical Due Diligence packages.",
              surface: "warm-paper"
            }
          },
          {
            id: "consultant-home-team",
            type: "TeamFounderGridBlock",
            props: {
              eyebrow: "PRACTICE PRINCIPALS",
              heading: "Led by veteran distributed-systems and staff engineers",
              subheading: "We work directly inside your repositories, telemetry dashboards, and RFC workflows.",
              surface: "crisp-light"
            }
          },
          {
            id: "consultant-home-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Kestrel Advisory",
              tagline: "Independent systems architecture, edge performance, and AI governance advisory.",
              statusLabel: "Accepting 2 advisory retainers this quarter",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "consultant-page-cases",
        slug: "/case-studies",
        title: "Architecture Case Breakdowns",
        navLabel: "Case Studies",
        seoTitle: "Technical Case Breakdowns & Reference Architectures | Kestrel Advisory",
        seoDescription: "Inspect real-world architecture patterns for latency reduction, tenant isolation, and inference cost governance.",
        surfaceCadenceSummary: "Crisp Light Header -> Midnight Dark Case Spotlight -> Warm Paper Docs Playbook -> Midnight Footer",
        blocks: [
          {
            id: "consultant-cases-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Kestrel Advisory",
              brandBadge: "CASE BREAKDOWNS",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Book Architecture Audit",
              primaryCtaHref: "/book",
              secondaryCtaLabel: "Advisory Home",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "consultant-cases-spotlight",
            type: "CaseStudySpotlightBlock",
            props: {
              eyebrow: "REFERENCE ARCHITECTURES",
              heading: "Deep-dive systems blueprints across edge compute, database sharding, and AI routing",
              subheading: "Select an architectural challenge below to review the diagnostic methodology and target state.",
              surface: "midnight-dark"
            }
          },
          {
            id: "consultant-cases-docs",
            type: "StickyDocsSidebarLayout",
            props: {
              eyebrow: "AUDIT METHODOLOGY",
              heading: "How we conduct a two-week technical architecture review",
              subheading: "Every engagement produces an actionable RFC package, risk register, and prioritized 90-day execution plan.",
              surface: "warm-paper",
              showCopyCodeButtons: false
            }
          },
          {
            id: "consultant-cases-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Kestrel Advisory",
              tagline: "Independent systems architecture, edge performance, and AI governance advisory.",
              statusLabel: "Accepting 2 advisory retainers this quarter",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "consultant-page-book",
        slug: "/book",
        title: "Book an Architecture Assessment",
        navLabel: "Book Assessment",
        seoTitle: "Request an Architecture Audit or Retainer | Kestrel Advisory",
        seoDescription: "Share your current stack, scaling priorities, and target timeline to schedule an initial principal consultation.",
        surfaceCadenceSummary: "Crisp Light Header -> Warm Paper Multi-Step Lead Wizard -> Crisp Light ROI Estimator -> Midnight Footer",
        blocks: [
          {
            id: "consultant-book-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "Kestrel Advisory",
              brandBadge: "INTAKE",
              surface: "crisp-light",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "View Case Breakdowns",
              primaryCtaHref: "/case-studies",
              secondaryCtaLabel: "Advisory Home",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "consultant-book-wizard",
            type: "MultiStepLeadWizardBlock",
            props: {
              eyebrow: "TECHNICAL INTAKE",
              heading: "Outline your current architecture and primary engineering objectives",
              subheading: "We review your submission prior to our call so we can focus immediately on technical trade-offs.",
              surface: "warm-paper",
              submitButtonLabel: "Request Principal Consultation"
            }
          },
          {
            id: "consultant-book-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "Kestrel Advisory",
              tagline: "Independent systems architecture, edge performance, and AI governance advisory.",
              statusLabel: "Accepting 2 advisory retainers this quarter",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      }
    ]
  },
  {
    id: "product-launch-campaign-v4",
    category: "product-launch",
    name: "Flagship Product Launch & Early Access",
    tagline: "High-focus launch campaign with interactive feature bento, transparent release timeline, and priority access intake.",
    recommendedPresetId: "violet-studio",
    defaultMode: "dark",
    targetAudience: "Early adopters, technical champions, and design partners evaluating a new product release",
    conversionGoal: "Design-partner & early-access onboarding via multi-step qualification wizard",
    keyHighlights: [
      "3 pages: Launch Spotlight, Interactive Spec & Changelog, and Priority Access Onboarding",
      "High-contrast Violet Studio dark surfaces balanced with Crisp Light specification tables",
      "Features AnnouncementRibbonBlock, AsymmetricBentoShowcase, ProductChangelogTimelineBlock, and MultiStepLeadWizardBlock"
    ],
    pages: [
      {
        id: "launch-page-home",
        slug: "/",
        title: "Launch Spotlight",
        navLabel: "Launch",
        seoTitle: "Introducing NovaCanvas 2.0 | Product Launch Blueprint",
        seoDescription: "Real-time collaborative architecture boards with deterministic code generation and zero-latency pan/zoom.",
        surfaceCadenceSummary: "Midnight Ribbon & Header -> Midnight Hero -> Crisp Light Bento Showcase -> Midnight CTA -> Midnight Footer",
        blocks: [
          {
            id: "launch-home-ribbon",
            type: "AnnouncementRibbonBlock",
            props: {
              badge: "EARLY ACCESS",
              message: "Cohort 3 onboarding is now open for product and engineering teams.",
              ctaLabel: "Request Access",
              ctaHref: "/early-access",
              surface: "midnight-dark",
              dismissible: false
            }
          },
          {
            id: "launch-home-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "NovaCanvas",
              brandBadge: "RELEASE 2.0",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Join Early Access",
              primaryCtaHref: "/early-access",
              secondaryCtaLabel: "Technical Specs",
              secondaryCtaHref: "/specs"
            }
          },
          {
            id: "launch-home-hero",
            type: "CenteredHeroBlock",
            props: {
              eyebrow: "NEXT-GENERATION SYSTEM DESIGN CANVAS",
              heading: "Map complex software architectures and export runnable infrastructure schemas.",
              subheading: "Built for teams that outgrew static whiteboards. Keep diagrams synchronized with live repository schemas.",
              primaryCtaLabel: "Apply for Early Access",
              primaryCtaHref: "/early-access",
              secondaryCtaLabel: "Inspect Release Roadmap",
              secondaryCtaHref: "/specs",
              surface: "midnight-dark"
            }
          },
          {
            id: "launch-home-bento",
            type: "AsymmetricBentoShowcase",
            props: {
              eyebrow: "WHAT IS NEW IN 2.0",
              heading: "Engineered from the ground up for bidirectional schema sync",
              subheading: "Every node on your canvas maps directly to validated TypeScript, Zod, and OpenAPI definitions.",
              surface: "crisp-light",
              layoutRatio: "7-5"
            }
          },
          {
            id: "launch-home-cta",
            type: "CtaBannerBlock",
            props: {
              heading: "Reserve your workspace in the Cohort 3 rollout",
              subheading: "Design partners receive direct migration support and priority feature voting.",
              primaryCtaLabel: "Complete Onboarding Profile",
              primaryCtaHref: "/early-access",
              surface: "brand-tint"
            }
          },
          {
            id: "launch-home-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "NovaCanvas",
              tagline: "Bidirectional architecture canvas and schema generator.",
              statusLabel: "Cohort 3 rollout active",
              surface: "midnight-dark",
              showNewsletter: true
            }
          }
        ]
      },
      {
        id: "launch-page-specs",
        slug: "/specs",
        title: "Technical Specifications & Release Roadmap",
        navLabel: "Specs & Roadmap",
        seoTitle: "Technical Specifications & Rollout Roadmap | NovaCanvas 2.0",
        seoDescription: "Review supported schema formats, keyboard workflows, and upcoming milestone releases.",
        surfaceCadenceSummary: "Midnight Header -> Crisp Light Comparison Matrix -> Warm Paper Changelog Timeline -> Midnight Footer",
        blocks: [
          {
            id: "launch-specs-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "NovaCanvas",
              brandBadge: "SPECIFICATIONS",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Join Early Access",
              primaryCtaHref: "/early-access",
              secondaryCtaLabel: "Launch Home",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "launch-specs-matrix",
            type: "CategorizedComparisonMatrixBlock",
            props: {
              eyebrow: "TECHNICAL SPECIFICATIONS",
              heading: "Supported export schemas, security controls, and collaboration limits",
              subheading: "Inspect what is included in the Cohort 3 Early Access release versus upcoming GA milestones.",
              surface: "crisp-light"
            }
          },
          {
            id: "launch-specs-changelog",
            type: "ProductChangelogTimelineBlock",
            props: {
              eyebrow: "ROLLOUT MILESTONES",
              heading: "Release velocity and upcoming capabilities",
              subheading: "Filter milestones across Core Engine, Schema Exporters, and Security Controls.",
              surface: "warm-paper"
            }
          },
          {
            id: "launch-specs-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "NovaCanvas",
              tagline: "Bidirectional architecture canvas and schema generator.",
              statusLabel: "Cohort 3 rollout active",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      },
      {
        id: "launch-page-access",
        slug: "/early-access",
        title: "Early Access Onboarding",
        navLabel: "Early Access",
        seoTitle: "Request Early Access | NovaCanvas 2.0",
        seoDescription: "Complete your team profile to unlock priority workspace provisioning.",
        surfaceCadenceSummary: "Midnight Header -> Crisp Light Multi-Step Onboarding Wizard -> Warm Paper FAQ -> Midnight Footer",
        blocks: [
          {
            id: "launch-access-header",
            type: "MegaHeaderBlock",
            props: {
              brandName: "NovaCanvas",
              brandBadge: "ONBOARDING",
              surface: "midnight-dark",
              stickyBlur: true,
              showThemeToggle: true,
              primaryCtaLabel: "Technical Specs",
              primaryCtaHref: "/specs",
              secondaryCtaLabel: "Launch Home",
              secondaryCtaHref: "/"
            }
          },
          {
            id: "launch-access-wizard",
            type: "MultiStepLeadWizardBlock",
            props: {
              eyebrow: "COHORT 3 ONBOARDING",
              heading: "Configure your early-access workspace profile",
              subheading: "Tell us about your current architecture stack and team size so we can enable the right schema exporters.",
              surface: "crisp-light",
              submitButtonLabel: "Reserve Priority Workspace"
            }
          },
          {
            id: "launch-access-faq",
            type: "FaqAccordionBlock",
            props: {
              eyebrow: "ROLLOUT FAQ",
              heading: "Answers on early-access pricing, data privacy, and schema portability",
              surface: "warm-paper"
            }
          },
          {
            id: "launch-access-footer",
            type: "RichMultiColumnFooterBlock",
            props: {
              brandName: "NovaCanvas",
              tagline: "Bidirectional architecture canvas and schema generator.",
              statusLabel: "Cohort 3 rollout active",
              surface: "midnight-dark",
              showNewsletter: false
            }
          }
        ]
      }
    ]
  }
];

export function getIndustryBlueprintById(id: string): MultiPageIndustryBlueprint | undefined {
  return PRO_INDUSTRY_BLUEPRINTS_V4.find((bp) => bp.id === id);
}

export function listIndustryBlueprintsByCategory(
  category?: IndustryBlueprintCategory
): MultiPageIndustryBlueprint[] {
  if (!category) return PRO_INDUSTRY_BLUEPRINTS_V4;
  return PRO_INDUSTRY_BLUEPRINTS_V4.filter((bp) => bp.category === category);
}
