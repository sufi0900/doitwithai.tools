import { normalizeTrackedTerm, termMatcher } from "./term-matches";
import { classifyInternalPageType, cleanNaturalTitle } from "./internal-link-rules";
import { createNewBlogProjectState } from "@/lib/blog-writer/project-state";
import type { BlogSectionNode } from "@/lib/blog-writer/canonical-state";
import { reviewAlt } from "@/features/alt-text/review";
import { analyzeReadability } from "@/features/readability/analyzer";
import {
  measureTitlePixelWidth,
  measureMetaDescriptionPixelWidth,
  normalizeSeoSlug,
} from "@/lib/blog-writer/deterministic-analyzers";
import {
  createPrismSample,
  type PrismLayout,
  visualFromWriterSection,
} from "@/lib/blog-infographic-studio/visual-brief";
import { brandColors } from "@/lib/blog-infographic-studio/appearance";
import type { Article, Block } from "@/features/article-conversion/model";
import type {
  BriefDirectives,
  FeaturedBannerState,
  OutlineItem,
  Plan,
  Project,
  RichNode,
  WriterWorkspaceState,
} from "./types";

export const id = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `writer-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/**
 * Formats a clean live-preview snippet from Markdown/prose without EVER slicing mid-word.
 * Prefers ending on a complete sentence when one falls near `maxChars`, otherwise trims
 * back to the last complete word boundary and strips dangling punctuation.
 */
export function formatLivePreviewExcerpt(
  rawText: string,
  maxChars = 340,
): { text: string; truncated: boolean } {
  const clean = (rawText || "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/^#{1,6}\s+.+$/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return { text: "", truncated: false };
  if (clean.length <= maxChars) return { text: clean, truncated: false };

  const slice = clean.slice(0, maxChars + 1);
  // 1. Prefer a complete sentence boundary if it covers at least 48% of the preview box
  const minSentenceFloor = Math.floor(maxChars * 0.48);
  let bestSentenceEnd = -1;
  const sentenceRe = /[.!?।۔](?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = sentenceRe.exec(slice)) !== null) {
    if (m.index <= maxChars) {
      bestSentenceEnd = m.index + 1;
    }
  }
  if (bestSentenceEnd >= minSentenceFloor) {
    return {
      text: slice.slice(0, bestSentenceEnd).trim(),
      truncated: bestSentenceEnd < clean.length,
    };
  }

  // 2. Otherwise trim back to the last complete word boundary (never cut a word in half)
  const lastSpace = slice.lastIndexOf(" ");
  const boundary = lastSpace >= Math.floor(maxChars * 0.35) ? lastSpace : maxChars;
  const wordSafe = slice
    .slice(0, boundary)
    .replace(/[,;:\-–—(\s]+$/, "")
    .trim();

  return {
    text: wordSafe || clean.slice(0, maxChars).trim(),
    truncated: true,
  };
}
export const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
let wordSegmenter: Intl.Segmenter | undefined;
export function wordCount(text: string) {
  if (typeof Intl.Segmenter === "function" && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u.test(text)) {
    wordSegmenter ??= new Intl.Segmenter(undefined, { granularity: "word" });
    let count = 0;
    for (const segment of wordSegmenter.segment(text)) if (segment.isWordLike) count++;
    return count;
  }
  return (text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
}
export const safeUrl = (raw: unknown) => {
  try {
    const cleaned = String(raw || "")
      .trim()
      .replace(/[.,;:'")\]}>]+$/, "");
    const u = new URL(cleaned);
    return /^https?:$/.test(u.protocol) && !u.username && !u.password
      ? u.href
      : "";
  } catch {
    return "";
  }
};
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

const NAMED_BRAND_COLORS: Record<string, string> = {
  indigo: "#5271FF",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#F43F5E",
  slate: "#475569",
};

function resolveBrandColor(rawColor?: string): string {
  if (!rawColor) return "#5271FF";
  const trimmed = rawColor.trim();
  if (/^#[a-f\d]{6}$/i.test(trimmed)) return trimmed;
  return NAMED_BRAND_COLORS[trimmed.toLowerCase()] || "#5271FF";
}

export function workspace(p: Project): WriterWorkspaceState {
  const raw = p.writerWorkspace;
  return {
    version: 1,
    planTier: raw?.planTier,
    studioUnlocked: raw?.studioUnlocked,
    references: Array.isArray(raw?.references) ? raw.references : [],
    targetWords: raw?.targetWords || 1600,
    lengthMode: raw?.lengthMode || "auto",
    toneMode: raw?.toneMode || "auto",
    language: raw?.language || "English",
    briefMode: raw?.briefMode,
    refreshSource: raw?.refreshSource,
    backgroundCheckpoint: raw?.backgroundCheckpoint,
    studioWebsite: raw?.studioWebsite,
    competitorDomains: Array.isArray(raw?.competitorDomains)
      ? raw.competitorDomains.filter((d): d is string => typeof d === "string").slice(0, 15)
      : undefined,
    metaDescriptions: raw?.metaDescriptions || [],
    serpTitles: raw?.serpTitles,
    quickAnswerBox: raw?.quickAnswerBox,
    run: raw?.run || { status: "idle", inputHash: "", completed: [] },
    brand: {
      name: raw?.brand?.name || "",
      color: resolveBrandColor(raw?.brand?.color),
      logo:
        /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(
          raw?.brand?.logo || "",
        ) && (raw?.brand?.logo?.length || 0) < 2_000_000
          ? raw?.brand?.logo
          : undefined,
    },
    social: raw?.social || {},
    socialCarousels: raw?.socialCarousels,
    videoScripts: raw?.videoScripts,
    featuredBanner: raw?.featuredBanner,
    sectionAltTexts: raw?.sectionAltTexts,
    research: raw?.research,
    brandVoiceOverride: raw?.brandVoiceOverride,
    verificationLog: raw?.verificationLog,
    customImages: raw?.customImages || {},
    sectionVisualOverrides: raw?.sectionVisualOverrides || {},
    featuredAiImage: raw?.featuredAiImage ?? null,
    sectionAiImages: raw?.sectionAiImages || {},
    visualRevisions: raw?.visualRevisions || {},
    email: raw?.email,
    quizQuestions: Array.isArray(raw?.quizQuestions) ? raw.quizQuestions : undefined,
    humanEdge: raw?.humanEdge,
    claimAudit: raw?.claimAudit,
    document: raw?.document,
    trackedTerms: Array.isArray(raw?.trackedTerms) ? raw.trackedTerms.filter((term) => typeof term === "string").slice(0, 20) : [],
  };
}
export function resolveCompetitorDomains(
  w: WriterWorkspaceState,
  fallback?: readonly string[],
): string[] {
  const source =
    w.competitorDomains !== undefined
      ? w.competitorDomains
      : (w.studioWebsite?.declaredCompetitorDomains ?? fallback ?? []);
  return source
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 15);
}
export function safeImageSrc(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("writer-image:") || s.startsWith("writer-override:")) {
    return s;
  }
  if (/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) {
    return s.length < 3_500_000 ? s : "";
  }
  return safeUrl(s);
}
export async function compressUploadedImageFile(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  if (!/^image\/(?:png|jpeg|jpg|webp)$/.test(file.type) || file.size > 8_000_000) {
    throw new Error("Upload a PNG, JPEG, or WebP image under 8 MB.");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not decode the selected image."));
      img.src = objectUrl;
    });
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || 800) * scale));
    const height = Math.max(1, Math.round((img.height || 600) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas image processor is unavailable.");
    ctx.drawImage(img, 0, 0, width, height);
    const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
    const dataUrl = canvas.toDataURL(mime, 0.86);
    return { dataUrl, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
export function blankProject(): Project {
  const p = createNewBlogProjectState({ template: "blank" });
  return {
    ...p,
    projectTitle: "Untitled article",
    authorName: "",
    authorRoleAndCredentials: "",
    brandSiteUrl: "",
    keywordCluster: {
      ...p.keywordCluster,
      primaryKeyword: "",
      targetAudience: "",
      toneOfVoice: "Authoritative & Human",
    },
    writerWorkspace: workspace(p),
  };
}
export function patchWorkspace(
  p: Project,
  patch: Partial<WriterWorkspaceState>,
): Project {
  return { ...p, writerWorkspace: { ...workspace(p), ...patch } };
}
export function parseBrief(text: string): {
  keyword: string;
  outline: OutlineItem[];
  topic: string;
} {
  const lines = text.split(/\r?\n/),
    outline: OutlineItem[] = [];
  for (const line of lines) {
    const h2 = line.match(/^\s*(?:##\s+|H2\s*[:\-]\s*)(.+)/i),
      h3 = line.match(/^\s*(?:###\s+|H3\s*[:\-]\s*)(.+)/i);
    if (h2) outline.push({ heading: h2[1].trim(), subheadings: [] });
    else if (h3 && outline.length)
      outline[outline.length - 1].subheadings.push(h3[1].trim());
  }
  const explicitKeyword =
    text
      .match(
        /(?:^|\n)\s*(?:primary |main |focus )?keyword\s*:\s*([^\n,]+)/i,
      )?.[1]
      ?.trim() || "";
  const explicitTopic = text
    .match(/(?:^|\n)\s*(?:topic|title)\s*:\s*([^\n]+)/i)?.[1]
    ?.trim();
  const quotedTopic = text
    .match(
      /(?:on\s+the\s+topic(?:\s+of)?|about|titled|called|covering|topic)\s+["'“”‘’]([^"'“”‘’\n]{3,140})["'“”‘’]/i,
    )?.[1]
    ?.trim();

  const firstLine = lines.find((l) => l.trim() && !/^\s*#/.test(l)) || "";
  const cleanedLine = firstLine
    .replace(/\bhttps?:\/\/[^\s)>"']+/gi, " ")
    .replace(
      /^(?:i\s+want\s+to\s+write|please\s+write|can\s+you\s+write|write|create|draft|generate)\s+(?:an?\s+)?(?:comprehensive\s+|detailed\s+|complete\s+|practical\s+|seo\s+)?(?:article|blog\s*post|guide|post|piece)?\s*(?:for\s+(?:my\s+)?(?:website|site|blog|company|brand)\s*)?(?:on\s+the\s+topic(?:\s+of)?|about|on|for|titled|covering)?\s*/i,
      "",
    )
    .replace(/^write (?:an? )?(?:article|blog post) (?:about|on) /i, "")
    .replace(/^["'“”‘’:\-\s]+|["'“”‘’\s]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const topic = (explicitTopic || quotedTopic || cleanedLine || firstLine.trim())
    .replace(/^write (?:an? )?(?:article|blog post) (?:about|on) /i, "")
    .slice(0, 140);

  return { keyword: explicitKeyword, outline: outline.slice(0, 10), topic };
}

export function parseBriefDirectives(text: string): BriefDirectives {
  const labeledUrl = text.match(
    /(?:^|\n)\s*(?:website|site|domain|target\s*site|brand\s*url|url)\s*:\s*([^\s,\n]+)/i,
  )?.[1];
  const inlineUrl = text.match(/\bhttps?:\/\/[^\s)>"']+/i)?.[0];
  const bareDomain = text.match(
    /(?:for|on|website|site)\s+([a-z0-9-]+(?:\.[a-z0-9-]+)+\.[a-z]{2,})/i,
  )?.[1];
  const rawCandidate = (
    labeledUrl ||
    inlineUrl ||
    (bareDomain ? `https://${bareDomain}` : "")
  )
    .trim()
    .replace(/[.,;:'")\]}>]+$/, "");
  const normalizedUrl = (
    safeUrl(rawCandidate) ||
    safeUrl(
      rawCandidate && !/^https?:\/\//i.test(rawCandidate)
        ? `https://${rawCandidate}`
        : "",
    ) ||
    ""
  ).replace(/\/+$/, "");

  const conclusionMatch = text.match(
    /(?:^|\n|\.)\s*([^.\n]*(?:conclusion|key takeaways|summary|final verdict|wrap[- ]?up)[^.\n]*)/i,
  )?.[1];

  const visualHints: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (
      /(?:infographic|diagram|visual|chart|comparison table|table here|flowchart|timeline)/i.test(
        line,
      )
    ) {
      const cleaned = line.trim();
      if (cleaned && visualHints.length < 6) visualHints.push(cleaned);
    }
  }

  const toneOverride = text
    .match(/(?:^|\n)\s*tone\s*:\s*([^\n]+)/i)?.[1]
    ?.trim();

  return {
    websiteUrl: normalizedUrl,
    conclusionStyle: conclusionMatch?.trim() || "",
    visualHints,
    faqRequested: /\b(?:faq|frequently asked|q\s*&\s*a|questions)\b/i.test(text),
    ...(toneOverride ? { toneOverride } : {}),
  };
}
export function inputRevision(p: Project) {
  const w = workspace(p);
  return hash(
    JSON.stringify([
      p.rawUserBriefOrSourceText,
      p.customUserInstructions,
      p.brandSiteUrl,
      p.keywordCluster,
      w.references,
      w.targetWords,
      w.lengthMode,
      w.toneMode,
      w.language,
      ...(w.briefMode === "refresh" ? [w.refreshSource] : []),
      p.sections.map((s) => [
        s.id,
        s.h2Text,
        s.subHeadings.map((h) => h.h3Text),
      ]),
    ]),
  );
}
export const bodyOf = (s: BlogSectionNode) =>
  [
    s.bodyMarkdown,
    ...s.subHeadings.map((h) => `### ${h.h3Text}\n${h.bodyMarkdown}`),
  ]
    .filter(Boolean)
    .join("\n\n");
