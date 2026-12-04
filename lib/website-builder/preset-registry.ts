import type {
  BuilderSectionType,
  SectionLayoutItem,
  SiteBlueprintV2,
} from "./section-schema";

/**
 * Pure JSON Preset Factory & Section Reorder/Toggle Utilities.
 * Zero portfolio leakage ("Profile portrait" / "Get in Touch" removed).
 */

export function createDefaultMultiToolBlueprint(params?: {
  brandName?: string;
  niche?: string;
  accentHex?: string;
}): SiteBlueprintV2 {
  const brandName = params?.brandName?.trim() || "RankCraft Tools Hub";
  const niche = params?.niche?.trim() || "SEO & Creator Workflows";
  const accentHex = params?.accentHex?.trim() || "#4F6BFF";
  const monogram = brandName
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 2) || "RC";

  return {
    schemaVersion: 2,
    templateId: "doitwithai-flagship",
    theme: {
      accentHex,
      surfaceMode: "dark",
      borderRadius: "rounded",
    },
    navbar: {
      brandName,
      brandMonogram: monogram,
      links: [
        { id: "nav-home", label: "Home", href: "#top" },
        {
          id: "nav-tools",
          label: "Tools",
          href: "#tools",
          children: [
            {
              id: "nav-tools-all",
              label: "All Interactive Tools",
              href: "#tools",
              description: "Browse built-in and curated tools",
            },
            {
              id: "nav-tools-seo",
              label: "On-Page & Technical SEO",
              href: "#tools?cat=SEO",
              description: "Meta, heading, and schema utilities",
            },
            {
              id: "nav-tools-submit",
              label: "Submit a Tool",
              href: "#contact",
              description: "Suggest or upload a custom tool",
            },
          ],
        },
        { id: "nav-projects", label: "Projects", href: "#projects" },
        { id: "nav-pricing", label: "Pricing", href: "#pricing" },
        { id: "nav-blog", label: "Blog", href: "/blog" },
        { id: "nav-about", label: "About", href: "#about" },
      ],
      showSearchTrigger: true,
      showThemeToggle: true,
      ctaLabel: "Browse Tools",
      ctaHref: "#tools",
    },
    sectionOrder: [
      { id: "sec-hero", type: "hero", enabled: true },
      { id: "sec-tools", type: "tool-directory", enabled: true, layoutVariant: "grid-3" },
      { id: "sec-projects", type: "projects", enabled: true, layoutVariant: "grid-3" },
      { id: "sec-pricing", type: "pricing", enabled: true, layoutVariant: "grid-3" },
      { id: "sec-blog", type: "blog", enabled: true, layoutVariant: "grid-3" },
      { id: "sec-about", type: "about", enabled: true },
      { id: "sec-faq", type: "faq", enabled: true },
      { id: "sec-contact", type: "contact", enabled: true },
    ],
    hero: {
      variant: "command-launcher",
      headline: `${brandName} — Practical ${niche} Tools`,
      subheadline:
        "Run fast browser utilities, compare curated AI software, and read step-by-step guides built for practitioners.",
      primaryCtaLabel: "Explore Tools",
      primaryCtaHref: "#tools",
      secondaryCtaLabel: "Read Guides",
      secondaryCtaHref: "/blog",
      trustStats: [
        { label: "Interactive Tools", value: "12+" },
        { label: "Instant Browser Runs", value: "Zero Signup" },
        { label: "Editorial Guides", value: "Updated 2026" },
      ],
    },
    enabledToolModes: [
      "built-in",
      "external-directory",
      "storefront-product",
      "custom-approved",
    ],
    tools: [
      {
        id: "tool-meta-title",
        slug: "meta-title-generator",
        name: "Meta Title & SERP Pixel Checker",
        summary: "Preview Google desktop/mobile SERP truncation before publishing.",
        category: "SEO",
        mode: "built-in",
        pricingBadge: "free",
        builtInToolSlug: "meta-title-generator",
        tags: ["SERP", "CTR", "On-Page"],
        featured: true,
      },
      {
        id: "tool-schema-builder",
        slug: "schema-markup-generator",
        name: "@graph JSON-LD Schema Builder",
        summary: "Generate clean Organization, Article, and FAQPage structured data.",
        category: "Technical",
        mode: "built-in",
        pricingBadge: "free",
        builtInToolSlug: "schema-markup-generator",
        tags: ["JSON-LD", "AI Search"],
        featured: true,
      },
      {
        id: "tool-external-example",
        slug: "curated-ai-research-assistant",
        name: "Curated External AI Tool Listing",
        summary: "Showcase third-party SaaS tools with affiliate links and pricing badges.",
        category: "Directory",
        mode: "external-directory",
        pricingBadge: "freemium",
        targetUrl: "https://doitwithai.tools/tools",
        tags: ["Directory", "Affiliate"],
      },
      {
        id: "tool-storefront-example",
        slug: "pro-seo-automation-kit",
        name: "Pro SEO Templates & Audit Kit",
        summary: "Sell digital toolkits directly with Stripe, Paddle, or WhatsApp checkout.",
        category: "Storefront",
        mode: "storefront-product",
        pricingBadge: "paid",
        priceLabel: "$19 one-time",
        targetUrl: "#pricing",
        tags: ["Toolkit", "Download"],
      },
    ],
    projects: [
      {
        id: "proj-1",
        title: "Organic Traffic Recovery Playbook",
        summary: "Rebuilt technical schema and internal links across 180 service pages.",
        category: "Case Study",
        metricBadge: "+142% Organic Clicks",
      },
      {
        id: "proj-2",
        title: "Interactive Calculator Lead Magnet",
        summary: "Launched a browser-based ROI estimator that earned 28 editorial links.",
        category: "Micro-Tool",
        metricBadge: "28 Referring Domains",
      },
      {
        id: "proj-3",
        title: "AI Overview Citation Sprint",
        summary: "Added structured 50-word direct answers and entity graphs to core guides.",
        category: "GEO / AI Search",
        metricBadge: "3.1x AI Mentions",
      },
    ],
    pricing: [
      {
        id: "tier-free",
        name: "Community Access",
        tagline: "Use our free browser tools and editorial guides anytime.",
        priceLabel: "$0",
        billingNote: "Free forever",
        features: [
          "All free interactive browser tools",
          "Curated external tool directory",
          "Weekly practical guides & checklists",
        ],
        ctaLabel: "Use Free Tools",
        paymentMethod: "custom-url",
        checkoutUrl: "#tools",
      },
      {
        id: "tier-pro",
        name: "Pro Toolkit Pass",
        tagline: "Unlock downloadable templates, scripts, and priority tool requests.",
        priceLabel: "$19",
        billingNote: "One-time or monthly",
        highlighted: true,
        features: [
          "Full downloadable SEO & workflow kits",
          "Private member templates & SOPs",
          "Direct WhatsApp / email support",
        ],
        ctaLabel: "Get Pro Access",
        paymentMethod: "stripe-link",
        checkoutUrl: "#contact",
      },
    ],
    about: {
      heading: `Built for fast, practical ${niche}`,
      story: `${brandName} brings together zero-bloat interactive tools, vetted external software, and hands-on playbooks so founders and teams spend less time configuring and more time shipping.`,
      missionPoints: [
        "Fast browser-first tools with zero unnecessary popups",
        "Honest editorial guides published directly from Studio",
        "Flexible directory + storefront support for solo builders",
      ],
    },
    faqs: [
      {
        id: "faq-1",
        question: "Are the interactive browser tools free to use?",
        answer: "Yes — core browser tools run directly on this site with zero signup required.",
      },
      {
        id: "faq-2",
        question: "Can I request or submit a custom tool?",
        answer: "Yes. Use the contact section or submit a tool idea and we review additions weekly.",
      },
    ],
    contact: {
      heading: "Get in Touch or Submit a Tool",
      subheading: "Have a custom tool request, partnership inquiry, or order question?",
      contactEmail: "hello@example.com",
      showLeadForm: true,
      submitButtonLabel: "Send Message",
    },
    footer: {
      tagline: `Practical ${niche} tools and guides.`,
      copyrightText: `© ${new Date().getUTCFullYear()} ${brandName}. All rights reserved.`,
      columns: [
        {
          title: "Explore",
          links: [
            { label: "Tools Directory", href: "#tools" },
            { label: "Projects", href: "#projects" },
            { label: "Pricing", href: "#pricing" },
            { label: "Blog", href: "/blog" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "About", href: "#about" },
            { label: "FAQ", href: "#faq" },
            { label: "Contact", href: "#contact" },
          ],
        },
      ],
    },
  };
}

export function reorderSiteSections(
  sections: SectionLayoutItem[],
  sectionId: string,
  direction: "up" | "down",
): SectionLayoutItem[] {
  const idx = sections.findIndex((s) => s.id === sectionId);
  if (idx < 0) return sections;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sections.length) return sections;
  const next = [...sections];
  const [moved] = next.splice(idx, 1);
  if (moved) next.splice(targetIdx, 0, moved);
  return next;
}

export function toggleSiteSection(
  sections: SectionLayoutItem[],
  type: BuilderSectionType,
  enabled: boolean,
): SectionLayoutItem[] {
  return sections.map((s) => (s.type === type ? { ...s, enabled } : s));
}
