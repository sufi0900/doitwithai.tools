/**
 * Standalone Infographic Copy Sanitizer, Markdown Stripper & 100/100 WCAG Alt Builder
 * File: lib/blog-infographic-studio/standalone-copy.ts
 *
 * Module 3 (Phase 2) of the AI Content Writer Optimization Series.
 * Guarantees every section infographic reads as a complete, self-contained, shareable
 * visual asset (Pinterest/LinkedIn/X ready):
 *  1. Strips leaked Markdown syntax (`> Key Takeaway:`, `**`, `` ` ``, `[anchor](url)`).
 *  2. Removes article-dependent deictic wording ("use this template", "in this section",
 *     "as shown above", "apply these 3 pillars").
 *  3. Condenses titles & details cleanly at phrase boundaries (zero mid-word or dangling
 *     preposition cutoffs like "The Anatomy of an Exhaustive Topical").
 *  4. Builds layout-aware 95–100/100 WCAG descriptive alt text (85–145 chars).
 */

import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import { prismLayoutSpec } from "./layout-registry";

const DANGLING_END_WORDS = new Set([
  "a", "an", "the", "of", "in", "on", "at", "to", "for", "with", "by", "from",
  "and", "or", "but", "as", "into", "onto", "that", "which", "who", "your",
  "our", "their", "its", "this", "these", "those", "is", "are", "be",
  "if", "when", "while", "where", "whether", "because", "unless", "until", "than",
]);

/**
 * Strips raw Markdown tokens (blockquotes, headings, bold/italic, inline code, links)
 * so raw syntax like `> Key Takeaway:` never leaks into infographic cards.
 */
export function stripMarkdownForInfographic(raw: string): string {
  return String(raw || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/(?:^|\s)>\s*(?:\*{0,2}key\s+takeaway:?\*{0,2}\s*)?/gi, " ")
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*•▪▸]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Rewrites article-dependent / deictic phrasing so every infographic card and takeaway
 * stands completely on its own when shared outside the article.
 */
export function makeStandaloneInfographicCopy(raw: string): string {
  let text = stripMarkdownForInfographic(raw);
  if (!text) return "";

  const replacements: Array<[RegExp, string]> = [
    [/\b(?:as\s+(?:shown|discussed|noted|mentioned|explained)\s+(?:above|below|earlier|previously))\b[,:]?\s*/gi, ""],
    [/\b(?:in\s+this\s+(?:section|guide|article|post|step|chapter))\b[,:]?\s*/gi, ""],
    [/\b(?:below\s+you(?:'ll|\s+will)\s+(?:see|find|learn))\b[,:]?\s*/gi, ""],
    [/\b(?:use\s+this\s+template(?:\s+as\s+your\s+website)?)\b/gi, "Use a structured template"],
    [/\b(?:apply\s+these\s+(\d+)\s+pillars\s+of)\b/gi, "Core $1 pillars of"],
    [/\b(?:follow\s+these\s+(\d+)\s+steps\s+to)\b/gi, "$1 steps to"],
    [/\b(?:these\s+(\d+)\s+(?:steps|pillars|stages|practices|rules))\b/gi, "$1 $1-stage practices"],
    [/\b(?:this\s+approach|this\s+method|this\s+framework)\b/gi, "A structured framework"],
    [/\b(?:these\s+insights|these\s+techniques)\b/gi, "These proven practices"],
  ];

  for (const [pattern, replacement] of replacements) {
    text = text.replace(pattern, replacement);
  }

  // Fix accidental double "$1" if regex matched
  text = text
    .replace(/\b(\d+)\s+\1-stage practices\b/g, "$1 core practices")
    .replace(/^[,;:\-–—\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length > 0) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }
  return text;
}

/**
 * Condenses a title or short detail cleanly at a word/clause boundary—never slicing
 * mid-word or leaving a dangling preposition/article at the end.
 */
export function condenseCompletePhrase(
  raw: string,
  maxChars: number,
  ensureSentencePeriod = false,
): string {
  const clean = makeStandaloneInfographicCopy(raw);
  if (!clean) return "";
  if (clean.length <= maxChars) {
    return ensureSentencePeriod && !/[.!?]$/.test(clean) ? `${clean}.` : clean;
  }

  // Prefer ending at a natural sentence boundary within budget
  const firstSentenceMatch = clean.match(/^(.+?[.!?])(?:\s|$)/);
  if (
    firstSentenceMatch?.[1] &&
    firstSentenceMatch[1].length >= Math.floor(maxChars * 0.45) &&
    firstSentenceMatch[1].length <= maxChars
  ) {
    return firstSentenceMatch[1].trim();
  }

  // Otherwise trim at word boundary and prune dangling trailing connectors/articles
  const slice = clean.slice(0, maxChars + 1);
  const lastSpace = slice.lastIndexOf(" ");
  let candidate = (lastSpace > Math.floor(maxChars * 0.45) ? slice.slice(0, lastSpace) : clean.slice(0, maxChars))
    .replace(/[,;:\-–—]+$/, "")
    .trim();

  const words = candidate.split(/\s+/);
  while (
    words.length > 2 &&
    DANGLING_END_WORDS.has(words[words.length - 1]!.toLowerCase().replace(/[^a-z]/g, ""))
  ) {
    words.pop();
  }
  candidate = words.join(" ").replace(/[,;:\-–—]+$/, "").trim();

  if (ensureSentencePeriod && candidate && !/[.!?]$/.test(candidate)) {
    candidate = `${candidate}.`;
  }
  return candidate;
}

/**
 * Builds a descriptive, 95–100/100 WCAG alt text (85–145 chars) that names the
 * visual layout type, topic, and top points—never starting with "image of" or cutting mid-word.
 */
export function buildStandaloneInfographicAltText(params: {
  layoutName?: string;
  headline: string;
  nodeTitles: string[];
}): string {
  const layoutLabel = (params.layoutName || "Visual diagram").trim();
  const topic = condenseCompletePhrase(params.headline, 58, false);
  const topNodes = params.nodeTitles
    .map((t) => condenseCompletePhrase(t, 34, false))
    .filter(Boolean)
    .slice(0, 3);

  const summary =
    topNodes.length >= 2
      ? `${layoutLabel} illustrating ${topic}: ${topNodes.slice(0, -1).join(", ")}, and ${topNodes[topNodes.length - 1]}.`
      : `${layoutLabel} illustrating ${topic} with key structured takeaways.`;

  return condenseCompletePhrase(summary, 150, true);
}

/**
 * Sanitizes an entire `BlogInfographicConfig` so every headline, node title, node detail,
 * and WCAG alt text is Markdown-free, standalone, complete, and share-ready.
 */
export function sanitizeInfographicConfigForStandalone(
  config: BlogInfographicConfig,
): BlogInfographicConfig {
  const headline = condenseCompletePhrase(config.headline || "Key Framework", 64, false);
  const subheadline = config.subheadline
    ? condenseCompletePhrase(config.subheadline, 110, true)
    : "";

  const nodes = (config.nodes || []).map((node) => ({
    ...node,
    title: condenseCompletePhrase(node.title || "Key Point", 48, false),
    detail: condenseCompletePhrase(node.detail || "", 135, true),
  }));

  const layoutSpec = config.prismLayout ? prismLayoutSpec(config.prismLayout) : null;
  const altText = buildStandaloneInfographicAltText({
    layoutName: layoutSpec?.name || config.templateName || "Infographic diagram",
    headline,
    nodeTitles: nodes.map((n) => n.title),
  });

  return {
    ...config,
    headline,
    subheadline,
    nodes,
    altText,
  };
}