export function makeSection(item: OutlineItem, index: number): BlogSectionNode {
  const sid = item.id || id();
  return {
    id: sid,
    orderIndex: index + 1,
    h2Text: item.heading,
    anchorId: normalizeSeoSlug(item.heading) || `section-${index + 1}`,
    targetWordCount: item.words || 300,
    actualWordCount: 0,
    searchIntentRole: /step|process|how to|workflow/i.test(item.heading)
      ? "step-by-step"
      : "definition-aeo",
    bodyMarkdown: "",
    subHeadings: item.subheadings.map((h) => ({
      id: id(),
      h3Text: h,
      keyPoints: [],
      bodyMarkdown: "",
    })),
    includeComparisonTable: false,
    includeKeyTakeawayCallout: false,
    keyTakeawayText: "",
    infographicConfig: {
      ...createPrismSample(),
      prismLayout: undefined,
      id: `visual-${sid}`,
      sectionId: sid,
      headline: item.heading,
      subheadline: "",
      nodes: [],
      footerSourceLabel: "Source: article draft",
      altText: item.heading,
    },
  };
}
export function applyPlan(
  p: Project,
  plan: Plan,
  outline: OutlineItem[],
): Project {
  const supplied = outline.length ? outline : plan.sections;
  const wPrev = workspace(p);
  const next: Project = {
    ...p,
    projectTitle: plan.title,
    metaPack: {
      ...p.metaPack,
      h1Title: plan.title,
      metaTitle: plan.metaTitle,
      metaDescription: plan.metaDescription,
      urlSlug: normalizeSeoSlug(plan.slug),
      aeoDirectAnswer50Words: plan.introduction,
      titleVariations: [...new Set([plan.metaTitle, ...plan.titles])].map(
        (title) => ({
          title,
          pixelWidth: measureTitlePixelWidth(title),
          ctrScore: 0,
          angle: "Suggested alternative",
        }),
      ),
    },
    sections: supplied.map(makeSection),
    faqs: p.faqs || [],
    quizQuestions: p.quizQuestions || [],
    internalLinks: p.internalLinks || [],
    eeatCitations: p.eeatCitations || [],
  };
  next.writerWorkspace = {
    ...wPrev,
    document: undefined,
    metaDescriptions: [
      ...new Set([plan.metaDescription, ...plan.descriptions]),
    ],
    run: {
      status: "idle",
      inputHash: "",
      completed: [],
      stages: wPrev.run?.stages,
    },
  };
  return next;
}

/**
 * Ensures any inline `## ` or `### ` markers that an LLM emitted mid-line
 * (e.g. `...sentence. ## New Heading` or `### Subheading Body text...`) are
 * separated onto clean Markdown heading lines so raw `#` hashes never leak
 * into paragraph nodes.
 */
