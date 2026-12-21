import type { CheerioAPI } from "cheerio";
import { isJunkTopicLabel, normalizeKeywordTokens, sanitizeSiteNiche, sanitizeTopicLabel } from "./brand-dna-cleaner";

export const SITE_BUSINESS_MODELS = [
  "saas_tools", "local_service", "agency", "ecommerce", "editorial_blog", "other",
] as const;
export type SiteBusinessModel = (typeof SITE_BUSINESS_MODELS)[number];

type SitemapEntry = { url: string; title: string };
type PageKind = "tools" | "blog" | "services" | "products" | "categories" | "pages";
type ProfilePage = SitemapEntry & { path: string; topic: string; kind: PageKind };

export interface HomepageProfileSignals {
  headings: string[];
  bodyExcerpt: string;
  organizations: Array<{ type: string; name?: string; description?: string }>;
}

const NON_CONTENT_ELEMENTS = [
  "nav", "header", "footer", "aside", "form", "dialog", "button", "script", "style", "noscript", "svg",
  "template", "[hidden]", '[aria-hidden="true"]', '[role="dialog"]', '[role="alertdialog"]',
  '[role="banner"]', '[role="navigation"]', '[role="contentinfo"]', '[role="complementary"]',
];

const WIDGET_MARKER = /(?:^|[\s_:-])(?:cookies?|consent|newsletter|subscribe|modal|popup|pop-up|cta|interstitial|onetrust|cookiebot)(?:$|[\s_:-])/i;
const NON_ENGLISH_LOCALE_SEGMENTS = new Set([
  "de", "es", "fr", "pt", "br", "pt-br", "it", "nl", "ru", "ja", "jp", "zh", "zh-cn", "zh-tw",
  "ko", "kr", "pl", "tr", "sv", "da", "fi", "no", "cs", "hu", "ro", "el", "ar", "he", "hi",
  "ur", "id", "vi", "th", "uk", "mx", "latam", "de-de", "es-es", "es-mx", "fr-fr", "it-it",
]);
const ENGLISH_LOCALE_SEGMENTS = new Set(["en", "en-us", "en-gb", "en-au", "en-ca", "us", "uk", "au"]);
const FOREIGN_WORD_MARKERS_RE =
  /\b(?:werbung|zeitverschwendung|strategie|organisieren|ferramenta|gratuita|como|para|guia|guía|estrategia|gratuito|marketingstrategie|erstellen|kostenlos|comment|pourquoi|meilleur|migliore|guida|come)\b/i;

/**
 * Detects a URL's likely locale code from path prefix (e.g. /de/, /br/, /es/) or obvious foreign slug tokens.
 * Returns normalized 2-letter locale (e.g. "en", "de", "pt", "es", "fr").
 */
export function detectUrlLocale(rawUrl: string, fallbackLocale = "en"): string {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname.toLowerCase().split("/").filter(Boolean);
    const first = segments[0] || "";
    if (NON_ENGLISH_LOCALE_SEGMENTS.has(first)) {
      if (first === "br" || first === "pt-br") return "pt";
      if (first === "mx" || first === "latam") return "es";
      if (first === "jp") return "ja";
      if (first === "kr") return "ko";
      return first.split("-")[0]!;
    }
    if (ENGLISH_LOCALE_SEGMENTS.has(first)) {
      return "en";
    }
    const slugText = decodeURIComponent(parsed.pathname).replace(/[-_/]+/g, " ");
    if (fallbackLocale === "en" && FOREIGN_WORD_MARKERS_RE.test(slugText)) {
      return "other";
    }
    return fallbackLocale;
  } catch {
    return fallbackLocale;
  }
}

