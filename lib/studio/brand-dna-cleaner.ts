/**
 * Brand DNA & Keyword Hygiene Utilities
 * Prevents phone numbers, nav CTAs, or subpage paths from polluting a website's
 * detected niche, and strictly deduplicates keyword ideas against existing workspace
 * keywords and crawled XML sitemap URLs.
 */

const BOILERPLATE_NAV_OR_CTA_REGEX =
  /^(?:home|homepage|about|about\s+us|contact|contact\s+us|pricing|plans|login|log\s*in|sign\s*in|sign\s*up|register|blog|articles|news|resources|faq|faqs|support|help|terms|privacy|dashboard|studio|menu|navigation|search|cart|checkout|account|my\s+account|call\s+us|call\s+now|book\s+now|get\s+a\s+quote|free\s+quote|free\s+estimate|request\s+quote|schedule\s+now|learn\s+more|read\s+more|get\s+started|click\s+here|tel|phone|email)$/i;

const PHONE_OR_NUMERIC_REGEX =
  /^(?:\+?\d[\d\s().-]{6,}\d|\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\(\d{3}\)\s*\d{3}[-.\s]?\d{4}|[\d\s.,:%$€£+-]+)$/;

const EMAIL_OR_URL_REGEX =
  /(?:^mailto:|^tel:|@[\w.-]+\.[a-z]{2,}|^https?:\/\/|^www\.)/i;

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "for",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "with",
  "from",
  "your",
  "our",
  "my",
  "best",
  "top",
  "how",
  "what",
  "why",
  "guide",
  "complete",
  "tips",
  "free",
  "near",
  "me",
  "2024",
  "2025",
  "2026",
  "2027",
]);

/**
 * Returns true if a scraped heading, title segment, or nav label is junk
 * (phone number, email, pure digits, CTA button, or boilerplate nav item).
 */
export function isJunkTopicLabel(raw: string): boolean {
  const trimmed = (raw || "").replace(/\s+/g, " ").trim();
  if (trimmed.length < 3) return true;
  if (PHONE_OR_NUMERIC_REGEX.test(trimmed)) return true;
  if (EMAIL_OR_URL_REGEX.test(trimmed)) return true;
  if (BOILERPLATE_NAV_OR_CTA_REGEX.test(trimmed)) return true;

  // Reject strings where more than 40% of non-space characters are digits
  const compact = trimmed.replace(/\s+/g, "");
  const digitCount = (compact.match(/\d/g) || []).length;
  if (compact.length > 0 && digitCount / compact.length > 0.4) return true;

  // Must contain at least one 3+ letter alphabetic word
  if (!/[a-zA-Z]{3,}/.test(trimmed)) return true;

  return false;
}

/**
 * Strips phone numbers, emails, and leading/trailing punctuation from a candidate niche string.
 */
export function sanitizeTopicLabel(raw: string): string {
  const cleaned = (raw || "")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, " ")
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/[^\w\s&-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return isJunkTopicLabel(cleaned) ? "" : cleaned;
}

/**
 * Normalizes a pasted website URL (including subpages like /about-us or /contact)
 * into a clean root origin URL for site-wide Brand DNA & sitemap analysis.
 */
export function normalizeWebsiteOrigin(rawUrl: string): URL {
  let cleaned = (rawUrl || "").trim();
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  const parsed = new URL(cleaned);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http:// and https:// URLs are supported.");
  }
  return new URL(parsed.origin);
}

/**
 * Derives a human-readable fallback topic from a domain hostname
 * (e.g. "www.brooklynarearugcleaning.com" -> "brooklyn area rug cleaning" or "doitwithai.tools" -> "doitwithai").
 */
export function deriveHumanDomainTopic(hostname: string): string {
  const base = (hostname || "")
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/\.(?:com|net|org|io|ai|co|tools|app|dev|site|biz|us|uk|ca|au|info|agency|studio)$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!base || isJunkTopicLabel(base)) return "digital business";
  return base;
}

/**
 * Extracts normalized meaningful tokens for keyword/URL overlap checks.
 */
export function normalizeKeywordTokens(input: string): string[] {
  return (input || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

export function tokenOverlapRatio(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setB = new Set(b);
  let matches = 0;
  for (const token of a) {
    if (setB.has(token)) matches += 1;
  }
  return matches / Math.min(a.length, b.length);
}

/**
 * Filters candidate keyword items to remove:
 * 1. Junk/phone-number keywords
 * 2. Exact or near-duplicate keywords already saved in the workspace
 * 3. Duplicates within the incoming batch itself
 */
export function deduplicateKeywordBatch<
  T extends { keyword: string; suggestedSlug?: string },
>(
  candidates: T[],
  existingKeywords: string[] = [],
  sitemapUrls: Array<{ url: string; title: string }> = [],
): T[] {
  const existingExact = new Set(
    existingKeywords.map((k) => k.trim().toLowerCase()).filter(Boolean),
  );
  const existingTokenLists = existingKeywords
    .map((k) => normalizeKeywordTokens(k))
    .filter((t) => t.length >= 2);

  const sitemapSlugs = new Set<string>();
  for (const page of sitemapUrls) {
    try {
      const seg = new URL(page.url).pathname
        .split("/")
        .filter(Boolean)
        .pop()
        ?.toLowerCase();
      if (seg && seg.length >= 4) sitemapSlugs.add(seg);
    } catch {
      // ignore invalid URLs
    }
  }

  const accepted: T[] = [];
  const acceptedExact = new Set<string>();
  const acceptedTokens: string[][] = [];

  for (const item of candidates) {
    const cleanKw = item.keyword.replace(/\s+/g, " ").trim().toLowerCase();
    if (!cleanKw || isJunkTopicLabel(cleanKw)) continue;
    if (existingExact.has(cleanKw) || acceptedExact.has(cleanKw)) continue;

    const slug = (item.suggestedSlug || cleanKw)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    if (slug && sitemapSlugs.has(slug)) continue;

    const tokens = normalizeKeywordTokens(cleanKw);
    if (tokens.length >= 2) {
      const tooCloseToExisting = existingTokenLists.some(
        (existing) => tokenOverlapRatio(tokens, existing) >= 0.85,
      );
      if (tooCloseToExisting) continue;

      const tooCloseToAccepted = acceptedTokens.some(
        (prev) => tokenOverlapRatio(tokens, prev) >= 0.85,
      );
      if (tooCloseToAccepted) continue;
    }

    acceptedExact.add(cleanKw);
    acceptedTokens.push(tokens);
    accepted.push(item);
  }

  return accepted;
}
