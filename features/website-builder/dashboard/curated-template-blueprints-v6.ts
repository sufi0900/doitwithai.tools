import { CURATED_TEMPLATES_V6 } from "./website-projects-store-v6";

export interface TemplateCardItemV6 {
  id: string;
  title: string;
  description: string;
  badge?: string;
  ctaLabel?: string;
  price?: string;
  imageUrl?: string;
  presetFallbackId?: string;
}

export interface TemplatePageV6 {
  id: string;
  slug: string;
  navLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  cardsHeading: string;
  cards: TemplateCardItemV6[];
}

export interface TemplateSiteDocumentV6 {
  templateSlug: string;
  siteName: string;
  tagline: string;
  footerNote: string;
  pages: TemplatePageV6[];
}

const BLUEPRINT_MAP: Record<string, TemplateSiteDocumentV6> = {
  "multi-tool-directory": {
    templateSlug: "multi-tool-directory",
    siteName: "SignalStack Tools & SEO Hub",
    tagline: "Free browser-native AI and SEO utilities built for fast daily workflows.",
    footerNote: "Built with DoItWithAI Website Studio",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Home",
        heroEyebrow: "MULTI-TOOL DIRECTORY",
        heroTitle: "Audit pages, inspect snippets, and ship faster with curated AI tools.",
        heroSubtitle:
          "Browse categorized utilities with zero signup friction, clean outputs, and companion playbooks.",
        primaryCtaLabel: "Explore All Tools",
        cardsHeading: "Featured Utilities",
        cards: [
          {
            id: "tool-1",
            title: "AI Meta Title & Description Generator",
            description: "Craft CTR-focused search snippets with real pixel-width preview.",
            badge: "On-Page SEO",
            ctaLabel: "Open Tool",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "tool-2",
            title: "JSON-LD Schema Graph Builder",
            description: "Generate valid FAQ, Article, and SoftwareApplication structured data.",
            badge: "Structured Data",
            ctaLabel: "Open Tool",
            presetFallbackId: "studio-workspace",
          },
          {
            id: "tool-3",
            title: "Keyword Clustering & Intent Mapper",
            description: "Group raw keyword exports into clean pillar and cluster blueprints.",
            badge: "Keyword Research",
            ctaLabel: "Open Tool",
            presetFallbackId: "saas-telemetry",
          },
        ],
      },
      {
        id: "guides",
        slug: "/guides",
        navLabel: "Guides",
        heroEyebrow: "PLAYBOOKS",
        heroTitle: "Practical SEO & AI workflow guides.",
        heroSubtitle: "Step-by-step checklists written for practitioners, not fluff.",
        primaryCtaLabel: "Read Latest",
        cardsHeading: "Latest Guides",
        cards: [
          {
            id: "guide-1",
            title: "Technical SEO Audit Checklist",
            description: "Verify crawlability, canonicals, and Core Web Vitals before launch.",
            badge: "Checklist",
            ctaLabel: "Read Guide",
            presetFallbackId: "studio-workspace",
          },
          {
            id: "guide-2",
            title: "AEO & AI Search Readiness",
            description: "Structure headings, definitions, and schema for LLM citations.",
            badge: "Playbook",
            ctaLabel: "Read Guide",
            presetFallbackId: "saas-telemetry",
          },
        ],
      },
      {
        id: "about",
        slug: "/about",
        navLabel: "About",
        heroEyebrow: "ABOUT THE HUB",
        heroTitle: "Independent tools built for speed and clarity.",
        heroSubtitle: "Every tool runs cleanly with transparent methodology and zero bloat.",
        primaryCtaLabel: "Contact Us",
        cardsHeading: "Core Principles",
        cards: [
          {
            id: "about-1",
            title: "Fast Edge Execution",
            description: "Sub-second loads with lightweight responsive layouts.",
            badge: "Performance",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "about-2",
            title: "Customizable Cards & Pages",
            description: "Add new tools, guides, or custom image cards anytime inside Studio.",
            badge: "Flexible",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
    ],
  },
  "ecommerce-storefront": {
    templateSlug: "ecommerce-storefront",
    siteName: "Atelier Everyday Goods",
    tagline: "Minimalist watches, daily carry, and small-batch essentials built to last.",
    footerNote: "Free worldwide shipping on orders over $150 · 30-day returns",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Home",
        heroEyebrow: "NEW SEASON DROP",
        heroTitle: "Minimalist essentials engineered for everyday durability.",
        heroSubtitle:
          "Transparent materials, direct-to-consumer pricing, and a 5-year repair guarantee on every release.",
        primaryCtaLabel: "Shop Collection",
        cardsHeading: "Best Sellers",
        cards: [
          {
            id: "prod-1",
            title: "Chrono Titanium 40mm",
            description: "Grade 5 brushed titanium case with anti-reflective sapphire crystal.",
            badge: "Best Seller",
            price: "$289",
            ctaLabel: "View Product",
            presetFallbackId: "minimal-watch",
          },
          {
            id: "prod-2",
            title: "Field Everyday Pack 24L",
            description: "Weatherproof recycled ripstop nylon with suspended laptop sleeve.",
            badge: "New Drop",
            price: "$168",
            ctaLabel: "View Product",
            presetFallbackId: "everyday-carry",
          },
          {
            id: "prod-3",
            title: "Botanical Barrier Serum",
            description: "Cold-pressed botanical formulation in refillable amber glass.",
            badge: "Refillable",
            price: "$64",
            ctaLabel: "View Product",
            presetFallbackId: "botanical-serum",
          },
        ],
      },
      {
        id: "shop",
        slug: "/shop",
        navLabel: "Shop",
        heroEyebrow: "COMPLETE CATALOG",
        heroTitle: "Explore every edition in stock.",
        heroSubtitle: "Swap product images directly from your computer or curated presets.",
        primaryCtaLabel: "Filter Catalog",
        cardsHeading: "All Products",
        cards: [
          {
            id: "shop-1",
            title: "Merino Studio Desk Mat",
            description: "Dense wool felt with natural cork backing for calm desk setups.",
            badge: "Workspace",
            price: "$78",
            ctaLabel: "Add to Cart",
            presetFallbackId: "studio-workspace",
          },
          {
            id: "shop-2",
            title: "Chrono Titanium 40mm — Noir",
            description: "DLC matte black edition with quick-release fluororubber strap.",
            badge: "Limited",
            price: "$309",
            ctaLabel: "Add to Cart",
            presetFallbackId: "minimal-watch",
          },
        ],
      },
      {
        id: "about",
        slug: "/about",
        navLabel: "Our Craft",
        heroEyebrow: "MATERIALS & ETHOS",
        heroTitle: "Fewer objects, machined to higher tolerances.",
        heroSubtitle: "Every shipment is inspected by hand before leaving our studio.",
        primaryCtaLabel: "Visit Shop",
        cardsHeading: "Our Commitments",
        cards: [
          {
            id: "craft-1",
            title: "5-Year Repair Guarantee",
            description: "Modular components designed to be serviced, never discarded.",
            badge: "Longevity",
            presetFallbackId: "minimal-watch",
          },
          {
            id: "craft-2",
            title: "Zero Plastic Packaging",
            description: "Molded pulp inserts and recyclable kraft mailers.",
            badge: "Sustainable",
            presetFallbackId: "botanical-serum",
          },
        ],
      },
    ],
  },
  "single-tool-website": {
    templateSlug: "single-tool-website",
    siteName: "PixelCheck Instant Auditor",
    tagline: "Run a complete page-speed and metadata check in one click.",
    footerNote: "Zero login required · Instant browser results",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Tool",
        heroEyebrow: "FLAGSHIP UTILITY",
        heroTitle: "Inspect any landing page in 3 seconds.",
        heroSubtitle: "Check headings, contrast, meta tags, and social cards from one clean workspace.",
        primaryCtaLabel: "Run Free Audit",
        cardsHeading: "What It Checks",
        cards: [
          {
            id: "st-1",
            title: "SERP & OpenGraph Preview",
            description: "Verify title truncation and social preview cards before publishing.",
            badge: "Metadata",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "st-2",
            title: "WCAG AA Contrast Audit",
            description: "Catch unreadable text combinations across light and dark modes.",
            badge: "Accessibility",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
      {
        id: "faq",
        slug: "/faq",
        navLabel: "FAQ",
        heroEyebrow: "QUESTIONS",
        heroTitle: "Frequently asked questions.",
        heroSubtitle: "Everything you need to know about limits, privacy, and exports.",
        primaryCtaLabel: "Try Tool",
        cardsHeading: "Common Answers",
        cards: [
          {
            id: "st-faq-1",
            title: "Is my URL stored?",
            description: "No — checks run statelessly without saving private drafts.",
            badge: "Privacy",
            presetFallbackId: "saas-telemetry",
          },
        ],
      },
    ],
  },
  "portfolio-personal-brand": {
    templateSlug: "portfolio-personal-brand",
    siteName: "Kestrel Design & Advisory",
    tagline: "Product design, design systems, and frontend architecture for high-growth teams.",
    footerNote: "Available for Q1 advisory engagements",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Work",
        heroEyebrow: "INDEPENDENT STUDIO",
        heroTitle: "Designing calm, high-converting software products.",
        heroSubtitle: "Partnering directly with founders to turn complex workflows into clear interfaces.",
        primaryCtaLabel: "Book Intro Call",
        cardsHeading: "Selected Case Studies",
        cards: [
          {
            id: "pf-1",
            title: "FinLedger Design System",
            description: "Unified 48 accessible React components across web and mobile banking.",
            badge: "Design System",
            ctaLabel: "Read Case Study",
            presetFallbackId: "studio-workspace",
          },
          {
            id: "pf-2",
            title: "VektorFlow Onboarding Redesign",
            description: "Reduced setup time from 14 minutes to under 90 seconds.",
            badge: "Product UX",
            ctaLabel: "Read Case Study",
            presetFallbackId: "saas-telemetry",
          },
        ],
      },
      {
        id: "about",
        slug: "/about",
        navLabel: "About",
        heroEyebrow: "BACKGROUND",
        heroTitle: "10+ years shipping developer tools and SaaS.",
        heroSubtitle: "Hands-on from Figma prototypes to production Next.js & Tailwind code.",
        primaryCtaLabel: "Get in Touch",
        cardsHeading: "Capabilities",
        cards: [
          {
            id: "pf-cap-1",
            title: "Zero-to-One Product Design",
            description: "Rapid prototyping, visual identity, and component architecture.",
            badge: "0→1",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
    ],
  },
  "authority-blog-newsletter": {
    templateSlug: "authority-blog-newsletter",
    siteName: "The Systems Dispatch",
    tagline: "Weekly deep dives on AI engineering, product craft, and search distribution.",
    footerNote: "Published every Tuesday · Zero spam",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Issues",
        heroEyebrow: "WEEKLY PUBLICATION",
        heroTitle: "Field notes on building resilient digital products.",
        heroSubtitle: "Long-form breakdowns, architecture diagrams, and real benchmarks.",
        primaryCtaLabel: "Subscribe Free",
        cardsHeading: "Recent Editions",
        cards: [
          {
            id: "bl-1",
            title: "Why Container Queries Beat Media Queries in Site Builders",
            description: "How @container/site eliminates broken mobile previews inside studio frames.",
            badge: "Frontend",
            ctaLabel: "Read Issue",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "bl-2",
            title: "Designing Calm Dark-Mode Workspaces",
            description: "Replacing toolbar sprawl with focused progressive disclosure.",
            badge: "Product Craft",
            ctaLabel: "Read Issue",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
    ],
  },
  "startup-saas-product": {
    templateSlug: "startup-saas-product",
    siteName: "VektorCloud",
    tagline: "Deterministic workflow orchestration and edge telemetry for engineering teams.",
    footerNote: "SOC 2 Type II ready · Global Cloudflare Edge",
    pages: [
      {
        id: "home",
        slug: "/",
        navLabel: "Overview",
        heroEyebrow: "WORKFLOW INFRASTRUCTURE",
        heroTitle: "Ship reliable AI pipelines with verifiable guardrails.",
        heroSubtitle: "Monitor latency, enforce Zod schemas at every step, and roll back instantaneously.",
        primaryCtaLabel: "Start Free Workspace",
        cardsHeading: "Platform Capabilities",
        cards: [
          {
            id: "sa-1",
            title: "Edge-First Execution",
            description: "Deploy across 300+ global regions with zero cold-start bottlenecks.",
            badge: "Runtime",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "sa-2",
            title: "Schema Guardrails",
            description: "Strict runtime validation with automatic retry and fallback routing.",
            badge: "Reliability",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
      {
        id: "pricing",
        slug: "/pricing",
        navLabel: "Pricing",
        heroEyebrow: "TRANSPARENT PLANS",
        heroTitle: "Predictable pricing that scales with your team.",
        heroSubtitle: "Start free and upgrade only when you need team workspaces or custom domains.",
        primaryCtaLabel: "Create Account",
        cardsHeading: "Plans",
        cards: [
          {
            id: "sa-p1",
            title: "Starter — $0/mo",
            description: "Includes 3 projects, community templates, and instant preview links.",
            badge: "Free",
            price: "$0",
            presetFallbackId: "saas-telemetry",
          },
          {
            id: "sa-p2",
            title: "Pro Studio — $29/mo",
            description: "Unlimited custom pages, custom domains, and priority AI generation.",
            badge: "Popular",
            price: "$29",
            presetFallbackId: "studio-workspace",
          },
        ],
      },
    ],
  },
};

export function getCuratedTemplateBlueprintV6(
  templateSlug: string,
): TemplateSiteDocumentV6 {
  const found = BLUEPRINT_MAP[templateSlug];
  if (found) {
    return JSON.parse(JSON.stringify(found)) as TemplateSiteDocumentV6;
  }
  const fallbackSlug = CURATED_TEMPLATES_V6[0].slug;
  return JSON.parse(JSON.stringify(BLUEPRINT_MAP[fallbackSlug])) as TemplateSiteDocumentV6;
}