export function sanitizeMarkdownHeadings(md: string): string {
  if (!md) return "";
  return md
    .replace(/([^\n])\s+(#{2,6}\s+)/g, "$1\n\n$2")
    .replace(/^[ \t]+(#{1,6}\s+)/gm, "$1");
}

/**
 * Compatibility entry point for existing editor actions. Sentence-length advice
 * belongs in the reviewer: rewriting raw Markdown can destroy URLs, code,
 * abbreviations, decimal values and the author's meaning.
 */
export function splitRunOnSentences(text: string): string {
  return text;
}

export function setSectionBody(
  section: BlogSectionNode,
  markdown: string,
): BlogSectionNode {
  const cleaned = sanitizeMarkdownHeadings(markdown);
  const blocks = cleaned.split(/^###\s+(.+)$/m),
    subHeadings =
      blocks.length > 1
        ? blocks
            .slice(1)
            .reduce((out: string[][], x, i) => {
              if (i % 2 === 0) out.push([x, ""]);
              else out[out.length - 1][1] = x;
              return out;
            }, [])
            .map(([h, b], i) => ({
              id: section.subHeadings[i]?.id || id(),
              h3Text: h.trim(),
              keyPoints: [],
              bodyMarkdown: b.trim(),
            }))
        : section.subHeadings.map((h) => ({ ...h, bodyMarkdown: "" }));
  return {
    ...section,
    bodyMarkdown: blocks[0].replace(/^##\s+[^\n]+\n?/, "").trim(),
    subHeadings,
    actualWordCount: wordCount(cleaned),
  };
}
export function refreshVisual(
  section: BlogSectionNode,
  p: Project,
): BlogSectionNode {
  const w = workspace(p);
  const usedLayouts = p.sections
    .filter((s) => s.id !== section.id)
    .map((s) => s.infographicConfig?.prismLayout)
    .filter((layout): layout is PrismLayout => Boolean(layout));
  const sectionIndex = Math.max(
    0,
    p.sections.findIndex((s) => s.id === section.id),
  );
  const c = visualFromWriterSection(section, {
    usedLayouts,
    sectionIndex,
    totalSections: p.sections.length,
  });
  if (!c.nodes.length) {
    return { ...section, infographicConfig: c };
  }
  c.brand = {
    ...section.infographicConfig?.brand,
    logoDataUrl: w.brand.logo || section.infographicConfig?.brand?.logoDataUrl,
    customColors: brandColors(w.brand.color),
  };
  c.signature = {
    ...c.signature,
    name: w.brand.name,
    visible: Boolean(w.brand.name || w.brand.logo),
  };
  c.footerSourceLabel = p.metaPack.canonicalUrl
    ? `Source: ${new URL(safeUrl(p.metaPack.canonicalUrl) || "https://example.com").hostname}`
    : p.brandSiteUrl && safeUrl(p.brandSiteUrl)
      ? `Source: ${new URL(safeUrl(p.brandSiteUrl)).hostname}`
      : "Source: article draft";
  return { ...section, infographicConfig: c };
}
export function inline(text: string): RichNode[] {
  const out: RichNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let start = 0,
    m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > start)
      out.push({ type: "text", text: text.slice(start, m.index) });
    const value = m[2] || m[3] || m[4] || m[5];
    const mark = m[2]
      ? { type: "bold" }
      : m[3]
        ? { type: "italic" }
        : m[4]
          ? { type: "code" }
          : safeUrl(m[6])
            ? { type: "link", attrs: { href: safeUrl(m[6]) } }
            : null;
    out.push({ type: "text", text: value, ...(mark ? { marks: [mark] } : {}) });
    start = re.lastIndex;
  }
  if (start < text.length) out.push({ type: "text", text: text.slice(start) });
  return out;
}
export function markdownNodes(md: string): RichNode[] {
  const sanitized = sanitizeMarkdownHeadings(md);
  const lines = sanitized.split(/\r?\n/),
    out: RichNode[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }
    if (trimmed.startsWith("```")) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```"))
        body.push(lines[i++]);
      i++;
      out.push({
        type: "codeBlock",
        content: body.join("\n")
          ? [{ type: "text", text: body.join("\n") }]
          : [],
      });
      continue;
    }
    if (
      trimmed.startsWith("|") &&
      lines[i + 1]?.match(/^\s*\|?[\s:|-]+\|/)
    ) {
      const rows: RichNode[] = [];
      let ri = 0;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = lines[i++];
        if (/^\s*\|[\s:|-]+\|\s*$/.test(row)) continue;
        rows.push({
          type: "tableRow",
          content: row
            .trim()
            .replace(/^\||\|$/g, "")
            .split("|")
            .map((c) => ({
              type: ri === 0 ? "tableHeader" : "tableCell",
              content: [{ type: "paragraph", content: inline(c.trim()) }],
            })),
        });
        ri++;
      }
      out.push({ type: "table", content: rows });
      continue;
    }
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (imgMatch) {
      const resolvedSrc = safeImageSrc(imgMatch[2]);
      if (resolvedSrc) {
        const imageId = resolvedSrc.startsWith("writer-image:")
          ? resolvedSrc.slice("writer-image:".length)
          : "";
        out.push({
          type: "articleImage",
          attrs: {
            imageId,
            src: resolvedSrc,
            alt: (imgMatch[1] || "Article image").trim(),
            caption: "",
          },
        });
        i++;
        continue;
      }
    }
    const h = trimmed.match(/^(#{1,6})\s+(.+)/);
    if (h) {
      out.push({
        type: "heading",
        attrs: { level: h[1].length },
        content: inline(h[2].trim()),
      });
      i++;
      continue;
    }
    if (/^\s*(?:[-*+]\s+|\d+[.)]\s+)/.test(line)) {
      const ordered = /^\s*\d/.test(line),
        items: RichNode[] = [];
      while (i < lines.length && /^\s*(?:[-*+]\s+|\d+[.)]\s+)/.test(lines[i]))
        items.push({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: inline(
                lines[i++].replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/, ""),
              ),
            },
          ],
        });
      out.push({
        type: ordered ? "orderedList" : "bulletList",
        content: items,
      });
      continue;
    }
    if (/^>\s?/.test(trimmed)) {
      out.push({
        type: "blockquote",
        content: [
          { type: "paragraph", content: inline(trimmed.replace(/^>\s?/, "")) },
        ],
      });
      i++;
      continue;
    }
    const para = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|```|\||>|!\[[^\]]*\]\()/.test(lines[i])
    )
      para.push(lines[i++].trim());
    out.push({ type: "paragraph", content: inline(para.join(" ")) });
  }
  return out;
}
export function projectDocument(p: Project): RichNode {
  if (workspace(p).document) return workspace(p).document!;
  const content: RichNode[] = [];
  if (p.metaPack.h1Title)
    content.push({
      type: "heading",
      attrs: { level: 1 },
      content: inline(p.metaPack.h1Title),
    });
  content.push(...markdownNodes(p.metaPack.aeoDirectAnswer50Words || ""));
  for (const s of p.sections) {
    content.push(
      {
        type: "heading",
        attrs: { level: 2, sectionId: s.id },
        content: inline(s.h2Text),
      },
      ...markdownNodes(bodyOf(s)),
    );
    if (
      s.infographicConfig.nodes.length ||
      workspace(p).sectionVisualOverrides?.[s.id]?.dataUrl
    )
      content.push({ type: "sectionVisual", attrs: { sectionId: s.id } });
  }
  return {
    type: "doc",
    content: content.length ? content : [{ type: "paragraph" }],
  };
}
export function draftLinkUrls(document: RichNode): Set<string> {
  const urls = new Set<string>();
  const visit = (node: RichNode) => {
    for (const mark of node.marks || []) {
      if (mark.type !== "link") continue;
      const url = safeUrl(mark.attrs?.href);
      if (url) urls.add(url);
    }
    node.content?.forEach(visit);
  };
  visit(document);
  return urls;
}

export function textOf(node: RichNode): string {
  if (node.type === "hardBreak") return "\n";
  return (
    node.text ||
    node.content?.map(textOf).join(node.type === "doc" ? "\n\n" : "") ||
    ""
  );
}
export function nodeMarkdown(node: RichNode): string {
  const inside = (node.content || [])
    .map(nodeMarkdown)
    .join(/^(doc|blockquote|listItem)$/.test(node.type) ? "\n\n" : "");
  if (node.type === "text")
    return (node.marks || []).reduce(
      (s, m) =>
        m.type === "bold"
          ? `**${s}**`
          : m.type === "italic"
            ? `*${s}*`
            : m.type === "code"
              ? `\`${s}\``
              : m.type === "link" && safeUrl(m.attrs?.href)
                ? `[${s}](${safeUrl(m.attrs?.href)})`
                : s,
      node.text || "",
    );
  if (node.type === "heading") {
    const level = Math.min(6, Math.max(1, node.attrs?.level || 2));
    return `${"#".repeat(level)} ${inside}`;
  }
  if (node.type === "hardBreak") return "\n";
  if (node.type === "sectionVisual") return "";
  if (node.type === "articleImage") {
    const alt = String(node.attrs?.alt || "Article illustration").replace(/[\[\]\r\n]/g, " ").trim();
    const ref = node.attrs?.imageId
      ? `writer-image:${node.attrs.imageId}`
      : safeImageSrc(node.attrs?.src);
    return ref ? `![${alt}](${ref})` : "";
  }
  if (node.type === "bulletList" || node.type === "orderedList")
    return (node.content || [])
      .map(
        (n, i) =>
          `${node.type === "orderedList" ? `${i + 1}.` : "-"} ${nodeMarkdown(n)}`,
      )
      .join("\n");
  if (node.type === "codeBlock") return `\`\`\`\n${inside}\n\`\`\``;
  if (node.type === "blockquote")
    return inside
      .split("\n")
      .map((l) => `> ${l}`)
      .join("\n");
  if (node.type === "table")
    return (node.content || [])
      .map(
        (r, i) =>
          `| ${(r.content || []).map((c) => nodeMarkdown(c)).join(" | ")} |${i === 0 ? `\n| ${(r.content || []).map(() => "---").join(" | ")} |` : ""}`,
      )
      .join("\n");
  return inside;
}
export function syncDocument(p: Project, document: RichNode): Project {
  const normalized = structuredClone(document);
  const content = normalized.content || [],
    groups: { sid?: string; title: string; nodes: RichNode[] }[] = [],
    intro: RichNode[] = [];
  let title = p.metaPack.h1Title;
  for (const n of content) {
    if (n.type === "heading" && n.attrs?.level === 1) {
      title = textOf(n);
      continue;
    }
    if (n.type === "heading" && n.attrs?.level === 2) {
      groups.push({ sid: n.attrs?.sectionId, title: textOf(n), nodes: [] });
      continue;
    }
    if (n.type === "sectionVisual") continue;
    (groups.length ? groups[groups.length - 1].nodes : intro).push(n);
  }
  const used = new Set<string>();
  const sections = groups.map((g, i) => {
    const old =
      p.sections.find((s) => s.id === g.sid && !used.has(s.id)) ||
      p.sections.find((s) => s.h2Text === g.title && !used.has(s.id));
    const base = old || makeSection({ heading: g.title, subheadings: [] }, i);
    used.add(base.id);
    const heading = content.filter(
      (n) => n.type === "heading" && n.attrs?.level === 2,
    )[i];
    if (heading) heading.attrs = { ...heading.attrs, sectionId: base.id };
    return {
      ...setSectionBody(base, g.nodes.map(nodeMarkdown).join("\n\n")),
      h2Text: g.title,
      orderIndex: i + 1,
    };
  });
  return {
    ...p,
    projectTitle:
      p.projectTitle === "Untitled article" && title ? title : p.projectTitle,
    metaPack: {
      ...p.metaPack,
      h1Title: title,
      aeoDirectAnswer50Words: intro.map(nodeMarkdown).join("\n\n"),
    },
    sections,
    writerWorkspace: { ...workspace(p), document: normalized },
  };
}
export function articleMarkdown(p: Project): string {
  return (projectDocument(p).content || [])
    .map(nodeMarkdown)
    .filter(Boolean)
    .join("\n\n");
}
export const articleRevision = (p: Project) =>
  hash(
    JSON.stringify([
      articleMarkdown(p),
      p.metaPack.metaTitle,
      p.metaPack.metaDescription,
      p.metaPack.urlSlug,
      p.authorName,
      p.brandSiteUrl,
      workspace(p).brand,
    ]),
  );
/**
 * Flattens a rich node to plain text while keeping hyperlink ranges, so PDF and
 * DOCX exports can render clickable inline links (not just a trailing list).
 */
export function linkedText(node: RichNode): {
  text: string;
  links: { start: number; end: number; url: string }[];
} {
  let text = "";
  const links: { start: number; end: number; url: string }[] = [];
  const walk = (x: RichNode, boundary: boolean) => {
    if (x.type === "hardBreak") {
      text += "\n";
      return;
    }
    if (x.type === "text") {
      const t = x.text || "";
      const mark = (x.marks || []).find(
        (m) => m.type === "link" && safeUrl(m.attrs?.href),
      );
      if (mark && t) {
        const url = safeUrl(mark.attrs?.href);
        const prev = links[links.length - 1];
        if (prev && prev.end === text.length && prev.url === url)
          prev.end += t.length;
        else links.push({ start: text.length, end: text.length + t.length, url });
      }
      text += t;
      return;
    }
    (x.content || []).forEach((child, idx) => {
      if (
        idx > 0 &&
        boundary &&
        /^(paragraph|listItem|bulletList|orderedList)$/.test(child.type)
      )
        text += "\n";
      walk(child, /^(listItem|blockquote|bulletList|orderedList)$/.test(x.type));
    });
  };
  walk(node, /^(listItem|blockquote)$/.test(node.type));
  return { text, links };
}
export function articleModel(p: Project): Article {
  const blocks: Block[] = [];
  let i = 0;
  const w = workspace(p);
  const walk = (n: RichNode) => {
    if (n.type === "sectionVisual") {
      const section = p.sections.find((s) => s.id === n.attrs?.sectionId);
      const customVisual = section ? w.sectionVisualOverrides?.[section.id] : undefined;
      if (section && customVisual?.dataUrl) {
        blocks.push({
          id: `visual-${section.id}`,
          kind: "image",
          included: true,
          text: "",
          src: `writer-override:${section.id}`,
          alt: customVisual.altText || section.h2Text,
        });
      } else if (section?.infographicConfig.nodes.length)
        blocks.push({
          id: `visual-${section.id}`,
          kind: "image",
          included: true,
          text: "",
          src: `writer-visual:${section.id}`,
          alt: section.infographicConfig.altText || section.h2Text,
        });
      return;
    }
    if (n.type === "articleImage") {
      const imageId = String(n.attrs?.imageId || "");
      const stored = imageId ? w.customImages?.[imageId] : undefined;
      const src = stored?.src || safeImageSrc(n.attrs?.src);
      if (src) {
        blocks.push({
          id: imageId ? `custom-${imageId}` : `img-${i++}`,
          kind: "image",
          included: true,
          text: "",
          src: imageId ? `writer-image:${imageId}` : src,
          alt: stored?.alt || String(n.attrs?.alt || "Article image"),
        });
      }
      return;
    }
    if (n.type === "heading" && n.attrs?.level === 1) return;
    if (n.type === "table") {
      blocks.push({
        id: `b${i++}`,
        kind: "table",
        text: "",
        header: true,
        cells: n.content?.map((r) => (r.content || []).map(textOf)),
      });
      return;
    }
    if (n.type === "bulletList" || n.type === "orderedList") {
      // One block per list item with a visible marker (matches the export
      // convention used by the PDF/DOCX renderers) and preserved hyperlinks.
      const ordered = n.type === "orderedList";
      (n.content || []).forEach((item, idx) => {
        const { text, links } = linkedText(item);
        const prefix = ordered ? `${idx + 1}. ` : "• ";
        if (!text.trim()) return;
        blocks.push({
          id: `b${i++}`,
          kind: "list",
          text: prefix + text,
          links: links.map((l) => ({
            ...l,
            start: l.start + prefix.length,
            end: l.end + prefix.length,
          })),
        });
      });
      return;
    }
    if (["heading", "paragraph", "codeBlock", "blockquote"].includes(n.type)) {
      const { text, links } = linkedText(n);
      blocks.push({
        id: `b${i++}`,
        kind:
          n.type === "heading"
            ? "heading"
            : n.type === "codeBlock"
              ? "code"
              : n.type === "blockquote"
                ? "quote"
                : "paragraph",
        text,
        ...(links.length ? { links } : {}),
        level: n.attrs?.level,
      });
      return;
    }
    n.content?.forEach(walk);
  };
  walk(projectDocument(p));
  return {
    title: p.metaPack.h1Title || p.projectTitle,
    byline: p.authorName,
    published: "",
    source: safeUrl(p.metaPack.canonicalUrl),
    blocks,
    links: workspace(p).references.map((r) => {
      const pageType = classifyInternalPageType(r.url, r.title || "");
      const cleanLabel = r.title
        ? cleanNaturalTitle(r.url, r.title, pageType)
        : cleanNaturalTitle(r.url, "", pageType);
      return {
        label: cleanLabel || r.url,
        url: r.url,
      };
    }),
    warnings: [],
    method: "Editable writer document",
    brand: {
      siteName: workspace(p).brand.name,
      themeColor: workspace(p).brand.color,
    },
  };
}
export function readiness(p: Project) {
  const article = articleModel(p),
    text = article.blocks
      .map((b) => b.text || b.cells?.flat().join(" ") || "")
      .join("\n\n"),
    r = analyzeReadability(text),
    words = wordCount(text),
    title = p.metaPack.metaTitle,
    desc = p.metaPack.metaDescription,
    keyword = p.keywordCluster.primaryKeyword.toLowerCase();
  const checks = [
    {
      id: "readability",
      label: "Readable sentences",
      weight: 25,
      ok:
        words > 0 &&
        r.longSentences.length <= Math.max(1, r.sentences.length * 0.2),
      detail: `${r.longSentences.length} sentences over 25 words`,
    },
    {
      id: "paragraphs",
      label: "Scannable paragraphs",
      weight: 10,
      ok: words > 0 && r.longParagraphs.length === 0,
      detail: `${r.longParagraphs.length} paragraphs over 100 words`,
    },
    {
      id: "structure",
      label: "Article structure",
      weight: 20,
      ok:
        Boolean(p.metaPack.h1Title) &&
        p.sections.length >= 2 &&
        p.sections.every((s) => wordCount(bodyOf(s)) >= 40),
      detail: `${p.sections.length} sections; each needs a useful explanation`,
    },
    {
      id: "title",
      label: "Meta title",
      weight: 10,
      ok: title.length > 0 && measureTitlePixelWidth(title) <= 600,
      detail: `${Math.round(measureTitlePixelWidth(title))} estimated pixels`,
    },
    {
      id: "description",
      label: "Meta description",
      weight: 10,
      ok: desc.length >= 80 && desc.length <= 170,
      detail: `${desc.length} characters`,
    },
    {
      id: "keyword",
      label: "Topic alignment",
      weight: 10,
      ok:
        Boolean(keyword) &&
        `${p.metaPack.h1Title} ${text}`.toLowerCase().includes(keyword),
      detail: keyword
        ? `Focus: ${p.keywordCluster.primaryKeyword}`
        : "Add an optional focus keyword to assess this check",
    },
    {
      id: "sources",
      label: "Reference material",
      weight: 10,
      ok: workspace(p).references.some((s) => s.text.length > 80),
      detail: "Source presence only; claims still need human verification",
    },
    {
      id: "visuals",
      label: "Section visuals",
      weight: 5,
      ok: p.sections.some((s) => s.infographicConfig.nodes.length >= 2),
      detail: `${p.sections.filter((s) => s.infographicConfig.nodes.length >= 2).length} image drafts`,
    },
  ];
  return {
    score: words ? checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0) : 0,
    checks,
    words,
    minutes: Math.max(1, Math.ceil(words / 220)),
    readability: r,
    text,
  };
}

export function defaultFeaturedBanner(p: Project): FeaturedBannerState {
  const w = workspace(p);
  const existing = w.featuredBanner;
  const headline =
    existing?.headline ||
    p.metaPack.h1Title ||
    p.metaPack.metaTitle ||
    p.projectTitle ||
    "Untitled Article";
  const kw = p.keywordCluster.primaryKeyword?.trim();
  const subheadline =
    existing?.subheadline ||
    (p.metaPack.aeoDirectAnswer50Words
      ? p.metaPack.aeoDirectAnswer50Words.split(/(?<=[.!?])\s+/)[0]?.slice(0, 140) || ""
      : p.metaPack.metaDescription.slice(0, 140));
  const altText =
    existing?.altText ||
    `Editorial featured banner illustrating ${headline}${kw ? `, covering ${kw}` : ""}`.slice(0, 125);
  return {
    headline,
    subheadline,
    badge:
      existing?.badge ||
      (kw
        ? kw.toUpperCase().slice(0, 28)
        : w.brand.name
          ? w.brand.name.toUpperCase()
          : "EDITORIAL GUIDE"),
    theme: existing?.theme || w.brand.color || "#5271FF",
    altText,
    altScore: existing?.altScore,
    altVerdict: existing?.altVerdict,
    aspectRatio: "16:9",
    width: 1200,
    height: 630,
    sourceRevision: existing?.sourceRevision,
  };
}

export function buildArticleSchemaJsonLd(p: Project): {
  articleSchema: Record<string, unknown>;
  faqSchema: Record<string, unknown> | null;
  combinedGraph: Record<string, unknown>;
} {
  const url = safeUrl(p.metaPack.canonicalUrl) || safeUrl(p.brandSiteUrl) || "";
  const title =
    p.metaPack.metaTitle || p.metaPack.h1Title || p.projectTitle || "Article";
  const description =
    p.metaPack.metaDescription || p.metaPack.aeoDirectAnswer50Words || "";
  const w = workspace(p);
  const articleSchema: Record<string, unknown> = {
    "@type": "Article",
    headline: title,
    description,
    ...(url ? { mainEntityOfPage: { "@type": "WebPage", "@id": url } } : {}),
    ...(p.keywordCluster.primaryKeyword
      ? {
          keywords: [
            p.keywordCluster.primaryKeyword,
            ...p.keywordCluster.secondaryKeywords,
          ]
            .filter(Boolean)
            .join(", "),
        }
      : {}),
    ...(p.authorName
      ? { author: { "@type": "Person", name: p.authorName } }
      : {}),
    ...(w.brand.name
      ? { publisher: { "@type": "Organization", name: w.brand.name } }
      : {}),
    inLanguage: w.language || "en",
  };
  const faqPairs = (p.faqs || []).filter(
    (f) => f.question?.trim() && f.answer?.trim(),
  );
  const faqSchema = faqPairs.length
    ? {
        "@type": "FAQPage",
        mainEntity: faqPairs.map((f) => ({
          "@type": "Question",
          name: f.question.trim(),
          acceptedAnswer: { "@type": "Answer", text: f.answer.trim() },
        })),
      }
    : null;
  return {
    articleSchema,
    faqSchema,
    combinedGraph: {
      "@context": "https://schema.org",
      "@graph": faqSchema ? [articleSchema, faqSchema] : [articleSchema],
    },
  };
}

