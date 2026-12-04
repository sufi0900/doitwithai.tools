/**
 * Dual-Layer Article AI Context & Target Resolution Utilities
 *
 * Ensures Article AI always has:
 * 1. Website Knowledge Base context (niche, audience, brand voice, sitemap links)
 * 2. Live Article Structure Map (H1, intro block, every H2/H3 ID, featured image,
 *    inline visuals, FAQ count, and Content Score gaps)
 * 3. First-class addressing for "__intro__" and "__conclusion__" so prompts like
 *    "Improve the intro hook" succeed on the first try without selecting text.
 */

export const INTRO_SECTION_ID = "__intro__";
export const CONCLUSION_SECTION_ID = "__conclusion__";

const INTRO_INTENT_REGEX =
  /\b(?:intro(?:duction|ductory)?(?:\s+(?:hook|paragraph|section|copy|opening))?|opening\s+(?:hook|paragraph|lines?|section)|article\s+hook|lead\s+paragraph|hook\s+at\s+the\s+(?:top|start|beginning))\b/i;

const CONCLUSION_INTENT_REGEX =
  /\b(?:conclusion|closing\s+(?:paragraph|section|takeaway)|final\s+(?:paragraph|thoughts|section)|wrap[- ]?up)\b/i;

export interface ArticleStructureMap {
  h1Title: string;
  introWordCount: number;
  introPreview: string;
  sectionCount: number;
  sections: Array<{
    id: string;
    heading: string;
    hasVisual: boolean;
  }>;
  featuredBanner: string | null;
  includedImages: number;
  faqCount: number;
  contentScore: number | null;
  missingTerms: string[];
}

export interface WebsiteKnowledgeSummary {
  brandName: string;
  siteUrl: string;
  niche: string;
  audience: string;
  brandVoiceSummary: string;
  sitemapUrlCount: number;
  sampleInternalLinks: Array<{ url: string; title: string }>;
}

/**
 * Detects whether a user prompt explicitly targets the article's introduction/hook
 * or conclusion so Article AI can address it even when no passage is selected.
 */
export function detectIntroOrConclusionIntent(
  question: string,
): typeof INTRO_SECTION_ID | typeof CONCLUSION_SECTION_ID | undefined {
  const q = (question || "").trim();
  if (!q) return undefined;
  if (INTRO_INTENT_REGEX.test(q)) return INTRO_SECTION_ID;
  if (CONCLUSION_INTENT_REGEX.test(q)) return CONCLUSION_SECTION_ID;
  return undefined;
}

/**
 * Extracts the intro markdown (content after optional H1 and before the first H2).
 */
export function extractArticleIntroMarkdown(articleMarkdown: string): string {
  const lines = (articleMarkdown || "").split("\n");
  const startIdx = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  const bodyStart = startIdx >= 0 ? startIdx + 1 : 0;
  const firstH2 = lines.findIndex(
    (line, idx) => idx >= bodyStart && /^##\s+/.test(line.trim()),
  );
  const slice = lines.slice(bodyStart, firstH2 >= 0 ? firstH2 : Math.min(bodyStart + 18, lines.length));
  return slice.join("\n").trim();
}

/**
 * Builds a compact, live Article Structure Map from current markdown + diagnostics.
 */