export function detectPrimarySiteLocale(html: string, siteUrl: string): string {
  const langMatch = (html || "").match(/<html[^>]+lang=["']([a-z]{2})(?:-[a-z0-9]+)?["']/i);
  if (langMatch?.[1]) {
    return langMatch[1].toLowerCase();
  }
  return detectUrlLocale(siteUrl, "en");
}

export function filterSitemapByLocale<T extends { url: string; title?: string }>(
  entries: T[],
  primaryLocale = "en",
): { matched: T[]; detectedLocales: string[] } {
  const locales = new Set<string>([primaryLocale]);
  const matched: T[] = [];
  for (const entry of entries) {
    const loc = detectUrlLocale(entry.url, primaryLocale);
    if (loc !== "other") locales.add(loc);
    const titleIsForeign =
      primaryLocale === "en" &&
      Boolean(entry.title) &&
      FOREIGN_WORD_MARKERS_RE.test(entry.title || "");
    if (loc === primaryLocale && !titleIsForeign) {
      matched.push(entry);
    }
  }
  return {
    matched: matched.length > 0 ? matched : entries,
    detectedLocales: Array.from(locales),
  };
}

const PROMOTIONAL_HEADING = /^(?:don['’]?t just|let['’]?s\s+grow|let\s+s\s+grow|grow\s+your\s+business|put\b.*\bto work|welcome to|unlock\b|supercharge\b|build better|work smarter|get started|discover how|why choose|frequently asked|what people say|ready to|start\s+your|everything\s+you\s+need)\b/i;
const cleanText = (text: string) => text.replace(/\s+/g, " ").trim();

export function extractHomepageProfileSignals($: CheerioAPI): HomepageProfileSignals & { schemaTypes: string[]; wordCount: number } {
  const schemaTypes = new Set<string>();
  const organizations: HomepageProfileSignals["organizations"] = [];

  function readEntity(node: unknown, depth = 0) {
    if (depth > 5 || !node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) readEntity(item, depth + 1);
      return;
    }
    const record = node as Record<string, unknown>;
    const types = (Array.isArray(record["@type"]) ? record["@type"] : [record["@type"]])
      .filter((value): value is string => typeof value === "string")
      .map((type) => type.split(/[/:]/).pop() || type);
    types.forEach((type) => schemaTypes.add(type));
    const orgType = types.find((type) => /^(?:Organization|WebSite|LocalBusiness|ProfessionalService|Store|Corporation|OnlineStore|SoftwareApplication)$/i.test(type));
    if (orgType && organizations.length < 8) {
      const name = typeof record.name === "string" ? cleanText(record.name).slice(0, 120) : "";
      const description = typeof record.description === "string" ? cleanText(record.description).slice(0, 300) : "";
      if (name || description) organizations.push({ type: orgType, name, description });
    }
    for (const key of ["@graph", "publisher", "mainEntity", "about"]) readEntity(record[key], depth + 1);
  }

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      readEntity(JSON.parse($(element).text()));
    } catch {
      // Some sites publish malformed JSON-LD; other signals still apply.
    }
  });

  $(NON_CONTENT_ELEMENTS.join(", ")).remove();
  $("[class], [id], [data-testid], [data-cta], [data-cookie-banner], [data-modal]").each((_, element) => {
    const node = $(element);
    const markers = [node.attr("class"), node.attr("id"), node.attr("data-testid")].filter(Boolean).join(" ").replace(/([a-z])([A-Z])/g, "$1 $2");
    if (
      WIDGET_MARKER.test(markers) ||
      node.is("[data-cta], [data-cookie-banner], [data-modal]")
    ) node.remove();
  });
  const main = $('main, [role="main"]').first();
  const content = main.length ? main : $("body");
  const headings = content.find("h1, h2")
    .map((_, element) => cleanText($(element).text()).slice(0, 140))
    .get()
    .filter((heading) => !isJunkTopicLabel(heading))
    .slice(0, 16);
  const passages = content.find("h1, h2, h3, p, li, dt, dd")
    .map((_, element) => $(element).text())
    .get();
  const excerpt = cleanText(passages.length ? passages.join(" ") : content.text());
  return {
    headings,
    bodyExcerpt: excerpt.slice(0, 1600),
    organizations,
    schemaTypes: [...schemaTypes],
    wordCount: excerpt ? excerpt.split(" ").length : 0,
  };
}