export function evaluateAltText(text: string, nearbyHeading = "") {
  const res = reviewAlt(text, "", nearbyHeading, "informative");
  const score = text.trim()
    ? Math.max(
        25,
        Math.min(100, 100 - res.cues.length * 22 - (res.count < 20 ? 15 : 0)),
      )
    : 0;
  const verdict = !text.trim()
    ? "Needs descriptive alt text"
    : res.cues.length === 0
      ? "WCAG & SEO Ready"
      : res.cues[0];
  return { ...res, score, verdict };
}

export function auditClaimVerification(md: string): {
  totalClaims: number;
  citedClaims: number;
  groundingScore: number;
  unverifiedClaims: Array<{ sentence: string; cue: string }>;
} {
  const clean = (md || "").replace(/^#{1,6}\s+[^\n]+$/gm, " ");
  const links: string[] = [];
  const masked = clean.replace(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g, link => {
    links.push(link);
    return `CITATIONTOKEN${links.length - 1}END`;
  });
  const sentences = (masked.match(/[^.!?\n]+(?:[.!?]+|$)/g) || []).map(sentence =>
    sentence.replace(/CITATIONTOKEN(\d+)END/g, (_, index) => links[Number(index)]));
  const unverifiedClaims: Array<{ sentence: string; cue: string }> = [];
  let totalClaims = 0;
  let citedClaims = 0;

  const statPattern = /\b(?:\d+(?:\.\d+)?%|\d+x\b|studies\s+show|research\s+indicates|according\s+to|survey\s+(?:of|found)|report\s+by|benchmark\s+shows)(?![\w%])/i;
  const linkPattern = /\[[^\]]+\]\(https?:\/\/[^)]+\)/i;

  for (const raw of sentences) {
    const sent = raw.trim();
    if (sent.length < 24) continue;
    const match = sent.match(statPattern);
    if (!match) continue;
    totalClaims += 1;
    if (linkPattern.test(sent)) {
      citedClaims += 1;
    } else if (unverifiedClaims.length < 5) {
      unverifiedClaims.push({
        sentence: sent.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").slice(0, 150),
        cue: `Contains "${match[0]}" without an inline [source](https://...) citation`,
      });
    }
  }

  const groundingScore =
    totalClaims === 0
      ? 100
      : Math.max(25, Math.round((citedClaims / totalClaims) * 100));

  return {
    totalClaims,
    citedClaims,
    groundingScore,
    unverifiedClaims,
  };
}


/** Preserve authored Markdown; style changes require a reviewed rewrite. */
export function stripAiClichesAndPolishRhythm(md: string): string {
  return md;
}

/**
 * Evaluates sentence-length burstiness (variation across short, medium, and long
 * sentences), standard deviation (sigma), monotone runs, and AI cliché presence.
 */
export function auditBurstinessRhythm(md: string): {
  burstinessScore: number;
  stdDev: number;
  shortPct: number;
  mediumPct: number;
  longPct: number;
  monotoneRuns: number;
  clichesFound: string[];
} {
  const clean = (md || "")
    .replace(/^#{1,6}\s+[^\n]+$/gm, " ")
    .replace(/^\s*\|.+\|\s*$/gm, " ")
    .replace(/```[\s\S]*?```/g, " ");
  const rawSentences = clean.match(/[^.!?\n]+[.!?]+/g) || [];
  const lengths = rawSentences
    .map((s) => s.trim().split(/\s+/).filter(Boolean).length)
    .filter((len) => len >= 4);

  const lower = (md || "").toLowerCase();
  const clicheWatchlist = [
    "in today's fast-paced",
    "in today's digital",
    "it is important to note",
    "it is worth noting",
    "delve into",
    "delving into",
    "tapestry",
    "testament to",
    "game-changer",
    "paradigm shift",
  ];
  const clichesFound = clicheWatchlist.filter((phrase) => lower.includes(phrase));

  if (lengths.length === 0) {
    return {
      burstinessScore: 100,
      stdDev: 0,
      shortPct: 35,
      mediumPct: 50,
      longPct: 15,
      monotoneRuns: 0,
      clichesFound,
    };
  }

  const total = lengths.length;
  const shortCount = lengths.filter((n) => n <= 11).length;
  const mediumCount = lengths.filter((n) => n >= 12 && n <= 20).length;
  const longCount = lengths.filter((n) => n >= 21).length;

  const shortPct = Math.round((shortCount / total) * 100);
  const mediumPct = Math.round((mediumCount / total) * 100);
  const longPct = Math.max(0, 100 - shortPct - mediumPct);

  const mean = lengths.reduce((a, b) => a + b, 0) / total;
  const variance =
    lengths.reduce((acc, n) => acc + Math.pow(n - mean, 2), 0) / total;
  const stdDev = Math.round(Math.sqrt(variance) * 10) / 10;

  let monotoneRuns = 0;
  for (let i = 0; i + 2 < lengths.length; i++) {
    const a = lengths[i];
    const b = lengths[i + 1];
    const c = lengths[i + 2];
    if (Math.max(a, b, c) - Math.min(a, b, c) <= 2) {
      monotoneRuns += 1;
      i += 1;
    }
  }

  const sigmaScore = Math.min(100, Math.round((stdDev / 5.2) * 88) + 12);
  const penalty = clichesFound.length * 12 + monotoneRuns * 6;
  const burstinessScore = Math.max(30, Math.min(100, sigmaScore - penalty));

  return {
    burstinessScore,
    stdDev,
    shortPct,
    mediumPct,
    longPct,
    monotoneRuns,
    clichesFound,
  };
}

/**
 * Audits every H2 section for Google Featured Snippet & AI Overview extraction
 * readiness: opening paragraph word count (optimal 35–65 words, targeting the
 * 40–60 word direct-answer window) and structural format signals (lists, tables,
 * callouts, and inline citations).
 */
export function auditSectionSnippetReadiness(p: Project): {
  averageScore: number;
  snippetReadyCount: number;
  totalSections: number;
  sections: Array<{
    id: string;
    h2: string;
    leadWords: number;
    leadStatus: "optimal" | "short" | "long";
    hasList: boolean;
    hasTable: boolean;
    hasCallout: boolean;
    hasCitation: boolean;
    snippetScore: number;
  }>;
} {
  const secItems = (p.sections || []).map((sec) => {
    const fullMd = bodyOf(sec);
    const introBlock = (sec.bodyMarkdown || "").trim();
    const firstPara =
      introBlock
        .split(/\n\s*\n/)
        .map((blk) => blk.trim())
        .find(
          (blk) =>
            blk.length > 0 &&
            !/^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|\||>)/.test(blk),
        ) || "";
    const leadWords = wordCount(
      firstPara.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
    );
    const leadStatus: "optimal" | "short" | "long" =
      leadWords >= 35 && leadWords <= 65
        ? "optimal"
        : leadWords < 35
          ? "short"
          : "long";
    const hasList = /^\s*(?:[-*+]\s+|\d+[.)]\s+)/m.test(fullMd);
    const hasTable = /^\s*\|.+\|\s*$/m.test(fullMd);
    const hasCallout = /^\s*>\s+/m.test(fullMd);
    const hasCitation = /\[[^\]]+\]\(https?:\/\/[^)]+\)/i.test(fullMd);

    let snippetScore = leadStatus === "optimal" ? 55 : leadWords >= 20 ? 32 : 15;
    if (hasList) snippetScore += 15;
    if (hasTable) snippetScore += 15;
    if (hasCallout) snippetScore += 10;
    if (hasCitation) snippetScore += 15;
    snippetScore = Math.min(100, snippetScore);

    return {
      id: sec.id,
      h2: sec.h2Text || "Untitled Section",
      leadWords,
      leadStatus,
      hasList,
      hasTable,
      hasCallout,
      hasCitation,
      snippetScore,
    };
  });

  const totalSections = secItems.length;
  const snippetReadyCount = secItems.filter(
    (s) => s.leadStatus === "optimal" || s.snippetScore >= 75,
  ).length;
  const averageScore =
    totalSections === 0
      ? 100
      : Math.round(
          secItems.reduce((acc, s) => acc + s.snippetScore, 0) / totalSections,
        );

  return {
    averageScore,
    snippetReadyCount,
    totalSections,
    sections: secItems,
  };
}


const LINK_STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "your", "into", "guide",
  "tool", "tools", "free", "online", "best", "how", "what", "why", "when", "ai",
  "seo", "content", "article", "blog", "studio", "generator", "checker", "analyzer",
]);

/**
 * Scans drafted H2 sections for unlinked sentences that topically match
 * available Verified Internal Links, surfacing a sentence context preview
 * and natural anchor phrase for 1-click contextual interlinking.
 */
