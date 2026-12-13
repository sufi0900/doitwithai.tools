/**
 * Brand DNA & Keyword Hygiene Utilities
 * Prevents phone numbers, nav CTAs, or subpage paths from polluting a website's
 * detected niche, and strictly deduplicates keyword ideas against existing workspace
 * keywords and crawled XML sitemap URLs.
 */

const BOILERPLATE_NAV_OR_CTA_REGEX =
  /^(?:home|homepage|about|about\s+us|contact|contact\s+us|pricing|plans|login|log\s*in|sign\s*in|sign\s*up|register|blog|articles|news|resources|faq|faqs|support|help|terms|privacy|dashboard|studio|menu|navigation|search|cart|checkout|account|my\s+account|call\s+us|call\s+now|book\s+now|get\s+a\s+quote|free\s+quote|free\s+estimate|request\s+quote|schedule\s+now|learn\s+more|read\s+more|get\s+started|click\s+here|tel|phone|email)$/i;

const BOILERPLATE_CTA_REGEX =
  /\b(?:join (?:our|the) newsletter|subscribe(?: now| today| to (?:our|the) newsletter)?|sign[\s-]*up|log[\s-]*in|contact us|accept (?:all )?cookies|cookie (?:banner|notice|policy|settings)|(?:open|close|main) menu)\b/i;
const NICHE_UI_REGEX =
  /\b(?:newsletter|subscribe|sign[\s-]*up|cookie[s]?|log[\s-]*in|contact us|menu)\b/i;
