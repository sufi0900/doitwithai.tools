/**
 * Phase W4 — Schema-Aware Prompt-to-Website Hydration Contract & Safe Fallback
 *
 * Ensures AI generation is strictly bound to template slots (never raw HTML/CSS):
 * - Relevant user details map cleanly into `mappedSlots` with safe length bounds.
 * - Relevant details lacking a slot in the chosen template go to `heldItems`.
 * - Off-topic chatter is cleanly skipped via `ignoredSummary`.
 */

export type WebsiteTypeCategory =
  | "multi-tool"
  | "single-tool"
  | "portfolio"
  | "blog-newsletter"
  | "saas-startup";

export interface WebsiteTypeOption {
  id: WebsiteTypeCategory;
  label: string;
  description: string;
  /** When set, this category has a single flagship template (auto-selected) */
  autoSelectTemplateId?: string;
  /** Candidate templates when multiple choices exist */
  templates: Array<{ id: string; label: string; tagline: string }>;
  samplePrompts: string[];
}

export const WEBSITE_TYPE_CATALOG: WebsiteTypeOption[] = [
  {
    id: "multi-tool",
    label: "Multi-Tool Directory",
    description: "SEO-ready hub with searchable interactive tools and companion guides.",
    autoSelectTemplateId: "doitwithai-flagship",
    templates: [
      {
        id: "doitwithai-flagship",
        label: "DoItWithAI Multi-Tool Hub",
        tagline: "Matte charcoal hub + 4-element tool cards + V2 tool pages",
      },
    ],
    samplePrompts: [
      "Build a free AI SEO & content tools hub called RankKit for solo bloggers, featuring meta title, readability, and schema tools.",
      "Create a developer utilities directory named DevBox with JSON, regex, and slug tools plus short technical guides.",
    ],
  },
  {
    id: "single-tool",
    label: "Single-Tool Website",
    description: "Zero-click micro-SaaS landing page with an overlapping interactive widget.",
    autoSelectTemplateId: "micro-saas-launchpad",
    templates: [
      {
        id: "micro-saas-launchpad",
        label: "Single-Tool Micro-SaaS Launchpad",
        tagline: "Ahrefs/Squoosh overlapping widget + sample presets + FAQs",
      },
    ],
    samplePrompts: [
      "Build a focused single-tool website for MetaCraft, a free SERP pixel-width meta title and description checker for SEO writers.",
      "Launch a standalone SaaS ROI calculator website called MarginPulse for B2B founders with instant sample presets.",
    ],
  },
  {
    id: "portfolio",
    label: "Portfolio & Personal Brand",
    description: "Editorial portfolio for developers, founders, consultants, and creatives.",
    templates: [
      {
        id: "founder-authority",
        label: "Founder Authority & Advisory",
        tagline: "Monochrome editorial timeline & advisory hub",
      },
      {
        id: "consultant-agency",
        label: "Consultant & Agency Lead Engine",
        tagline: "Crisp light editorial with case studies & booking CTA",
      },
      {
        id: "rose-creative",
        label: "Rose Creative Studio",
        tagline: "Warm paper editorial serif & project gallery",
      },
      {
        id: "executive-editorial",
        label: "Executive Editorial 2D",
        tagline: "Minimal print-style serif with monogram hero",
      },
    ],
    samplePrompts: [
      "I'm Bilal, a technical SEO consultant in Islamabad with 6 years of SaaS audit experience. Add my email bilal@example.com, LinkedIn, GitHub, and Reddit profile.",
      "Create a minimalist portfolio for Sara, a product designer specializing in B2B design systems and Figma-to-React workflows.",
    ],
  },
  {
    id: "blog-newsletter",
    label: "Authority Blog & Newsletter",
    description: "Editorial publication, review hub, or creator newsletter archive.",
    templates: [
      {
        id: "authority-niche-blog",
        label: "Authority Niche Blog & Review Hub",
        tagline: "Clean light editorial with benchmark & review structure",
      },
      {
        id: "olive-editorial",
        label: "Olive Editorial Journal",
        tagline: "Warm-paper print magazine for long-form essays",
      },
      {
        id: "creator-newsletter",
        label: "Creator Newsletter & Knowledge Hub",
        tagline: "Split editorial dispatch & issue archive",
      },
    ],
    samplePrompts: [
      "Start a weekly newsletter and blog called Signal Craft covering AI search, practical SEO experiments, and teardown playbooks.",
      "Build a software review publication called StackBench comparing indie SaaS tools with transparent scoring criteria.",
    ],
  },
  {
    id: "saas-startup",
    label: "Startup, SaaS & 3D",
    description: "Product launch hub, local service startup, or interactive 3D showcase.",
    templates: [
      {
        id: "midnight-bento",
        label: "Midnight Bento Product Hub",
        tagline: "Dark structured bento product showcase",
      },
      {
        id: "small-business-startup",
        label: "Small Business & Service Startup",
        tagline: "High-trust service overview, process, and lead capture",
      },
      ...([
        ["cinematic-orbit", "Cinematic Orbit", "Orbital motion and a spatial project showcase"],
        ["architectural-grid", "Architectural Grid", "A precision grid with spatial project views"],
        ["editorial-depth", "Editorial Depth", "Layered editorial content with depth effects"],
        ["kinetic-gallery", "Kinetic Gallery", "An interactive gallery for creative work"],
        ["velocity-atelier", "Velocity Atelier", "A motorsport portfolio with a roadster scene"],
      ] as const).map(([id, name, tagline]) => ({ id, label: `${name} (3D)`, tagline })),
    ],
    samplePrompts: [
      "Build a clean SaaS product website for SyncDesk, a lightweight client portal for freelance agencies with clear workflows and FAQs.",
      "Create a local studio website for Apex Architecture in Austin offering residential design, 3D modeling, and consultations.",
    ],
  },
];