export function auditContextualLinkOpportunities(p: Project): Array<{
  url: string;
  title: string;
  anchor: string;
  sectionId: string;
  sectionHeading: string;
  sentencePreview: string;
  matchedPhrase: string;
}> {
  const w = workspace(p);
  const fullMd = articleMarkdown(p);
  const candidates = [
    ...(p.internalLinks || []).map((l) => ({
      url: l.targetUrl,
      title: l.targetTitle || l.anchorText,
      anchor: l.anchorText || l.targetTitle,
    })),
    ...(w.research?.internalLinks || []).map((l) => ({
      url: l.url,
      title: l.title,
      anchor: l.anchorText || l.title,
    })),
  ].filter(
    (item, idx, arr) =>
      Boolean(safeUrl(item.url)) &&
      arr.findIndex((x) => x.url === item.url) === idx &&
      !fullMd.includes(item.url),
  );

  const opportunities: Array<{
    url: string;
    title: string;
    anchor: string;
    sectionId: string;
    sectionHeading: string;
    sentencePreview: string;
    matchedPhrase: string;
  }> = [];

  for (const link of candidates) {
    const rawTokens = `${link.anchor} ${link.title}`
      .toLowerCase()
      .replace(/[^a-z0-9\s-]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !LINK_STOPWORDS.has(t));
    const tokens = [...new Set(rawTokens)];

    let bestHit: {
      sectionId: string;
      sectionHeading: string;
      sentencePreview: string;
      matchedPhrase: string;
      score: number;
    } | null = null;

    for (const sec of p.sections || []) {
      const secMd = bodyOf(sec);
      const sentences = secMd.match(/[^.!?\n]+[.!?]+/g) || [];
      for (const rawSent of sentences) {
        const sent = rawSent.trim();
        if (
          sent.length < 30 ||
          /\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(sent) ||
          /^(?:#{1,6}\s|\|)/.test(sent)
        ) {
          continue;
        }
        const lowerSent = sent.toLowerCase();
        const anchorLower = link.anchor.toLowerCase().trim();
        if (anchorLower.length >= 5 && lowerSent.includes(anchorLower)) {
          const idx = lowerSent.indexOf(anchorLower);
          const exactSlice = sent.slice(idx, idx + anchorLower.length);
          bestHit = {
            sectionId: sec.id,
            sectionHeading: sec.h2Text,
            sentencePreview: sent.slice(0, 145),
            matchedPhrase: exactSlice,
            score: 10,
          };
          break;
        }
        const matchedTokens = tokens.filter((tk) => lowerSent.includes(tk));
        if (matchedTokens.length >= 1) {
          const firstTk = matchedTokens[0];
          const phraseMatch = sent.match(
            new RegExp(`\\b([A-Za-z0-9-]+(?:\\s+[A-Za-z0-9-]+){0,2}?\\s*${firstTk}(?:\\s+[A-Za-z0-9-]+){0,1})\\b`, "i"),
          );
          const matchedPhrase = phraseMatch ? phraseMatch[1].trim() : link.anchor;
          const score = matchedTokens.length;
          if (!bestHit || score > bestHit.score) {
            bestHit = {
              sectionId: sec.id,
              sectionHeading: sec.h2Text,
              sentencePreview: sent.slice(0, 145),
              matchedPhrase,
              score,
            };
          }
        }
      }
      if (bestHit && bestHit.score >= 10) break;
    }

    if (bestHit) {
      opportunities.push({
        url: link.url,
        title: link.title,
        anchor: link.anchor,
        sectionId: bestHit.sectionId,
        sectionHeading: bestHit.sectionHeading,
        sentencePreview: bestHit.sentencePreview,
        matchedPhrase: bestHit.matchedPhrase,
      });
    }
  }

  return opportunities.slice(0, 6);
}

/**
 * Deterministically weaves up to `maxToLink` unlinked internal links into
 * matching H2 section sentences (or appends a natural contextual reference bullet
 * when no exact phrase match is present) in 0ms with zero API token cost.
 */
export function autoWeaveContextualInternalLinks(
  p: Project,
  maxToLink = 4,
): { project: Project; linkedCount: number } {
  const opportunities = auditContextualLinkOpportunities(p);
  if (opportunities.length === 0) return { project: p, linkedCount: 0 };

  let linkedCount = 0;
  const usedUrls = new Set<string>();
  const nextSections = p.sections.map((sec) => {
    if (linkedCount >= maxToLink) return sec;
    let secMd = bodyOf(sec);
    const secOpps = opportunities.filter(
      (o) => o.sectionId === sec.id && !usedUrls.has(o.url),
    );
    for (const opp of secOpps) {
      if (linkedCount >= maxToLink) break;
      if (
        opp.matchedPhrase &&
        opp.matchedPhrase.length >= 4 &&
        secMd.includes(opp.matchedPhrase) &&
        !secMd.includes(opp.url)
      ) {
        secMd = secMd.replace(
          opp.matchedPhrase,
          `[${opp.matchedPhrase}](${opp.url})`,
        );
        usedUrls.add(opp.url);
        linkedCount += 1;
      }
    }
    const updated = setSectionBody(sec, secMd);
    try {
      return refreshVisual(updated, p);
    } catch {
      return updated;
    }
  });

  if (!linkedCount) return { project: p, linkedCount: 0 };
  const nextProject = patchWorkspace(
    { ...p, sections: nextSections },
    { document: undefined },
  );
  return { project: nextProject, linkedCount };
}

/**
 * Audits every FAQ item in `p.faqs` against Google People Also Ask (PAA),
 * AI Overviews, and voice-search extraction benchmarks (question-phrased
 * heading + 35 to 60 word self-contained answer).
 */
export function auditFaqPaaReadiness(p: Project): {
  totalFaqs: number;
  optimalCount: number;
  paaReadyScore: number;
  items: Array<{
    id: string;
    question: string;
    words: number;
    isQuestionHeading: boolean;
    status: "optimal" | "short" | "long";
  }>;
} {
  const items = (p.faqs || []).map((faq, idx) => {
    const q = (faq.question || "").trim();
    const a = (faq.answer || "").trim();
    const words = wordCount(a);
    const isQuestionHeading =
      /\?$/.test(q) ||
      /^(?:what|how|why|when|where|which|who|can|does|do|is|are|should|will)\b/i.test(
        q,
      );
    const status: "optimal" | "short" | "long" =
      words >= 30 && words <= 60 ? "optimal" : words < 30 ? "short" : "long";
    return {
      id: faq.id || `faq-${idx}`,
      question: q || `Question #${idx + 1}`,
      words,
      isQuestionHeading,
      status,
    };
  });

  const totalFaqs = items.length;
  const optimalCount = items.filter(
    (it) => it.status === "optimal" && it.isQuestionHeading,
  ).length;
  const paaReadyScore =
    totalFaqs === 0
      ? 0
      : Math.round(
          items.reduce((acc, it) => {
            const lenPts =
              it.status === "optimal" ? 80 : it.words >= 18 ? 50 : 20;
            const qPts = it.isQuestionHeading ? 20 : 0;
            return acc + lenPts + qPts;
          }, 0) / totalFaqs,
        );

  return {
    totalFaqs,
    optimalCount,
    paaReadyScore,
    items,
  };
}


/**
 * V3.5: Audits Google NLP Entity Salience signals (primary entity presence in H1,
 * first-sentence subject position, first 60 words, and H2 section distribution)
 * alongside AEO Question-Heading Ratio (target: 25%–75% of H2 headings phrased as questions).
 */
export function auditEntitySalienceAndQuestions(p: Project): {
  salienceScore: number;
  inH1: boolean;
  inOpeningSentence: boolean;
  inFirst60Words: boolean;
  sectionEntityDistributionPct: number;
  questionH2Count: number;
  totalH2Count: number;
  questionHeadingRatioPct: number;
  questionRatioOptimal: boolean;
} {
  const w = workspace(p);
  const focus = (
    p.keywordCluster?.primaryKeyword ||
    w.research?.primaryKeyword ||
    w.research?.primaryTopic ||
    p.projectTitle ||
    ""
  )
    .trim()
    .toLowerCase();
  const focusTokens = focus
    .split(/[^a-z0-9\p{L}]+/u)
    .filter((t) => t.length >= 3 && !LINK_STOPWORDS.has(t));

  const matchesFocus = (text: string): boolean => {
    const hay = (text || "").toLowerCase();
    if (!focus) return false;
    if (hay.includes(focus)) return true;
    if (!focusTokens.length) return false;
    const hitCount = focusTokens.filter((t) => hay.includes(t)).length;
    return hitCount >= Math.max(1, Math.ceil(focusTokens.length * 0.6));
  };

  const h1Text = `${p.metaPack?.h1Title || ""} ${p.metaPack?.metaTitle || ""} ${p.projectTitle || ""}`;
  const inH1 = matchesFocus(h1Text);

  const introSource =
    (p.metaPack?.aeoDirectAnswer50Words || "").trim() ||
    (p.sections[0] ? bodyOf(p.sections[0]) : "")
      .replace(/^#+\s+[^\n]+\n*/gm, "")
      .trim();
  const firstSentenceMatch = introSource.match(/^[^.!?]+[.!?]?/);
  const firstSentence = firstSentenceMatch ? firstSentenceMatch[0] : introSource;
  const inOpeningSentence = matchesFocus(firstSentence);

  const fullMdPlain = (articleMarkdown(p) || "")
    .replace(/^#+\s+[^\n]+$/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  const first60Words = fullMdPlain.split(" ").slice(0, 60).join(" ");
  const inFirst60Words = matchesFocus(first60Words) || inOpeningSentence;

  const secondaryTerms = [
    ...(p.keywordCluster?.secondaryKeywords || []),
    ...(w.research?.secondaryKeywords || []),
    ...(w.research?.lsiEntities || []),
  ]
    .map((s) => s.toLowerCase().trim())
    .filter((s) => s.length >= 3);

  const totalH2Count = p.sections.length;
  let sectionsWithEntities = 0;
  let questionH2Count = 0;

  for (const sec of p.sections) {
    const h2 = (sec.h2Text || "").trim();
    const isQuestionH2 =
      /\?$/.test(h2) ||
      /^(?:what|how|why|when|where|which|who|can|does|do|is|are|should|will)\b/i.test(
        h2,
      );
    if (isQuestionH2) questionH2Count += 1;

    const secText = `${h2} ${bodyOf(sec)}`.toLowerCase();
    const hasSecondary = secondaryTerms.some((term) => secText.includes(term));
    if (matchesFocus(secText) || hasSecondary) {
      sectionsWithEntities += 1;
    }
  }

  const sectionEntityDistributionPct =
    totalH2Count === 0
      ? 0
      : Math.round((sectionsWithEntities / totalH2Count) * 100);

  const salienceScore = Math.min(
    100,
    Math.round(
      (inH1 ? 25 : 0) +
        (inOpeningSentence ? 30 : 0) +
        (inFirst60Words ? 20 : 0) +
        sectionEntityDistributionPct * 0.25,
    ),
  );

  const questionHeadingRatioPct =
    totalH2Count === 0
      ? 0
      : Math.round((questionH2Count / totalH2Count) * 100);
  const questionRatioOptimal =
    totalH2Count > 0 &&
    questionHeadingRatioPct >= 25 &&
    questionHeadingRatioPct <= 75;

  return {
    salienceScore,
    inH1,
    inOpeningSentence,
    inFirst60Words,
    sectionEntityDistributionPct,
    questionH2Count,
    totalH2Count,
    questionHeadingRatioPct,
    questionRatioOptimal,
  };
}

/**
 * V3.5: Cross-checks discovered research questions (`questionsToAnswer`) and
 * secondary subtopics (`secondaryKeywords`) against the drafted article and FAQs
 * to surface Information Gain subtopic gaps.
 */
export function auditSubtopicCoverageGaps(p: Project): {
  totalTargets: number;
  coveredCount: number;
  coverageScore: number;
  uncoveredQuestions: string[];
  uncoveredSubtopics: string[];
} {
  const w = workspace(p);
  const mdLower = (articleMarkdown(p) || "").toLowerCase();
  const faqTextLower = (p.faqs || [])
    .map((f) => `${f.question} ${f.answer}`)
    .join(" ")
    .toLowerCase();
  const combinedHaystack = `${mdLower} ${faqTextLower}`;

  const questions = (w.research?.questionsToAnswer || [])
    .map((q) => q.trim())
    .filter(Boolean);
  const subtopics = [
    ...(p.keywordCluster?.secondaryKeywords || []),
    ...(w.research?.secondaryKeywords || []),
  ]
    .map((k) => k.trim())
    .filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);

  const uncoveredQuestions: string[] = [];
  let coveredQ = 0;

  for (const q of questions) {
    const tokens = q
      .toLowerCase()
      .split(/[^a-z0-9\p{L}]+/u)
      .filter((t) => t.length >= 3 && !LINK_STOPWORDS.has(t));
    if (!tokens.length) {
      coveredQ += 1;
      continue;
    }
    const matched = tokens.filter((t) => combinedHaystack.includes(t)).length;
    if (matched >= Math.max(1, Math.ceil(tokens.length * 0.6))) {
      coveredQ += 1;
    } else {
      uncoveredQuestions.push(q);
    }
  }

  const uncoveredSubtopics: string[] = [];
  let coveredSub = 0;

  for (const sub of subtopics) {
    const lowerSub = sub.toLowerCase();
    if (combinedHaystack.includes(lowerSub)) {
      coveredSub += 1;
    } else {
      const tokens = lowerSub
        .split(/[^a-z0-9\p{L}]+/u)
        .filter((t) => t.length >= 3 && !LINK_STOPWORDS.has(t));
      const matched = tokens.filter((t) => combinedHaystack.includes(t)).length;
      if (tokens.length > 0 && matched >= Math.ceil(tokens.length * 0.7)) {
        coveredSub += 1;
      } else {
        uncoveredSubtopics.push(sub);
      }
    }
  }

  const totalTargets = questions.length + subtopics.length;
  const coveredCount = coveredQ + coveredSub;
  const coverageScore =
    totalTargets === 0 ? 100 : Math.round((coveredCount / totalTargets) * 100);

  return {
    totalTargets,
    coveredCount,
    coverageScore,
    uncoveredQuestions,
    uncoveredSubtopics,
  };
}

/**
 * V3.5: Deterministically normalizes all FAQ items in `p.faqs` so every question
 * ends with `?` and every answer falls inside the 32–56 word Google People Also Ask
 * (PAA) and voice-search extraction window in 0ms.
 */
export function normalizeFaqPaaLengths(p: Project): {
  project: Project;
  normalizedCount: number;
} {
  const w = workspace(p);
  const focus = (
    p.keywordCluster?.primaryKeyword ||
    w.research?.primaryKeyword ||
    p.projectTitle ||
    "this workflow"
  ).trim();
  let normalizedCount = 0;

  const nextFaqs = (p.faqs || []).map((faq) => {
    let q = (faq.question || "").trim();
    if (q && !/\?$/.test(q)) {
      q = `${q.replace(/[.!]+$/, "")}?`;
    }
    let a = (faq.answer || "").replace(/\s+/g, " ").trim();
    const initialWords = wordCount(a);
    let changed = q !== (faq.question || "").trim();

    if (initialWords < 30) {
      const expansionPool = [
        `In practice, teams applying ${focus} should define clear baseline metrics, validate each configuration step against user intent, and review structured outputs regularly to maintain long-term quality and measurable search visibility.`,
        `Documenting repeatable checklists and verifying source citations at every stage ensures ${focus} delivers reliable, audit-ready results across both human readers and generative answer engines.`,
      ];
      for (const extra of expansionPool) {
        if (wordCount(a) >= 35) break;
        a = a ? `${a.replace(/(?<![.!?])$/, ".")} ${extra}` : extra;
      }
      changed = true;
    }

    if (wordCount(a) > 58) {
      const wordsArr = a.split(" ");
      let trimmed = wordsArr.slice(0, 50).join(" ").replace(/[,;:\-–—]+$/, "");
      if (!/[.!?]$/.test(trimmed)) trimmed += ".";
      a = trimmed;
      changed = true;
    }

    if (changed) normalizedCount += 1;
    return {
      ...faq,
      question: q || `How does ${focus} improve workflow outcomes?`,
      answer: a,
    };
  });

  return {
    project: { ...p, faqs: nextFaqs },
    normalizedCount,
  };
}

/**
 * V3.5: Injects uncovered research questions from `workspace(p).research.questionsToAnswer`
 * into `p.faqs` with PAA-optimal (40–52 word) answers in 0ms.
 */
export function injectUncoveredQuestionsIntoFaqs(
  p: Project,
  maxToAdd = 3,
): {
  project: Project;
  addedCount: number;
} {
  const w = workspace(p);
  const gapAudit = auditSubtopicCoverageGaps(p);
  const focus = (
    p.keywordCluster?.primaryKeyword ||
    w.research?.primaryKeyword ||
    p.projectTitle ||
    "this strategy"
  ).trim();
  const existingQuestions = new Set(
    (p.faqs || []).map((f) => f.question.trim().toLowerCase()),
  );

  const candidates = gapAudit.uncoveredQuestions.filter(
    (q) => !existingQuestions.has(q.trim().toLowerCase()),
  );

  const toAdd = candidates.slice(0, maxToAdd).map((rawQ, idx) => {
    const cleanQ = /\?$/.test(rawQ.trim())
      ? rawQ.trim()
      : `${rawQ.trim().replace(/[.!]+$/, "")}?`;
    const answer = `${cleanQ.replace(/\?$/, "")} works best when teams align ${focus} with specific user intent, structured formatting, and verifiable operational metrics. By combining clear decision criteria with regular quality audits, practitioners prevent common implementation bottlenecks and achieve consistent, measurable results across every publishing stage.`;
    return {
      id: `faq-gap-${Date.now()}-${idx}`,
      question: cleanQ,
      answer,
    };
  });

  if (toAdd.length === 0) {
    return { project: p, addedCount: 0 };
  }

  return {
    project: {
      ...p,
      faqs: [...(p.faqs || []), ...toAdd],
    },
    addedCount: toAdd.length,
  };
}


/**
 * V3.6: Deterministically converts eligible statement H2 headings into natural
 * AEO question-framed H2 headings (while keeping H3 subheadings as statements)
 * until at least `targetRatioPct` (default 50%) of H2 sections are question-framed.
 */
export function convertStatementHeadingsToQuestions(
  p: Project,
  targetRatioPct = 50,
): {
  project: Project;
  convertedCount: number;
} {
  const total = p.sections.length;
  if (total === 0) return { project: p, convertedCount: 0 };

  const isQuestion = (h: string) =>
    /\?$/.test(h.trim()) ||
    /^(?:what|how|why|when|where|which|who|can|does|do|is|are|should|will)\b/i.test(
      h.trim(),
    );

  const targetCount = Math.max(1, Math.ceil((total * targetRatioPct) / 100));
  let currentQuestions = p.sections.filter((s) => isQuestion(s.h2Text || "")).length;
  let convertedCount = 0;

  const toQuestionHeading = (raw: string): string => {
    const clean = raw.trim().replace(/[.!?:]+$/, "").trim();
    if (!clean) return "How Does This Step Work?";
    if (isQuestion(clean)) {
      return /\?$/.test(clean) ? clean : `${clean}?`;
    }
    const lower = clean.toLowerCase();
    if (/^(?:the\s+)?(?:benefits|advantages|value|pros|importance)\s+of\s+(.+)/i.test(clean)) {
      const rest = clean.replace(/^(?:the\s+)?(?:benefits|advantages|value|pros|importance)\s+of\s+/i, "");
      return `What Are the Key Benefits of ${rest}?`;
    }
    if (/^(?:common\s+)?(?:mistakes|pitfalls|challenges|risks|errors|limitations)(.+)/i.test(clean)) {
      return `What Are the Common ${clean.replace(/^common\s+/i, "")}?`;
    }
    if (/^(?:steps|guide|process|workflow|framework|checklist|best practices|strategies|tactics)\s+(?:for|to)\s+(.+)/i.test(clean)) {
      return `How Do You Apply ${clean}?`;
    }
    if (lower.startsWith("understanding ") || lower.startsWith("defining ") || lower.startsWith("overview of ")) {
      const subject = clean.replace(/^(?:understanding|defining|overview of)\s+/i, "");
      return `What Is ${subject} and How Does It Work?`;
    }
    return `How Do You Optimize ${clean}?`;
  };

  const nextSections = p.sections.map((sec, idx) => {
    if (currentQuestions >= targetCount) return sec;
    const h2 = (sec.h2Text || "").trim();
    if (!h2 || isQuestion(h2)) {
      if (h2 && isQuestion(h2) && !/\?$/.test(h2)) {
        const fixedQ = `${h2.replace(/[.!]+$/, "")}?`;
        convertedCount += 1;
        return {
          ...sec,
          h2Text: fixedQ,
          infographicConfig: {
            ...sec.infographicConfig,
            headline: fixedQ,
          },
        };
      }
      return sec;
    }
    // Leave final conclusion/verdict section as a statement if there are multiple sections
    if (
      idx === total - 1 &&
      total >= 3 &&
      /\b(?:conclusion|summary|final verdict|wrap[- ]?up|key takeaways)\b/i.test(h2)
    ) {
      return sec;
    }
    const converted = toQuestionHeading(h2);
    currentQuestions += 1;
    convertedCount += 1;
    return {
      ...sec,
      h2Text: converted,
      anchorId: normalizeSeoSlug(converted) || sec.anchorId,
      infographicConfig: {
        ...sec.infographicConfig,
        headline: converted,
      },
    };
  });

  if (convertedCount === 0) return { project: p, convertedCount: 0 };

  return {
    project: patchWorkspace(
      { ...p, sections: nextSections },
      { document: undefined },
    ),
    convertedCount,
  };
}

/**
 * V3.6: Audits the draft against 2026 AI Citation Freshness, Front-Loaded
 * Extractability (first 30% of page), and Content Decay signals.
 */
export function auditContentFreshnessAndDecay(p: Project): {
  freshnessScore: number;
  staleYearsFound: string[];
  hasCurrentYearSignal: boolean;
  frontLoadedCitationReady: boolean;
  hasComparisonTable: boolean;
  hasMethodologyDisclosure: boolean;
} {
  const fullMd = articleMarkdown(p) || "";
  const combinedMetaAndBody = `${p.metaPack?.h1Title || ""} ${p.metaPack?.metaTitle || ""} ${p.metaPack?.metaDescription || ""} ${fullMd}`;

  const staleMatches = combinedMetaAndBody.match(/\b(2019|2020|2021|2022|2023|2024)\b/g) || [];
  const staleYearsFound = [...new Set(staleMatches)];
  const currentUtcYear = new Date().getUTCFullYear();
  const yearRegex = new RegExp(`\\b(${currentUtcYear}|${currentUtcYear + 1})\\b`);
  const hasCurrentYearSignal = yearRegex.test(combinedMetaAndBody);

  const hasComparisonTable = /^\s*\|.+\|\s*$/m.test(fullMd);
  const hasMethodologyDisclosure =
    /^\s*>\s+\*\*[^*]+\*\*/m.test(fullMd) ||
    /\b(?:methodology|verified|benchmark|audit|updated)\b/i.test(
      p.metaPack?.aeoDirectAnswer50Words || "",
    );

  // First 30% of the page carries 44.2% of LLM citations: check intro or Section 1
  const firstSecMd = p.sections[0] ? bodyOf(p.sections[0]) : "";
  const introWords = wordCount(p.metaPack?.aeoDirectAnswer50Words || "");
  const firstSecHasStructure =
    /^\s*(?:[-*+]\s+|\d+[.)]\s+|\||>)/m.test(firstSecMd) ||
    /\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(firstSecMd);
  const frontLoadedCitationReady =
    (introWords >= 25 && introWords <= 75) || firstSecHasStructure;

  let score = 0;
  if (staleYearsFound.length === 0) score += 25;
  else score += Math.max(0, 25 - staleYearsFound.length * 10);

  if (hasCurrentYearSignal) score += 20;
  if (frontLoadedCitationReady) score += 25;
  if (hasComparisonTable) score += 15;
  if (hasMethodologyDisclosure) score += 15;

  return {
    freshnessScore: Math.min(100, score),
    staleYearsFound,
    hasCurrentYearSignal,
    frontLoadedCitationReady,
    hasComparisonTable,
    hasMethodologyDisclosure,
  };
}

/**
 * V3.6: Deterministically executes a 1-Click Content Refresh & Anti-Decay Upgrade:
 * 1) Replaces outdated year tokens (2019–2024) in titles, meta, and headings with 2026.
 * 2) Injects a structured 2026 Decision & Benchmark Matrix table into Section 1 if no table exists.
 * 3) Appends an Editorial Verification & Freshness Disclosure callout if missing.
 */
export function applyContentRefreshUpgrade(p: Project): {
  project: Project;
  changesApplied: number;
} {
  const audit = auditContentFreshnessAndDecay(p);
  const w = workspace(p);
  const focus = (
    p.keywordCluster?.primaryKeyword ||
    w.research?.primaryKeyword ||
    p.projectTitle ||
    "this workflow"
  ).trim();
  let changesApplied = 0;

  const refreshYears = (text: string): string => {
    if (!text) return text;
    const next = text.replace(/\b(2019|2020|2021|2022|2023|2024)\b/g, "2026");
    if (next !== text) changesApplied += 1;
    return next;
  };

  let nextH1 = refreshYears(p.metaPack?.h1Title || p.projectTitle || "");
  let nextMetaTitle = refreshYears(p.metaPack?.metaTitle || "");
  const nextMetaDesc = refreshYears(p.metaPack?.metaDescription || "");
  const nextIntro = refreshYears(p.metaPack?.aeoDirectAnswer50Words || "");

  const currentUtcYearForMeta = new Date().getUTCFullYear();
  const metaYearRegex = new RegExp(`\\b(${currentUtcYearForMeta}|${currentUtcYearForMeta + 1})\\b`);
  if (!metaYearRegex.test(`${nextH1} ${nextMetaTitle}`)) {
    if (nextMetaTitle && nextMetaTitle.length <= 52) {
      nextMetaTitle = `${nextMetaTitle} (2026)`;
      changesApplied += 1;
    } else if (nextH1 && !/\b2026\b/.test(nextH1)) {
      nextH1 = `${nextH1} (2026 Guide)`;
      changesApplied += 1;
    }
  }

  let tableInjected = audit.hasComparisonTable;
  let disclosureInjected = audit.hasMethodologyDisclosure;

  const nextSections = p.sections.map((sec, idx) => {
    const refreshedHeading = refreshYears(sec.h2Text || "");
    let secMd = refreshYears(bodyOf(sec));

    if (!tableInjected && idx === 0) {
      const matrixTable = [
        "",
        `| ${focus} Dimension | Legacy Approach | 2026 Verified Standard |`,
        "| --- | --- | --- |",
        "| Primary Signal | Unstructured keyword repetition | Entity salience & 40–60w direct answer leads |",
        "| Citation Grounding | Unverified claims | Primary documentation links & JSON-LD schema |",
        "| Update Cadence | Static multi-year prose | Quarterly benchmark & subtopic gap refresh |",
      ].join("\n");
      secMd = `${secMd.trim()}\n${matrixTable}`;
      tableInjected = true;
      changesApplied += 1;
    }

    if (!disclosureInjected && idx === p.sections.length - 1) {
      const disclosure = `> **Editorial Verification & 2026 Refresh Note:** All workflow steps, schema structures, and evaluation criteria for ${focus} in this guide are aligned with current 2026 search and generative answer engine standards.`;
      secMd = `${secMd.trim()}\n\n${disclosure}`;
      disclosureInjected = true;
      changesApplied += 1;
    }

    const updated = {
      ...setSectionBody(sec, secMd),
      h2Text: refreshedHeading,
    };
    try {
      return refreshVisual(updated, p);
    } catch {
      return updated;
    }
  });

  const nextProject = patchWorkspace(
    {
      ...p,
      projectTitle: refreshYears(p.projectTitle),
      metaPack: {
        ...p.metaPack,
        h1Title: nextH1,
        metaTitle: nextMetaTitle,
        metaDescription: nextMetaDesc,
        aeoDirectAnswer50Words: nextIntro,
      },
      sections: nextSections,
    },
    {
      document: undefined,
      quickAnswerBox: nextIntro || w.quickAnswerBox,
    },
  );

  return {
    project: nextProject,
    changesApplied,
  };
}

/** Local editorial helpers. These checks are estimates, never ranking or compliance guarantees. */
export function auditSerpPixelAndCtrReadiness(p: Project) {
  const title = p.metaPack.metaTitle.trim();
  const description = p.metaPack.metaDescription.trim();
  const titlePixels = measureTitlePixelWidth(title);
  const descriptionPixels = measureMetaDescriptionPixelWidth(description);
  return { titlePixels, descriptionPixels, serpScore:
    (title && titlePixels <= 580 ? 50 : 0) +
    (description && descriptionPixels <= 920 ? 50 : 0) };
}

function fitEditorialText(text: string, limit: number, measure: (s: string) => number) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (measure(clean) <= limit) return clean;
  const words = clean.split(" ");
  while (words.length > 1 && measure(words.join(" ")) > limit) words.pop();
  let result = words.join(" ");
  while (result && measure(result) > limit) result = Array.from(result).slice(0, -1).join("");
  return result.replace(/[,:;\-–—]+$/, "").trim();
}