const RAW_DOMAIN_REGEX = /(?:https?:\/\/|\bwww\.|\b[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.[a-z]{2,}(?=$|[\s/:?#.,;!)]))/iu;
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
  if (BOILERPLATE_NAV_OR_CTA_REGEX.test(trimmed) || BOILERPLATE_CTA_REGEX.test(trimmed)) return true;

  // Reject strings where more than 40% of non-space characters are digits
  const compact = trimmed.replace(/\s+/g, "");
  const digitCount = (compact.match(/\d/g) || []).length;
  if (compact.length > 0 && digitCount / compact.length > 0.4) return true;

  // Must contain at least one 3+ letter alphabetic word
  if (!/\p{L}{3,}/u.test(trimmed)) return true;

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
    .replace(/[^\p{L}\p{M}\p{N}\s&-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  return isJunkTopicLabel(cleaned) ? "" : cleaned;
}

/** Reject UI copy and contact details before stripping punctuation can hide them. */
export function sanitizeSiteNiche(raw: string, requireCategory = true): string {
  if (
    !raw ||
    /(?:\d[\s\-()+.]*){7,}/.test(raw) ||
    PHONE_OR_NUMERIC_REGEX.test(raw.trim()) ||
    EMAIL_OR_URL_REGEX.test(raw) ||
    RAW_DOMAIN_REGEX.test(raw) ||
    NICHE_UI_REGEX.test(raw.replace(/[-_]+/g, " "))
  ) return "";
  const label = sanitizeTopicLabel(raw);
  const wordCount = label.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length;
  return !requireCategory || (wordCount >= 3 && wordCount <= 8 && label.length <= 80) ? label : "";
}

/** Identify unused starter rows left by the old onboarding generator. */
export function isObsoleteOnboardingKeyword(item: {
  keyword: string;
  clusterName: string;
  status: string;
  articleProjectId?: string;
}): boolean {
  if (item.status !== "backlog" || item.articleProjectId) return false;
  const template =
    item.clusterName === "Care & Maintenance" && / maintenance tips$/i.test(item.keyword) ||
    item.clusterName === "Pricing & Budgets" && / cost guide$/i.test(item.keyword) ||
    item.clusterName === "Tactical Checklists" && / checklist$/i.test(item.keyword) ||
    item.clusterName === "Troubleshooting & Fixes" && /^common .* mistakes$/i.test(item.keyword) ||
    item.clusterName === "Comparisons & ROI" && /^diy vs professional /i.test(item.keyword) ||
    item.clusterName === "Buyer Guides" && /^how to choose /i.test(item.keyword);
  return Boolean(template);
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

const TOPIC_MODIFIER_NOISE = new Set([
  "ai",
  "tool",
  "tools",
  "generator",
  "generators",
  "checker",
  "checkers",
  "analyzer",
  "analyzers",
  "auditor",
  "auditors",
  "calculator",
  "calculators",
  "optimizer",
  "optimizers",
  "finder",
  "builder",
  "maker",
  "validator",
  "online",
  "software",
  "app",
  "apps",
  "platform",
  "powered",
  "driven",
  "automated",
  "automatic",
  "writing",
  "write",
  "creating",
  "create",
  "generating",
  "generate",
  "checking",
  "check",
  "finding",
  "find",
  "auditing",
  "audit",
  "optimizing",
  "optimize",
  "using",
  "use",
  "score",
  "scores",
  "file",
  "files",
  "tag",
  "tags",
  "page",
  "pages",
]);

/** Lightweight English suffix stemmer for cannibalization & deduplication checks. */
export function stemKeywordToken(raw: string): string {
  let token = raw.toLowerCase().trim();
  if (token.length <= 4) return token;
  if (token.endsWith("ies") && token.length > 5) token = `${token.slice(0, -3)}y`;
  else if (token.endsWith("es") && token.length > 5 && !token.endsWith("ses")) token = token.slice(0, -2);
  else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) token = token.slice(0, -1);

  if (token.endsWith("ing") && token.length > 6) return token.slice(0, -3);
  if (token.endsWith("tion") && token.length > 7) return token.slice(0, -4);
  if (token.endsWith("ness") && token.length > 6) return token.slice(0, -4);
  return token;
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

/**
 * Extracts stemmed core topic tokens after stripping generic tool/action modifiers
 * so "ai tool for checking readability scores" matches "/tools/readability-checker".
 */
export function normalizeTopicCoreTokens(input: string): string[] {
  const raw = normalizeKeywordTokens(input).filter((w) => !TOPIC_MODIFIER_NOISE.has(w));
  return Array.from(new Set(raw.map(stemKeywordToken).filter((w) => w.length >= 3)));
}

/** Returns the normalized 2-word opening stem of a keyword for prefix-diversity checks. */
export function keywordOpeningStem(keyword: string): string {
  const words = (keyword || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 2).join(" ");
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

/** Symmetric Jaccard similarity (intersection / union) so long-tail editorial spokes are not falsely killed by short 2-word tool slugs. */
export function jaccardOverlapRatio(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let matches = 0;
  for (const token of setA) {
    if (setB.has(token)) matches += 1;
  }
  const union = setA.size + setB.size - matches;
  return union > 0 ? matches / union : 0;
}

export function isToolFramedKeyword(keyword: string): boolean {
  return /\b(?:tool|tools|generator|generators|checker|checkers|analyzer|analyzers|auditor|auditors|calculator|calculators|validator|validators|maker|builder|finder|converter|optimizer|software|app|online|free)\b/i.test(
    keyword || "",
  );
}

/**
 * Filters candidate keyword items to remove:
 * 1. Junk/phone-number keywords
 * 2. Exact or near-duplicate keywords already saved in the workspace (stemmed core overlap)
 * 3. Cannibalizing overlaps against existing sitemap URLs/titles
 * 4. Repetitive opening-stem spam within the incoming batch (e.g., 10x "ai tool for...")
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
  const existingCoreLists = existingKeywords
    .map((k) => normalizeTopicCoreTokens(k))
    .filter((t) => t.length >= 2);

  const sitemapSlugs = new Set<string>();
  const sitemapEntries: Array<{ slugCore: string[]; pageCore: string[]; isToolPage: boolean }> = [];
  for (const page of sitemapUrls) {
    try {
      const pathname = new URL(page.url).pathname;
      const seg = pathname
        .split("/")
        .filter(Boolean)
        .pop()
        ?.toLowerCase();
      if (seg && seg.length >= 4) {
        sitemapSlugs.add(seg);
        const slugCore = normalizeTopicCoreTokens(seg.replace(/[-_]/g, " "));
        const pageCore = normalizeTopicCoreTokens(`${seg.replace(/[-_]/g, " ")} ${page.title || ""}`);
        const isToolPage = /\/(?:tools?|apps?|calculators?)\//i.test(pathname);
        if (slugCore.length >= 1 || pageCore.length >= 1) {
          sitemapEntries.push({ slugCore, pageCore, isToolPage });
        }
      }
    } catch {
      // ignore invalid URLs
    }
  }

  const accepted: T[] = [];
  const acceptedExact = new Set<string>();
  const acceptedTokens: string[][] = [];
  const acceptedCoreTokens: string[][] = [];
  const openingStemCounts = new Map<string, number>();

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
    const coreTokens = normalizeTopicCoreTokens(cleanKw);

    const isSemanticDuplicate = (a: string[], b: string[], jaccardFloor: number): boolean => {
      if (jaccardOverlapRatio(a, b) >= jaccardFloor) return true;
      return tokenOverlapRatio(a, b) >= 0.85 && Math.abs(a.length - b.length) <= 1;
    };

    // Block semantic duplicates against already-saved keywords (intent/specificity-aware)
    if (tokens.length >= 2) {
      if (existingTokenLists.some((existing) => isSemanticDuplicate(tokens, existing, 0.62))) continue;
      if (acceptedTokens.some((prev) => isSemanticDuplicate(tokens, prev, 0.62))) continue;
    }
    if (coreTokens.length >= 2) {
      if (existingCoreLists.some((existing) => isSemanticDuplicate(coreTokens, existing, 0.65))) continue;
      if (acceptedCoreTokens.some((prev) => isSemanticDuplicate(coreTokens, prev, 0.65))) continue;
    }

    // Block true cannibalization against existing sitemap pages while allowing distinct long-tail editorial spokes
    if (sitemapEntries.length > 0 && coreTokens.length >= 1) {
      const toolFramed = isToolFramedKeyword(cleanKw);
      const cannibalizesSitemap = sitemapEntries.some(({ slugCore, pageCore, isToolPage }) => {
        const refCore = slugCore.length ? slugCore : pageCore;
        if (refCore.length === 1 && coreTokens.length === 1) {
          return refCore[0] === coreTokens[0];
        }
        if (isToolPage && toolFramed && slugCore.length >= 1) {
          if (slugCore.length === 1 && coreTokens.includes(slugCore[0]) && coreTokens.length <= 2) {
            return true;
          }
          if (
            slugCore.length >= 2 &&
            tokenOverlapRatio(coreTokens, slugCore) >= 0.75 &&
            coreTokens.length <= slugCore.length + 1
          ) {
            return true;
          }
        }
        if (slugCore.length >= 2 && coreTokens.length >= 2 && jaccardOverlapRatio(coreTokens, slugCore) >= 0.65) {
          return true;
        }
        if (pageCore.length >= 2 && coreTokens.length >= 2 && jaccardOverlapRatio(coreTokens, pageCore) >= 0.72) {
          return true;
        }
        return false;
      });
      if (cannibalizesSitemap) continue;
    }

    // Enforce prefix diversity: never let a batch repeat "ai tool for..." or any 2-word opener
    const opener = keywordOpeningStem(cleanKw);
    if (opener) {
      const isGenericToolOpener = /^(?:ai tools?|best ai|free ai|top ai)$/i.test(opener);
      const maxAllowedForOpener = isGenericToolOpener ? 1 : 2;
      const seenCount = openingStemCounts.get(opener) ?? 0;
      if (seenCount >= maxAllowedForOpener) continue;
      openingStemCounts.set(opener, seenCount + 1);
    }

    acceptedExact.add(cleanKw);
    acceptedTokens.push(tokens);
    if (coreTokens.length >= 2) acceptedCoreTokens.push(coreTokens);
    accepted.push(item);
  }

  return accepted;
}