export interface HeldPromptItem {
  label: string;
  value: string;
  reason: string;
}

export interface PromptHydrationResult {
  selectedTemplateId: string;
  websiteType: WebsiteTypeCategory;
  themeTokens: {
    mode: "dark" | "light";
    accent: string;
    fontPair: "editorial-sans" | "neo-serif" | "mono-tech";
  };
  mappedSlots: {
    hero: {
      title: string;
      subtitle: string;
      primaryCtaLabel: string;
    };
    about?: {
      heading: string;
      bio: string;
      location?: string;
    };
    toolsOrProjects?: Array<{
      title: string;
      summary: string;
      slug?: string;
    }>;
    contact?: {
      email?: string;
      location?: string;
      socialLinks: Array<{ platform: string; url: string }>;
    };
    faqs?: Array<{ question: string; answer: string }>;
  };
  heldItems: HeldPromptItem[];
  ignoredSummary?: string;
}

function clampText(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.length > maxLen
    ? `${cleaned.slice(0, maxLen - 1).trimEnd()}…`
    : cleaned;
}

/**
 * Validates and clamps any untrusted LLM JSON payload into a layout-safe
 * `PromptHydrationResult` so long headlines or missing fields never break UI.
 */
export function validatePromptHydrationResult(
  raw: unknown,
  fallback: PromptHydrationResult
): PromptHydrationResult {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;
  const mapped = (obj.mappedSlots as Record<string, unknown>) ?? {};
  const hero = (mapped.hero as Record<string, unknown>) ?? {};
  const about = (mapped.about as Record<string, unknown>) ?? undefined;
  const contact = (mapped.contact as Record<string, unknown>) ?? undefined;
  const theme = (obj.themeTokens as Record<string, unknown>) ?? {};

  const socialLinksRaw = Array.isArray(contact?.socialLinks)
    ? contact.socialLinks
    : fallback.mappedSlots.contact?.socialLinks ?? [];

  const socialLinks = socialLinksRaw
    .filter(
      (item): item is { platform: string; url: string } =>
        Boolean(item) &&
        typeof (item as Record<string, unknown>).platform === "string" &&
        typeof (item as Record<string, unknown>).url === "string"
    )
    .slice(0, 8);

  const heldRaw = Array.isArray(obj.heldItems)
    ? obj.heldItems
    : fallback.heldItems;
  const heldItems: HeldPromptItem[] = heldRaw
    .filter(
      (item): item is HeldPromptItem =>
        Boolean(item) &&
        typeof (item as Record<string, unknown>).label === "string" &&
        typeof (item as Record<string, unknown>).value === "string" &&
        typeof (item as Record<string, unknown>).reason === "string"
    )
    .slice(0, 6);

  return {
    selectedTemplateId:
      typeof obj.selectedTemplateId === "string" &&
      obj.selectedTemplateId.trim()
        ? obj.selectedTemplateId.trim()
        : fallback.selectedTemplateId,
    websiteType: fallback.websiteType,
    themeTokens: {
      mode:
        theme.mode === "light" || theme.mode === "dark"
          ? theme.mode
          : fallback.themeTokens.mode,
      accent:
        typeof theme.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(theme.accent)
          ? theme.accent
          : fallback.themeTokens.accent,
      fontPair:
        theme.fontPair === "editorial-sans" ||
        theme.fontPair === "neo-serif" ||
        theme.fontPair === "mono-tech"
          ? theme.fontPair
          : fallback.themeTokens.fontPair,
    },
    mappedSlots: {
      hero: {
        title: clampText(hero.title, 78, fallback.mappedSlots.hero.title),
        subtitle: clampText(
          hero.subtitle,
          190,
          fallback.mappedSlots.hero.subtitle
        ),
        primaryCtaLabel: clampText(
          hero.primaryCtaLabel,
          32,
          fallback.mappedSlots.hero.primaryCtaLabel
        ),
      },
      about: about
        ? {
            heading: clampText(
              about.heading,
              68,
              fallback.mappedSlots.about?.heading ?? "About"
            ),
            bio: clampText(
              about.bio,
              420,
              fallback.mappedSlots.about?.bio ?? ""
            ),
            location:
              typeof about.location === "string"
                ? clampText(about.location, 60, "")
                : fallback.mappedSlots.about?.location,
          }
        : fallback.mappedSlots.about,
      toolsOrProjects: Array.isArray(mapped.toolsOrProjects)
        ? mapped.toolsOrProjects
            .filter(
              (p): p is { title: string; summary: string; slug?: string } =>
                Boolean(p) &&
                typeof (p as Record<string, unknown>).title === "string"
            )
            .slice(0, 6)
            .map((p) => ({
              title: clampText(p.title, 60, "Featured Item"),
              summary: clampText(p.summary, 150, ""),
              slug: typeof p.slug === "string" ? p.slug : undefined,
            }))
        : fallback.mappedSlots.toolsOrProjects,
      contact: {
        email:
          typeof contact?.email === "string" && contact.email.includes("@")
            ? contact.email.trim()
            : fallback.mappedSlots.contact?.email,
        location:
          typeof contact?.location === "string"
            ? clampText(contact.location, 60, "")
            : fallback.mappedSlots.contact?.location,
        socialLinks,
      },
      faqs: Array.isArray(mapped.faqs)
        ? mapped.faqs
            .filter(
              (f): f is { question: string; answer: string } =>
                Boolean(f) &&
                typeof (f as Record<string, unknown>).question === "string" &&
                typeof (f as Record<string, unknown>).answer === "string"
            )
            .slice(0, 6)
        : fallback.mappedSlots.faqs,
    },
    heldItems,
    ignoredSummary:
      typeof obj.ignoredSummary === "string"
        ? clampText(obj.ignoredSummary, 160, "")
        : fallback.ignoredSummary,
  };
}