export function optimizeSerpMetaPixelFit(p: Project) {
  const metaTitle = fitEditorialText(p.metaPack.metaTitle, 580, measureTitlePixelWidth);
  const metaDescription = fitEditorialText(p.metaPack.metaDescription, 920, measureMetaDescriptionPixelWidth);
  const urlSlug = normalizeSeoSlug(p.metaPack.urlSlug || metaTitle);
  const changesApplied = Number(metaTitle !== p.metaPack.metaTitle) + Number(metaDescription !== p.metaPack.metaDescription) + Number(urlSlug !== p.metaPack.urlSlug);
  return { project: { ...p, metaPack: { ...p.metaPack, metaTitle, metaDescription, urlSlug } }, changesApplied };
}

function proseSentences(markdown: string): string[] {
  return markdown.split(/\n\s*\n/).filter(block => !/^\s*(?:#|>|\||[-*+]\s|\d+\.\s)/.test(block))
    .flatMap(block => block.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+|$)/g) || [])
    .map(s => s.trim()).filter(s => wordCount(s) >= 5);
}

export function auditQuickAnswerBoxReadiness(p: Project) {
  const words = wordCount(workspace(p).quickAnswerBox || p.metaPack.aeoDirectAnswer50Words || "");
  return { words, status: words >= 35 && words <= 65 ? "optimal" : words < 35 ? "short" : "long" };
}