function pageKind(path: string): PageKind {
  if (/^\/(?:tools?|apps?|calculators?)\//i.test(path)) return "tools";
  if (/^\/(?:blog|ai-seo|guides?|articles?|insights?|resources?|news)\//i.test(path)) return "blog";
  if (/^\/(?:services?|solutions?|locations?)\//i.test(path)) return "services";
  if (/^\/(?:products?|shop|collections?|store)\//i.test(path)) return "products";
  if (/^\/(?:categories|topics|tags)\//i.test(path)) return "categories";
  return "pages";
}

export function sampleSitemapTopics(sitemapUrls: SitemapEntry[], limit = 30, primaryLocale = "en"): ProfilePage[] {
  const { matched } = filterSitemapByLocale(sitemapUrls, primaryLocale);
  const buckets = new Map<PageKind, ProfilePage[]>();
  const seen = new Set<string>();
  for (const entry of matched) {
    try {
      const path = decodeURIComponent(new URL(entry.url).pathname).replace(/\/$/, "");
      const leaf = path.split("/").pop() || "";
      if (seen.has(path.toLowerCase()) || /^(?:page|tag|author)\//i.test(path.slice(1)) || /\.(?:pdf|jpe?g|png|webp|xml|zip)$/i.test(leaf)) continue;
      const fromSlug = sanitizeTopicLabel(leaf.replace(/[_-]+/g, " "));
      const title = cleanText(entry.title).slice(0, 160);
      const topic = sanitizeTopicLabel(title) || fromSlug;
      if (!fromSlug || !topic || /^(?:tools|products|services|categories|locations|authors|feed|sitemap|prompts)$/i.test(topic)) continue;
      const kind = pageKind(path);
      const bucket = buckets.get(kind) || [];
      bucket.push({ ...entry, title, path, topic, kind });
      buckets.set(kind, bucket);
      seen.add(path.toLowerCase());
    } catch {
      // A malformed sitemap URL cannot contribute a topic.
    }
  }

  const groups = [...buckets.values()];
  const sample: ProfilePage[] = [];
  for (let index = 0; sample.length < limit; index++) {
    let found = false;
    for (const group of groups) {
      if (!group[index]) continue;
      sample.push(group[index]);
      found = true;
      if (sample.length === limit) break;
    }
    if (!found) break;
  }
  return sample;
}

export function deriveSiteProfile(input: {
  title: string;
  metaDescription: string;
  siteName: string;
  explicitNiche?: string;
  explicitAudience?: string;
  businessModel?: string;
  coreTopics?: string[];
  homepage: HomepageProfileSignals;
  pages: ProfilePage[];
}) {
  const { homepage, pages } = input;
  const descriptions = homepage.organizations.map(({ description }) => description || "");
  const phrases = [input.title, ...homepage.headings, ...descriptions, input.metaDescription];
  const evidence = [...phrases, ...pages.map(({ topic }) => topic), homepage.bodyExcerpt].join(" ");
  const model = SITE_BUSINESS_MODELS.find((value) => value === input.businessModel);
  const kinds = new Set(pages.map(({ kind }) => kind));
  const businessModel: SiteBusinessModel = model && model !== "other" ? model
    : kinds.has("tools") || /\b(?:software as a service|saas|online tools|ai tools)\b/i.test(evidence) ? "saas_tools"
    : kinds.has("products") || homepage.organizations.some(({ type }) => /^(?:Store|OnlineStore)$/.test(type)) ? "ecommerce"
    : /\b(?:agency|consultancy|consulting firm)\b/i.test(evidence) ? "agency"
    : kinds.has("services") || homepage.organizations.some(({ type }) => /^(?:LocalBusiness|ProfessionalService)$/.test(type)) || /\b(?:book a service|in-home service|cleaning services|area rug cleaning)\b/i.test(evidence) ? "local_service"
    : kinds.has("blog") ? "editorial_blog"
    : "other";

  const candidates = phrases.flatMap((text) => text.split(/\s+[|–—-]\s+|[|•:;\n]/))
    .map((phrase) => sanitizeSiteNiche(phrase))
    .filter((phrase) => phrase && phrase.toLowerCase() !== input.siteName.toLowerCase() && !PROMOTIONAL_HEADING.test(phrase));
  const siteTerms = new Set(pages.flatMap(({ topic }) => normalizeKeywordTokens(topic)));
  const support = (phrase: string) => normalizeKeywordTokens(phrase).filter((word) => siteTerms.has(word)).length;
  candidates.sort((a, b) => support(b) - support(a));
  const isAiTools = businessModel === "saas_tools" && /\bai\b/i.test(evidence);
  const hasSeo = /\b(?:seo|search engine optimization)\b/i.test(evidence);
  const hasContent = /\b(?:content|writing|writer|articles?|blog)\b/i.test(evidence);
  const category =
    isAiTools && hasSeo && hasContent ? "AI tools for SEO and content"
    : isAiTools && hasSeo ? "AI tools for SEO"
    : isAiTools && hasContent ? "AI content creation tools"
    : businessModel === "local_service" && /\barea rug cleaning\b/i.test(evidence) ? "area rug cleaning services"
    : "";

  const niche = sanitizeSiteNiche(input.explicitNiche || "") || category || candidates[0] ||
    pages.map(({ topic }) => sanitizeSiteNiche(topic)).find(Boolean) || "unclassified online business";

  return {
    niche,
    businessModel,
    contentPillars: [...new Set([
      ...(input.coreTopics || []),
      ...pages.map(({ topic }) => topic),
      ...candidates,
    ].map((topic) => sanitizeTopicLabel(topic).toLowerCase()).filter((topic) => topic.length >= 3 && topic.length <= 60))].slice(0, 6),
    audience: input.explicitAudience?.trim() || undefined,
    coreOfferSummary: descriptions.find(Boolean) || input.metaDescription || undefined,
  };
}
