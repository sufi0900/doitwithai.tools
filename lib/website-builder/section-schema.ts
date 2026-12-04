/**
 * Zero-Bloat Universal Modular Website Blueprint Schema (SiteBlueprintV2).
 * All templates (starting with Multi-Tool Directory) and block presets serialize to this
 * single JSON contract so adding 1,000+ templates/presets adds 0 bytes to the Worker bundle.
 */

export type BuilderSectionType =
  | "hero"
  | "tool-directory"
  | "projects"
  | "pricing"
  | "blog"
  | "about"
  | "faq"
  | "contact";

export type HeroVariant = "command-launcher" | "editorial-split" | "directory-spotlight";

export type ToolCatalogMode =
  | "built-in"
  | "custom-approved"
  | "external-directory"
  | "storefront-product";

export type ToolPricingBadge = "free" | "freemium" | "paid" | "open-source";

export type PaymentMethodKind =
  | "stripe-link"
  | "paddle-link"
  | "lemonsqueezy-link"
  | "paypal-link"
  | "whatsapp-order"
  | "local-bank-transfer"
  | "custom-url";

export interface NavbarDropdownChild {
  id: string;
  label: string;
  href: string;
  description?: string;
}

export interface NavbarLinkItem {
  id: string;
  label: string;
  href: string;
  openInNewTab?: boolean;
  children?: NavbarDropdownChild[];
}

export interface NavbarConfig {
  brandName: string;
  brandLogoUrl?: string;
  brandMonogram: string;
  links: NavbarLinkItem[];
  showSearchTrigger: boolean;
  showThemeToggle: boolean;
  ctaLabel: string;
  ctaHref: string;
}

export interface HeroSectionConfig {
  variant: HeroVariant;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  featuredImageUrl?: string;
  trustStats: Array<{ label: string; value: string }>;
}

export interface ToolItemV2 {
  id: string;
  slug: string;
  name: string;
  summary: string;
  category: string;
  mode: ToolCatalogMode;
  pricingBadge: ToolPricingBadge;
  priceLabel?: string;
  /** Built-in DoItWithAI tool slug (for mode === "built-in") */
  builtInToolSlug?: string;
  /** External/affiliate URL or checkout link */
  targetUrl?: string;
  logoUrl?: string;
  tags: string[];
  featured?: boolean;
}

export interface ProjectCardItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  metricBadge?: string;
  liveUrl?: string;
  coverImageUrl?: string;
}

export interface PricingTierItem {
  id: string;
  name: string;
  tagline: string;
  priceLabel: string;
  billingNote: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
  paymentMethod: PaymentMethodKind;
  checkoutUrl?: string;
  localPaymentInstructions?: string;
}

export interface AboutSectionConfig {
  heading: string;
  story: string;
  missionPoints: string[];
  brandImageUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ContactSectionConfig {
  heading: string;
  subheading: string;
  contactEmail: string;
  whatsappNumber?: string;
  showLeadForm: boolean;
  submitButtonLabel: string;
}

export interface FooterConfig {
  tagline: string;
  copyrightText: string;
  columns: Array<{
    title: string;
    links: Array<{ label: string; href: string }>;
  }>;
}

export interface SectionLayoutItem {
  id: string;
  type: BuilderSectionType;
  enabled: boolean;
  layoutVariant?: "grid-3" | "grid-2" | "list" | "bento";
}

export interface SiteThemeTokens {
  accentHex: string;
  surfaceMode: "dark" | "light" | "system";
  borderRadius: "sharp" | "rounded";
}

export interface SiteBlueprintV2 {
  schemaVersion: 2;
  templateId: string;
  theme: SiteThemeTokens;
  navbar: NavbarConfig;
  sectionOrder: SectionLayoutItem[];
  hero: HeroSectionConfig;
  enabledToolModes: ToolCatalogMode[];
  tools: ToolItemV2[];
  projects: ProjectCardItem[];
  pricing: PricingTierItem[];
  about: AboutSectionConfig;
  faqs: FaqItem[];
  contact: ContactSectionConfig;
  footer: FooterConfig;
}

export interface BuilderBlogPostRecord {
  id: string;
  siteId: string;
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  featuredImageUrl?: string | null;
  featuredBannerConfig?: Record<string, unknown> | null;
  markdownBody: string;
  infographicsJson?: unknown[];
  faqJson?: Array<{ question: string; answer: string }>;
  schemaJsonLd?: string | null;
  readingTimeMin: number;
  status: "draft" | "published";
  publishedAtIso?: string | null;
  updatedAtIso: string;
}