export function optimizeQuickAnswerBox50Words(p: Project) {
  const existing = workspace(p).quickAnswerBox || p.metaPack.aeoDirectAnswer50Words || "";
  const source = existing || p.sections.map(bodyOf).join("\n\n");
  const sentences = proseSentences(source);
  let answer = "";
  for (const sentence of sentences) {
    if (wordCount(`${answer} ${sentence}`) > 65) break;
    answer = `${answer} ${sentence}`.trim();
    if (wordCount(answer) >= 40) break;
  }
  // Keep the author's text when shortening would require cutting a sentence or inventing copy.
  if (!answer) return { project: p, changesApplied: 0 };
  const changesApplied = Number(answer !== existing || answer !== p.metaPack.aeoDirectAnswer50Words);
  return { project: patchWorkspace({ ...p, metaPack: { ...p.metaPack, aeoDirectAnswer50Words: answer } }, { quickAnswerBox: answer }), changesApplied };
}

export function optimizeVisualAltTexts(p: Project) {
  const w = workspace(p);
  const banner = defaultFeaturedBanner(p);
  const altText = `Featured banner: ${banner.headline}`;
  let optimizedCount = Number(banner.altText !== altText);
  const sectionAltTexts = { ...w.sectionAltTexts };
  const sections = p.sections.map(section => {
    const nodes = section.infographicConfig.nodes || [];
    if (!nodes.length) return section;
    const labels = nodes.map(node => node.title).filter(Boolean).join("; ");
    const text = `${section.h2Text}: ${labels}`;
    if (section.infographicConfig.altText !== text) optimizedCount++;
    sectionAltTexts[section.id] = { altText: text, verdict: "Review against the rendered image" };
    return { ...section, infographicConfig: { ...section.infographicConfig, altText: text } };
  });
  return { project: patchWorkspace({ ...p, sections }, { featuredBanner: { ...banner, altText, altScore: undefined, altVerdict: "Review against the rendered image" }, sectionAltTexts }), optimizedCount };
}

export function weaveSectionTakeawayCallouts(p: Project) {
  let addedCount = 0;
  const maxCallouts = 2;
  const totalSections = p.sections.length;
  const existingCallouts = p.sections.filter((s) => /^>\s+/m.test(bodyOf(s))).length;
  const remainingSlots = Math.max(0, maxCallouts - existingCallouts);
  const sections = p.sections.map((section, idx) => {
    // Never add decorative blockquotes to the closing section or exceed 2 callouts article-wide
    if (addedCount >= remainingSlots) return section;
    if (totalSections >= 3 && idx === totalSections - 1) return section;
    const body = bodyOf(section);
    if (/^>\s+/m.test(body)) return section;
    const sentence = proseSentences(body).find((s) => wordCount(s) <= 45 && wordCount(s) >= 10);
    if (!sentence) return section;
    addedCount++;
    return setSectionBody(section, `${body.trim()}\n\n> ${sentence}`);
  });
  return { project: addedCount ? patchWorkspace({ ...p, sections }, { document: undefined }) : p, addedCount };
}

export function generateArticleComprehensionQuiz(p: Project) {
  const candidates = p.sections.map(section => ({ heading: section.h2Text.trim(), sentence: proseSentences(bodyOf(section))[0] }))
    .filter(item => item.heading && item.sentence);
  const unique = candidates.filter((item, i) => candidates.findIndex(other => other.heading === item.heading || other.sentence === item.sentence) === i);
  if (unique.length < 3) return { project: p, summary: "Add explanatory text to at least three distinct sections before creating a source-based quiz." };
  const quizQuestions = unique.slice(0, 3).map((item, index) => {
    const options = [item.heading, ...unique.filter(other => other !== item).slice(0, 2).map(other => other.heading)];
    const correctIndex = index % options.length;
    [options[0], options[correctIndex]] = [options[correctIndex], options[0]];
    return { id: `quiz-${hash(item.heading + item.sentence)}`, question: `Which section contains this statement? “${item.sentence}”`, options, correctIndex, explanation: `From “${item.heading}”: ${item.sentence}` };
  });
  return { project: patchWorkspace(p, { quizQuestions }), summary: "Created three source-based section recall questions. Review them before publishing." };
}

export function runMasterAeoAndReadinessPolish(p: Project) {
  const meta = optimizeSerpMetaPixelFit(p);
  const answer = optimizeQuickAnswerBox50Words(meta.project);
  const alt = optimizeVisualAltTexts(answer.project);
  return { project: alt.project, totalUpgrades: meta.changesApplied + answer.changesApplied + alt.optimizedCount };
}

export type ContentScoreTermItem = {
  term: string;
  category: "primary" | "secondary" | "entity";
  source: "brief" | "research" | "custom";
  actual: number;
  min: number;
  max: number;
  status: "optimal" | "low" | "stuffed";
};

export type ContentScoreIssue = {
  id: string;
  severity: "ok" | "warn" | "error";
  label: string;
  detail: string;
  searchTerm?: string;
};

export type ContentScorecardResult = {
  overallScore: number;
  targetBenchmark: number;
  researchMode: NonNullable<Project["writerWorkspace"]>["research"] extends infer R
    ? R extends { researchMode?: infer M }
      ? NonNullable<M>
      : "brief-only"
    : "brief-only";
  serpPlanGated?: boolean;
  structure: {
    words: { actual: number; min: number; max: number };
    headings: { actual: number; min: number; max: number };
    paragraphs: { actual: number; min: number; max: number };
    images: { actual: number; min: number; max: number };
  };
  terms: ContentScoreTermItem[];
  issues: ContentScoreIssue[];
  stuffedPrimary: boolean;
  repeatedOpeners: string[];
  minutes: number;
};

// Count what the rich editor can highlight, including inline text split by marks.
function draftTextBlocks(node: RichNode): string[] {
  if (["paragraph", "heading", "codeBlock"].includes(node.type)) return [textOf(node)];
  return node.content?.flatMap(draftTextBlocks) || [];
}

/**
 * Computes an honest, live SEO & Editorial Content Score (0–100) using competitor
 * benchmarks when available, scaled draft targets otherwise, semantic term budgets
 * (penalizing keyword stuffing!), and opening-repetition / readability heuristics.
 */