/**
 * Deterministic zero-dependency extractor used both as a fast pre-pass and as a
 * guaranteed fallback if no external LLM key is configured.
 */
export function buildDeterministicPromptHydrationFallback(input: {
  prompt: string;
  websiteType: WebsiteTypeCategory;
  preferredTemplateId?: string;
  websiteName?: string;
  preferredMode?: "dark" | "light";
}): PromptHydrationResult {
  const prompt = input.prompt.trim();
  const typeMeta =
    WEBSITE_TYPE_CATALOG.find((t) => t.id === input.websiteType) ??
    WEBSITE_TYPE_CATALOG[0];
  const selectedTemplateId =
    input.preferredTemplateId && input.preferredTemplateId !== "auto"
      ? input.preferredTemplateId
      : typeMeta.autoSelectTemplateId ?? typeMeta.templates[0].id;

  // Extract email
  const emailMatch = prompt.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );

  // Extract URLs & classify social platforms (including Reddit & Quora!)
  const urlMatches = prompt.match(/https?:\/\/[^\s,)]+/gi) ?? [];
  const socialLinks: Array<{ platform: string; url: string }> = [];
  for (const rawUrl of urlMatches) {
    const cleanUrl = rawUrl.replace(/[.;!?]+$/, "");
    const lower = cleanUrl.toLowerCase();
    let platform = "website";
    if (lower.includes("github.com")) platform = "github";
    else if (lower.includes("linkedin.com")) platform = "linkedin";
    else if (lower.includes("x.com") || lower.includes("twitter.com"))
      platform = "x";
    else if (lower.includes("youtube.com") || lower.includes("youtu.be"))
      platform = "youtube";
    else if (lower.includes("reddit.com")) platform = "reddit";
    else if (lower.includes("quora.com")) platform = "quora";
    socialLinks.push({ platform, url: cleanUrl });
  }

  // Detect unsupported custom-widget requests -> place in heldItems cleanly
  const heldItems: HeldPromptItem[] = [];
  const unsupportedPatterns: Array<{
    regex: RegExp;
    label: string;
    reason: string;
  }> = [
    {
      regex: /\b(booking calendar|calendly|appointment scheduler)\b/i,
      label: "Booking Calendar",
      reason: "This template has no embedded booking widget; add a link in Contact CTA.",
    },
    {
      regex: /\b(e-?commerce|shopping cart|stripe checkout|online store)\b/i,
      label: "E-Commerce Checkout",
      reason: "Checkout carts are outside this template's schema.",
    },
    {
      regex: /\b(crypto ticker|live stock chart|weather widget)\b/i,
      label: "Live External Ticker",
      reason: "Not supported in this template's structured sections.",
    },
  ];
  for (const pattern of unsupportedPatterns) {
    const m = prompt.match(pattern.regex);
    if (m) {
      heldItems.push({
        label: pattern.label,
        value: m[0],
        reason: pattern.reason,
      });
    }
  }

  const defaultTitle =
    input.websiteName?.trim() ||
    (input.websiteType === "multi-tool"
      ? "Free AI & Web Utilities Hub"
      : input.websiteType === "single-tool"
        ? "Interactive Online Tool Studio"
        : input.websiteType === "portfolio"
          ? "Independent Specialist & Builder"
          : input.websiteType === "blog-newsletter"
            ? "Editorial Publication & Dispatch"
            : "Modern Product & Service Studio");

  return {
    selectedTemplateId,
    websiteType: input.websiteType,
    themeTokens: {
      mode:
        input.preferredMode ??
        (selectedTemplateId === "consultant-agency" ||
        selectedTemplateId === "authority-niche-blog" ||
        selectedTemplateId === "olive-editorial" ||
        selectedTemplateId === "rose-creative"
          ? "light"
          : "dark"),
      accent: "#4F6BFF",
      fontPair:
        input.websiteType === "blog-newsletter" ||
        selectedTemplateId === "rose-creative" ||
        selectedTemplateId === "executive-editorial"
          ? "neo-serif"
          : "editorial-sans",
    },
    mappedSlots: {
      hero: {
        title: clampText(defaultTitle, 78, defaultTitle),
        subtitle: clampText(
          prompt,
          185,
          "Built from your brief with clean editorial hierarchy and zero clutter."
        ),
        primaryCtaLabel:
          input.websiteType === "multi-tool"
            ? "Explore Tools"
            : input.websiteType === "single-tool"
              ? "Run Tool Free"
              : input.websiteType === "blog-newsletter"
                ? "Read Latest Issue"
                : "Get in Touch",
      },
      about: {
        heading: `About ${input.websiteName?.trim() || "This Project"}`,
        bio: clampText(
          prompt,
          400,
          "Tailored overview generated from your onboarding brief."
        ),
      },
      contact: {
        email: emailMatch?.[0],
        socialLinks,
      },
    },
    heldItems,
  };
}