export function buildArticleStructureMap(
  title: string,
  articleMarkdown: string,
  diagnostics: Record<string, unknown>,
): ArticleStructureMap {
  const introMd = extractArticleIntroMarkdown(articleMarkdown);
  const introWords = introMd ? introMd.split(/\s+/).filter(Boolean).length : 0;

  const rawHeadings = Array.isArray(diagnostics.headings)
    ? (diagnostics.headings as Array<{ id?: string; heading?: string; visual?: boolean }>)
    : [];

  const sections = rawHeadings
    .filter((h) => typeof h?.id === "string" && typeof h?.heading === "string")
    .map((h) => ({
      id: h.id!,
      heading: h.heading!,
      hasVisual: Boolean(h.visual),
    }));

  const rawTerms = Array.isArray(diagnostics.terms)
    ? (diagnostics.terms as Array<{ term?: string; status?: string }>)
    : [];

  const missingTerms = rawTerms
    .filter((t) => typeof t?.term === "string" && t.status !== "optimal")
    .map((t) => t.term!)
    .slice(0, 12);

  const faqsObj = diagnostics.faqs as { count?: number } | undefined;

  return {
    h1Title: title || "Untitled Article",
    introWordCount: introWords,
    introPreview: introMd.slice(0, 420),
    sectionCount: sections.length,
    sections,
    featuredBanner:
      typeof diagnostics.featuredBanner === "string"
        ? diagnostics.featuredBanner
        : null,
    includedImages:
      typeof diagnostics.includedImages === "number"
        ? diagnostics.includedImages
        : 0,
    faqCount: typeof faqsObj?.count === "number" ? faqsObj.count : 0,
    contentScore:
      typeof diagnostics.score === "number" ? diagnostics.score : null,
    missingTerms,
  };
}

/**
 * Builds a compact Website Knowledge Base summary that is ALWAYS available to
 * Article AI so it understands the connected site's niche, audience, tone, and pages.
 */
export function buildWebsiteKnowledgeSummary(
  siteUrl: string,
  diagnostics: Record<string, unknown>,
): WebsiteKnowledgeSummary {
  const brandName =
    typeof diagnostics.brand === "string" && diagnostics.brand.trim()
      ? diagnostics.brand.trim()
      : siteUrl.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "Standalone Draft";

  const audience =
    typeof diagnostics.audience === "string" && diagnostics.audience.trim()
      ? diagnostics.audience.trim()
      : "General readers";

  const niche =
    typeof diagnostics.niche === "string" && diagnostics.niche.trim()
      ? diagnostics.niche.trim()
      : typeof diagnostics.keyword === "string" && diagnostics.keyword.trim()
        ? diagnostics.keyword.trim()
        : "Editorial content";

  const voiceObj = diagnostics.brandVoice as Record<string, unknown> | undefined;
  const voiceParts: string[] = [];
  if (voiceObj && typeof voiceObj === "object") {
    if (typeof voiceObj.tone === "string" && voiceObj.tone) {
      voiceParts.push(voiceObj.tone);
    }
    if (typeof voiceObj.style === "string" && voiceObj.style) {
      voiceParts.push(voiceObj.style);
    }
    if (typeof voiceObj.pointOfView === "string" && voiceObj.pointOfView) {
      voiceParts.push(voiceObj.pointOfView);
    }
  }

  const rawPages = Array.isArray(diagnostics.sitePages)
    ? (diagnostics.sitePages as Array<{ url?: string; title?: string }>)
    : [];

  const sampleInternalLinks = rawPages
    .filter((p) => typeof p?.url === "string" && p.url.startsWith("http"))
    .slice(0, 12)
    .map((p) => ({
      url: p.url!,
      title: typeof p.title === "string" ? p.title : p.url!,
    }));

  return {
    brandName,
    siteUrl: siteUrl || "",
    niche,
    audience,
    brandVoiceSummary: voiceParts.join(", ") || "Clear, authoritative editorial voice",
    sitemapUrlCount: rawPages.length,
    sampleInternalLinks,
  };
}

/**
 * Guarantees Article AI NEVER claims "I have improved the intro..." when
 * verification withholds the proposed change.
 */
export function buildHonestWithheldReply(reason: "citation" | "target"): string {
  if (reason === "citation") {
    return "I prepared a draft revision, but withheld applying it because a new statistic lacked a verified primary source citation. Share a source URL or ask me to revise the wording without adding new numbers.";
  }
  return "I couldn't safely attach that edit to a verified section boundary in your draft, so your article was left unchanged. Highlight the exact paragraph you want updated or name the section heading and try again.";
}