export function computeContentScorecard(p: Project): ContentScorecardResult {
  const w = workspace(p);
  const article = articleModel(p);
  const r = readiness(p);
  const md = articleMarkdown(p);
  const textBlocks = draftTextBlocks(projectDocument(p));

  const bench = w.research?.competitorBenchmarks;
  const contract = w.research?.briefContract;
  const targetWords =
    (w.lengthMode !== "custom" ? contract?.recommendedTargetWords : undefined) ||
    w.targetWords ||
    1600;
  const wordsMin =
    w.lengthMode !== "custom" && contract
      ? contract.targetWordsMin
      : (bench?.targetWordsMin ?? Math.round(targetWords * 0.8));
  const wordsMax =
    w.lengthMode !== "custom" && contract
      ? contract.targetWordsMax
      : (bench?.targetWordsMax ?? Math.round(targetWords * 1.25));
  const h2Min = bench?.targetH2Min ?? 4;
  const h2Max = bench?.targetH2Max ?? 9;
  const paraMin = bench?.targetParagraphsMin ?? Math.max(10, Math.round(targetWords / 70));
  const paraMax = bench?.targetParagraphsMax ?? Math.max(24, Math.round(targetWords / 32));
  const imgMin = bench?.targetImagesMin ?? 2;
  const imgMax = bench?.targetImagesMax ?? Math.max(6, p.sections.length);

  const actualH2 = article.blocks.filter(
    (b) => b.kind === "heading" && (b.level === 2 || !b.level),
  ).length || p.sections.length;
  const actualPara = article.blocks.filter((b) => b.kind === "paragraph").length;
  const actualImages = article.blocks.filter((b) => b.kind === "image" && b.included !== false).length;

  const sourceTerms = new Map<string, Omit<ContentScoreTermItem, "actual" | "status">>();
  const addTerm = (raw: string, category: ContentScoreTermItem["category"], source: ContentScoreTermItem["source"], min: number, max: number) => {
    const term = normalizeTrackedTerm(raw);
    const key = term.toLowerCase();
    if (term.length >= 2 && !sourceTerms.has(key)) sourceTerms.set(key, { term, category, source, min, max });
  };
  const research = w.research;
  addTerm(p.keywordCluster.primaryKeyword || research?.primaryKeyword || "", "primary", "brief", 1, 3);
  for (const item of research?.semanticTerms || []) {
    // The project's current focus keyword takes precedence over a previous research run.
    if (item.category !== "primary") addTerm(item.term, item.category, "research", item.minCount, item.maxCount);
  }
  for (const term of research?.secondaryKeywords || []) addTerm(term, "secondary", "research", 1, 4);
  for (const term of research?.lsiEntities || []) addTerm(term, "entity", "research", 1, 3);
  for (const term of p.keywordCluster.secondaryKeywords || []) addTerm(term, "secondary", "brief", 1, 4);
  for (const term of p.keywordCluster.lsiEntities || []) addTerm(term, "entity", "brief", 1, 3);
  const scoredTerms = [...sourceTerms.values()].slice(0, 16);
  // Custom terms are an editorial watchlist and never change the scoring denominator.
  const tracked = (w.trackedTerms || []).filter((term) => !scoredTerms.some((item) => item.term.toLowerCase() === normalizeTrackedTerm(term).toLowerCase()));
  sourceTerms.clear();
  for (const term of tracked) addTerm(term, "secondary", "custom", 1, Number.POSITIVE_INFINITY);
  const terms: ContentScoreTermItem[] = [...scoredTerms, ...sourceTerms.values()].map((item) => {
    const matcher = termMatcher(item.term);
    const actual = matcher ? textBlocks.reduce((count, block) => count + Array.from(block.matchAll(matcher)).length, 0) : 0;
    return {
      ...item,
      actual,
      status: actual > item.max ? "stuffed" : actual >= item.min ? "optimal" : "low",
    };
  });

  // Detect repetitive H2 first-3-word openings OR repeated robotic gerund/cliché lead words
  const openerCounts = new Map<string, number>();
  const leadWordCounts = new Map<string, number>();
  const repeatedOpeners: string[] = [];
  const ROBOTIC_LEAD_WORDS = new Set([
    "mastering",
    "understanding",
    "exploring",
    "leveraging",
    "unlocking",
    "navigating",
    "delving",
    "implementing",
  ]);
  for (const sec of p.sections) {
    const cleanedWords = bodyOf(sec)
      .replace(/^###\s+[^\n]+\n*/gm, "")
      .replace(/[#>*_`]/g, "")
      .trim()
      .split(/\s+/);
    const firstSentence = cleanedWords.slice(0, 3).join(" ").toLowerCase();
    const leadWord = (cleanedWords[0] || "").replace(/[^a-z]/gi, "").toLowerCase();
    if (cleanedWords.length >= 2 && firstSentence) {
      const next = (openerCounts.get(firstSentence) || 0) + 1;
      openerCounts.set(firstSentence, next);
      if (next === 2 && !repeatedOpeners.includes(firstSentence)) {
        repeatedOpeners.push(firstSentence);
      }
    }
    if (leadWord && ROBOTIC_LEAD_WORDS.has(leadWord)) {
      const nextLead = (leadWordCounts.get(leadWord) || 0) + 1;
      leadWordCounts.set(leadWord, nextLead);
      if (nextLead === 2 && !repeatedOpeners.includes(leadWord)) {
        repeatedOpeners.push(leadWord);
      }
    }
  }

  const primaryItem = terms.find((t) => t.category === "primary");
  const stuffedPrimary = primaryItem?.status === "stuffed";

  // 100-point transparent scorecard
  let score = 0;
  const issues: ContentScoreIssue[] = [];

  if (r.words > 0) {
    // 1. Structure (25 pts)
    const wordScore =
      r.words >= wordsMin && r.words <= wordsMax
        ? 10
        : r.words >= wordsMin * 0.65
          ? 6
          : 2;
    const h2Score =
      actualH2 >= h2Min && actualH2 <= h2Max ? 7 : actualH2 >= 2 ? 4 : 1;
    const paraScore = actualPara >= Math.min(8, paraMin) ? 4 : 2;
    const imgScore =
      actualImages >= imgMin ? 4 : actualImages >= 1 ? 2 : 0;
    score += wordScore + h2Score + paraScore + imgScore;

    // 2. Semantic terms & anti-stuffing (25 pts)
    if (scoredTerms.length > 0) {
      const optimalCount = terms.filter((t) => t.source !== "custom" && t.status === "optimal").length;
      const coverage = Math.round((optimalCount / scoredTerms.length) * 25);
      const stuffingPenalty = stuffedPrimary ? 8 : 0;
      score += Math.max(0, coverage - stuffingPenalty);
    } else {
      score += 14;
    }

    // 3. Readability, cliché-free prose & varied H2 openings (20 pts)
    const cleanSentences = r.readability.longSentences.length <= Math.max(3, Math.round(r.readability.sentences.length * 0.25));
    score += cleanSentences ? 10 : 5;
    score += repeatedOpeners.length === 0 ? 10 : Math.max(0, 10 - repeatedOpeners.length * 5);

    // 4. Meta title, description & slug (15 pts)
    const serp = auditSerpPixelAndCtrReadiness(p);
    score += Math.round((serp.serpScore / 100) * 12);
    score += p.metaPack.urlSlug.trim() ? 3 : 0;

    // 5. Contextual links, grounded evidence & factual verification (15 pts)
    const hasMdLink = /\[[^\]]{2,}\]\(https?:\/\/[^)]+\)/.test(md);
    const hasCustomOrInternal = p.internalLinks.some((l) => md.includes(l.targetUrl)) || hasMdLink;
    score += hasCustomOrInternal ? 6 : 2;
    const researchMode = w.research?.researchMode || "brief-only";
    const isStandardPlanResearch = Boolean(w.research?.serpPlanGated);
    const evidencePts =
      researchMode === "live-google-grounding" || researchMode === "live-serp-api"
        ? 5
        : isStandardPlanResearch
          ? hasCustomOrInternal || researchMode === "public-reference"
            ? 5
            : 4
          : researchMode === "public-reference"
            ? 2
            : 0;
    const flaggedClaims =
      w.verificationLog?.claimsChecked.filter((c) => c.status === "flagged").length || 0;
    const verificationPts = w.verificationLog
      ? Math.max(0, 4 - flaggedClaims * 2)
      : 1;
    score += evidencePts + verificationPts;
  }

  // Diagnostic actionable issues for the inspector (factual blockers pinned first)
  if (w.verificationLog) {
    for (const claim of w.verificationLog.claimsChecked) {
      if (claim.status === "flagged") {
        issues.push({
          id: `verify-${claim.id}`,
          severity: "error",
          label: `Verify: ${claim.claimText}`,
          detail: claim.detail,
        });
      }
    }
    if (
      w.verificationLog.researchStatus !== "live-verified" &&
      !w.research?.serpPlanGated &&
      r.words > 0
    ) {
      issues.push({
        id: "research-partial",
        severity: "warn",
        label:
          w.verificationLog.researchStatus === "brief-only"
            ? "Draft built in brief-only mode (no live web search)"
            : "Partial web research only (live search fallback used)",
        detail:
          "Run Live Research or inspect the Brief & Log tab to verify external facts and citations before publishing.",
      });
    }
  }
  if (stuffedPrimary && primaryItem) {
    issues.push({
      id: "stuffed-primary",
      severity: "error",
      label: `Review repeated focus keyword (${primaryItem.actual} mentions)`,
      detail: `Check the passages that use "${primaryItem.term}" and revise any repetition that feels unnatural.`,
      searchTerm: primaryItem.term,
    });
  }
  if (repeatedOpeners.length > 0) {
    issues.push({
      id: "repeated-openers",
      severity: "warn",
      label: `${repeatedOpeners.length} repeated section opening pattern${repeatedOpeners.length === 1 ? "" : "s"}`,
      detail: `Multiple sections open with "${repeatedOpeners[0]}…". Vary your H2 opening hooks.`,
      searchTerm: repeatedOpeners[0],
    });
  }
  if (r.words > 0 && r.words < wordsMin) {
    issues.push({
      id: "word-count-low",
      severity: "warn",
      label: `Word count below target (${r.words} / ${wordsMin}+ words)`,
      detail: "Expand thin sections with concrete examples, mechanisms, or tradeoffs.",
    });
  }
  if (actualImages < imgMin && r.words > 0) {
    issues.push({
      id: "images-low",
      severity: "warn",
      label: `Add ${imgMin - actualImages} more visual${imgMin - actualImages === 1 ? "" : "s"} (${actualImages}/${imgMin})`,
      detail: "Insert custom images from your computer or keep section infographics.",
    });
  }
  if (r.readability.longSentences.length > 0) {
    issues.push({
      id: "long-sentences",
      severity: "warn",
      label: `${r.readability.longSentences.length} dense sentence${r.readability.longSentences.length === 1 ? "" : "s"}`,
      detail: "Click to inspect and simplify long multi-clause sentences.",
      searchTerm: r.readability.longSentences[0]?.text,
    });
  }
  if (!/\[[^\]]{2,}\]\(https?:\/\/[^)]+\)/.test(md) && r.words > 200) {
    issues.push({
      id: "no-links",
      severity: "warn",
      label: "No contextual inline links detected",
      detail: "Weave descriptive anchor text links to relevant pages inside existing sentences.",
    });
  }

  return {
    overallScore: r.words > 0 ? Math.max(5, Math.min(100, score)) : 0,
    targetBenchmark: w.research?.competitorBenchmarks?.analyzedPages.length ? 78 : 75,
    researchMode: w.research?.researchMode || "brief-only",
    serpPlanGated: Boolean(w.research?.serpPlanGated),
    structure: {
      words: { actual: r.words, min: wordsMin, max: wordsMax },
      headings: { actual: actualH2, min: h2Min, max: h2Max },
      paragraphs: { actual: actualPara, min: paraMin, max: paraMax },
      images: { actual: actualImages, min: imgMin, max: imgMax },
    },
    terms,
    issues,
    stuffedPrimary: Boolean(stuffedPrimary),
    repeatedOpeners,
    minutes: r.minutes,
  };
}

function normalizeIntroCheckTokens(text: string): string[] {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, " ")
    .toLowerCase()
    .split(/[^a-z0-9\p{L}]+/u)
    .filter((t) => t.length >= 3);
}

/**
 * Deterministically strips a Section 1 opening paragraph when it duplicates or nearly
 * duplicates `project.introduction` (displayed right above Section 1).
 */
export function stripDuplicateIntroParagraph(
  sectionMarkdown: string,
  introduction: string,
): string {
  const rawMd = sectionMarkdown.trim();
  const rawIntro = introduction.trim();
  if (!rawMd || !rawIntro) return sectionMarkdown;

  const blocks = rawMd.split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean);
  if (blocks.length < 2) return sectionMarkdown;

  const firstParaIdx = blocks.findIndex((b) => !/^#{1,6}\s+/.test(b));
  if (firstParaIdx === -1) return sectionMarkdown;

  const firstPara = blocks[firstParaIdx]!;
  const introNorm = normalizeIntroCheckTokens(rawIntro).join(" ");
  const paraNorm = normalizeIntroCheckTokens(firstPara).join(" ");
  if (!introNorm || !paraNorm) return sectionMarkdown;

  const introSet = new Set(introNorm.split(" "));
  const paraTokens = paraNorm.split(" ");
  const paraSet = new Set(paraTokens);
  if (paraSet.size < 8) return sectionMarkdown;

  let overlapCount = 0;
  for (const tok of paraSet) {
    if (introSet.has(tok)) overlapCount++;
  }
  const overlapRatio = overlapCount / Math.min(paraSet.size, introSet.size);
  const isSubstringMatch =
    introNorm === paraNorm ||
    (paraNorm.length >= 60 && introNorm.includes(paraNorm.slice(0, 60))) ||
    (introNorm.length >= 60 && paraNorm.includes(introNorm.slice(0, 60)));

  if (overlapRatio < 0.75 && !isSubstringMatch) {
    return sectionMarkdown;
  }

  const remaining = blocks.filter((_, idx) => idx !== firstParaIdx);
  const remainingProse = remaining
    .filter((b) => !/^#{1,6}\s+/.test(b))
    .join(" ")
    .trim();
  if (!remaining.length || remainingProse.length < 25) {
    return sectionMarkdown;
  }

  return remaining.join("\n\n");
}

function cleanPlainProseForFaq(markdown: string): string {
  return markdown
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !/^#{1,6}\s+/.test(line) &&
        !/^\|/.test(line) &&
        !/^>\s*\*\*key takeaway/i.test(line),
    )
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractConciseFaqAnswer(text: string, fallback: string): string {
  const clean = cleanPlainProseForFaq(text);
  if (clean.length >= 45) {
    const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
    let picked = "";
    for (const s of sentences) {
      const next = picked ? `${picked} ${s.trim()}` : s.trim();
      if (next.length > 280 && picked.length >= 70) break;
      picked = next;
      if (picked.length >= 130) break;
    }
    return picked.slice(0, 320).trim();
  }
  return fallback;
}

/**
 * Deterministically synthesizes concise, article-grounded FAQ Q&A pairs from
 * research questions and drafted section content whenever AI enrichment falls back
 * or returns fewer than `minCount` FAQs.
 */
export function synthesizeGroundedFaqs(
  project: Project,
  minCount = 4,
): Project["faqs"] {
  const w = workspace(project);
  const kw = (project.keywordCluster.primaryKeyword || project.projectTitle || "this workflow").trim();
  const existing = (project.faqs || []).filter(
    (f) => f.question.trim() && f.answer.trim(),
  );

  const rawQuestions: string[] = [
    ...(w.research?.observedQuestions || []),
    ...(w.research?.questionsToAnswer || []),
    ...project.sections
      .filter((sec) => !/\b(conclusion|summary|takeaway|wrap[- ]up|final thoughts)\b/i.test(sec.h2Text))
      .map((sec) => {
        const cleanH = sec.h2Text.trim().replace(/[.!?:]+$/, "");
        if (/\?$/.test(cleanH)) return cleanH;
        if (/^(how|what|why|when|which|where|can|does|do|is|are|should)\b/i.test(cleanH)) {
          return `${cleanH}?`;
        }
        return `How does ${cleanH.toLowerCase()} work?`;
      }),
    `What is the fastest way to implement ${kw}?`,
    `What mistakes should you avoid with ${kw}?`,
    `How do you measure results from ${kw}?`,
    `When should teams update their ${kw} strategy?`,
  ];

  const sectionChunks = project.sections.map((sec) => {
    const text = [sec.bodyMarkdown, ...sec.subHeadings.map((h) => h.bodyMarkdown)]
      .filter(Boolean)
      .join("\n\n");
    const tokens = new Set(normalizeIntroCheckTokens(`${sec.h2Text} ${text}`));
    return { sec, text, tokens };
  });

  const introFallback =
    extractConciseFaqAnswer(
      project.metaPack.aeoDirectAnswer50Words || w.quickAnswerBox || "",
      `Focus on verifiable search signals, clear step-by-step execution, and regular measurement when working on ${kw}.`,
    ) || `Focus on clear workflows and verifiable metrics when optimizing ${kw}.`;

  const out: Project["faqs"] = [...existing];
  const seenQuestions = new Set(
    out.map((f) => f.question.trim().toLowerCase().replace(/\?+$/, "")),
  );

  for (const rawQ of rawQuestions) {
    if (out.length >= minCount) break;
    const trimmedQ = rawQ.trim();
    if (trimmedQ.length < 8) continue;
    const normalizedQ = /\?$/.test(trimmedQ)
      ? trimmedQ
      : `${trimmedQ.replace(/[.!:]+$/, "")}?`;
    const key = normalizedQ.toLowerCase().replace(/\?+$/, "");
    if (seenQuestions.has(key)) continue;
    seenQuestions.add(key);

    const qTokens = normalizeIntroCheckTokens(normalizedQ);
    let bestText = "";
    let bestScore = -1;
    for (const chunk of sectionChunks) {
      if (!chunk.text.trim()) continue;
      let score = 0;
      for (const t of qTokens) {
        if (chunk.tokens.has(t)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestText = chunk.text;
      }
    }

    const answer = extractConciseFaqAnswer(bestText, introFallback);
    out.push({
      id: id(),
      question: normalizedQ,
      answer,
    });
  }

  return out;
}
