import { aiSeoOverview, buildUniversalArticleOverview } from "./article-overview";
import type {
  BlogInfographicConfig,
  BlogInfographicNodeItem,
  BlogSectionNode,
} from "@/lib/blog-writer/canonical-state";
import type { InfographicConceptAlternative } from "./types";
import type {
  ArticleSourceSection,
  ArticleSourceBlock,
  ArticleSourceCoverage,
} from "./article-source";
import { getBlockHeadingLevel, sourceId } from "./article-source";
import {
  PRISM_LAYOUTS,
  PRISM_LAYOUT_CATEGORIES,
  prismLayoutSpec,
} from "./layout-registry";
import type { PrismLayout, PrismLayoutCategory } from "./layout-registry";
import {
  BACKGROUND_PATTERNS,
  CARD_STYLES,
  brandColors,
  brandSectionVariantColors,
  extractHeadlineHighlightPhrases,
  normalizeSignature,
} from "./appearance";
import type { WebsiteBrandHint } from "./brand-source";
import { assignDistinctSectionIcons } from "./skills/semantic-iconography";
import {
  decontextualizeProse,
  isRhetoricalOrFragmentSentence,
  stripTrailingCliffhangers as stripCopyCliffhangers,
  synthesizeStandaloneTitleAndDetail,
} from "./skills/standalone-copywriter";
import {
  classifySectionArchetype,
  extractComparisonLabels,
  isFaqHeadingOrSection,
  synthesizeInfographicHeadlineAndSubheadline,
} from "./skills/topic-intelligence";
import { runInfographicQaCritic } from "./skills/visual-qa-critic";
import {
  classifyVisualContentIntent,
  getRecommendedLayoutsForConfig,
  getSectionVisualFitProfile,
  type SectionVisualFitProfile,
  type VisualContentIntent,
} from "./visual-fit";
import { selectDiversePrismLayout } from "./layout-diversity";
import { sanitizeInfographicConfigForStandalone } from "./standalone-copy";

export { PRISM_LAYOUTS, PRISM_LAYOUT_CATEGORIES } from "./layout-registry";
export type { PrismLayout, PrismLayoutCategory } from "./layout-registry";
export {
  classifyVisualContentIntent,
  getRecommendedLayoutsForConfig,
  getSectionVisualFitProfile,
};
export type { SectionVisualFitProfile, VisualContentIntent };
export interface VisualBrief {
  sourceUrl?: string;
  sectionId: string;
  relationship: "concepts" | "sequence";
  sourceBlocks: ArticleSourceBlock[];
  excludedBlocks: number;
  omittedPoints: number;
  warnings: string[];
  articleCoverage?: ArticleSourceCoverage;
}
const clean = (s: string) =>
  s
    .replace(/\*\*|__|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const personal =
  /^(?:i[’']?m |i am |my name |i (?:wrote|created|built|tested|started)|as (?:a |the )?founder|subscribe |join (?:our|my)|click here|in this (?:article|guide),? (?:i|we) (?:will|share))/i;

/**
 * Conversational transitions, rhetorical hooks, and second-person filler that
 * cannot stand alone as an educational infographic concept.
 */
const conversationalFiller =
  /^(?:(?:this|the) (?:timeline|diagram|infographic|illustration|graphic) (?:visualizes|shows|illustrates|depicts)\b|because of this limitation\b|clearing them up\b|you(?:\s+have|[’']ve)?\s+probably\s+noticed\b|you\s+search\b|you\s+decide\s+whether\b|most\s+people\s+only\b|and\s+optimizing\s+your\b|is\s+not\s+a\s+fixed\s+strategy\b|not\s+because\s+the\b|but\s+because\s+most\b|a\s+lot\s+of\s+what\s+you\s+see\b|this\s+guide\s+(?:took|is\s+not)\b|if\s+you\s+have\s+read\s+other\b|instead\s+of\s+treating\b|so\s+i\s+went\s+deeper\b|i\s+wanted\s+to\s+approach\b|i\s+explored\s+how\b|i\s+also\s+tested\b|we(?:\s+have|[’']ve)?\s+seen\s+a\s+(?:huge|big|major|massive|significant|dramatic)\s+(?:change|shift)\b|in\s+recent\s+years,?\s+we\s+have\s+seen\b|but\s+this\s+does\s+not\s+mean\b|that\s+does\s+not\s+mean\b|does\s+this\s+mean\b|let[’']?s\s+(?:look|take\s+a\s+look|dive|start|explore|break\s+down|be\s+honest)\b|here\s+is\s+(?:why|what|how)\s+that\s+matters\b|think\s+about\s+how\s+you\b|so\s+what\s+does\s+this\s+mean\s+for\s+you\b)/i;

const sentences = (s: string) =>
  clean(s)
    .split(/(?<=[.!?])\s+(?=[\p{Lu}\d])/u)
    .filter(Boolean);

function stripTrailingCliffhangers(raw: string): string {
  return stripCopyCliffhangers(raw);
}

/**
 * Synthesizes a standalone, self-contained 2–5 word conceptual title and a
 * non-redundant explanatory detail from prose when no H3 heading is present.
 */
function deriveStandaloneConcept(
  text: string,
  candidateSentence: string,
  presetTitle?: string,
  isFaq = false,
): { title: string; detailOverride?: string } {
  const result = synthesizeStandaloneTitleAndDetail(
    text,
    candidateSentence,
    presetTitle,
    { isFaq },
  );
  return {
    title: result.title,
    detailOverride: result.detail,
  };
}

/**
 * Expands a single dual-meaning definition paragraph into two standalone concept blocks
 * when a section has few blocks and no H3 subheadings.
 */
function expandCompoundBlocks(
  blocks: ArticleSourceBlock[],
): { block: ArticleSourceBlock; presetTitle?: string }[] {
  const hasH3 = blocks.some((b) => Boolean(b.heading));
  if (hasH3) return blocks.map((block) => ({ block }));

  const out: { block: ArticleSourceBlock; presetTitle?: string }[] = [];
  for (const block of blocks) {
    const text = clean(block.text);
    const dualMatch = text.match(
      /^([A-Za-z0-9\s&-]{2,35}?)\s+has\s+two\s+(?:meanings|parts|pillars|sides):\s*(using\s+.+?),\s+and\s+(optimizing\s+.+?)(?:\.\s*(.+))?$/i,
    );
    if (dualMatch) {
      const topic = clean(dualMatch[1]);
      const firstMeaning = clean(dualMatch[2]).replace(/^\p{Ll}/u, (c) =>
        c.toUpperCase(),
      );
      const secondMeaning = clean(dualMatch[3]).replace(/^\p{Ll}/u, (c) =>
        c.toUpperCase(),
      );
      const tail = dualMatch[4] ? ` ${clean(dualMatch[4])}` : "";
      out.push({
        presetTitle: /^ai\s+seo$/i.test(topic)
          ? "AI-Assisted SEO Workflows"
          : `${topic} Workflows`,
        block: {
          ...block,
          text: `${/[.!?]$/.test(firstMeaning) ? firstMeaning : `${firstMeaning}.`}${tail}`,
        },
      });
      out.push({
        presetTitle: `AI Search Citation Optimization`,
        block: {
          ...block,
          text: `${/[.!?]$/.test(secondMeaning) ? secondMeaning : `${secondMeaning}.`}${tail}`,
        },
      });
      continue;
    }
    out.push({ block });
  }
  return out;
}

export function buildSectionVisual(
  section: ArticleSourceSection,
  sourceUrl?: string,
): { nodes: BlogInfographicNodeItem[]; brief: VisualBrief } {
  const isFaq = isFaqHeadingOrSection(section.title, section.blocks);
  let excluded = 0;
  const nonTableH3Headings = new Set(
    section.blocks
      .filter((x) => x.kind !== "table" && x.kind !== "heading" && x.heading)
      .map((x) => x.heading!),
  );
  const eligible: ArticleSourceBlock[] = [];
  for (const b of section.blocks) {
    if (b.kind === "heading" || b.kind === "caption") {
      if (b.kind !== "heading") excluded++;
      continue;
    }
    if (b.kind === "table") {
      const [headers, ...rows] = b.text
        .split("\n")
        .map((row) => row.split(" | ").map(clean));
      // If this table sits under one H3 inside a multi-H3 section (e.g. Myths / Mistakes / Best Practices),
      // summarize its key practices under the parent H3 instead of mixing table rows with top-level H3s.
      if (b.heading && nonTableH3Headings.size >= 2) {
        const practiceLabels = rows
          .map((cells) => clean(cells[0] || ""))
          .filter((l) => l.length >= 3 && l.length <= 54)
          .slice(0, 4);
        if (practiceLabels.length >= 2) {
          eligible.push({
            ...b,
            kind: "paragraph",
            heading: b.heading,
            text: `Prioritize ${practiceLabels.join(", ").toLowerCase()} to maintain editorial trust and search visibility.`,
          });
        }
        continue;
      }
      for (const cells of rows) {
        const [label, ...values] = cells;
        if (
          !label ||
          /^\d+(?:[.,]\d+)?%?$/.test(label) ||
          label.length > 72 ||
          cells.length !== headers.length
        )
          continue;
        const cleanValues = values
          .map((v) => clean(v).replace(/\.+$/, ""))
          .filter(Boolean);
        const formatRhsCell = (rhs: string) =>
          /^(?:[A-Z0-9]{2,}|AI\b|SEO\b|GEO\b|AEO\b|LLMO\b|ChatGPT\b|Claude\b|Gemini\b|Perplexity\b|Google\b|Bing\b|Copilot\b|OpenAI\b|Anthropic\b|Search Console\b)/.test(
            rhs,
          )
            ? rhs
            : rhs.replace(/^\p{Lu}/u, (c) => c.toLowerCase());
        const detail =
          cleanValues.length >= 2
            ? `${cleanValues[0]} — ${formatRhsCell(cleanValues[1])}.`
            : `${cleanValues.join(". ")}.`;
        if (detail.length >= 12 && detail.length <= 260) {
          eligible.push({ ...b, kind: "list", heading: label, text: detail });
        }
      }
      continue;
    }
    const rawText = decontextualizeProse(clean(b.text));
    if (
      rawText.length < (isFaq ? 12 : 24) ||
      personal.test(rawText) ||
      norm(rawText) === norm(section.title)
    ) {
      excluded++;
      continue;
    }
    if (b.kind === "paragraph") {
      if (isFaq) {
        // Preserve direct Yes/No polarity leads in FAQ answers and combine 1-2 crisp sentences
        const rawSents = sentences(rawText).filter(
          (s) => !personal.test(s) && !conversationalFiller.test(s),
        );
        if (!rawSents.length) {
          excluded++;
          continue;
        }
        const mergedFaq = rawSents
          .join(" ")
          .replace(/^(Yes|No|Not necessarily)\.\s+([A-Z])/i, (_, lead, nextChar) => `${lead} — ${nextChar.toLowerCase()}`);
        eligible.push({
          ...b,
          text: mergedFaq,
        });
      } else {
        const keptSentences = sentences(rawText).filter(
          (s) =>
            !personal.test(s) &&
            !conversationalFiller.test(s) &&
            clean(s).length >= 24,
        );
        if (!keptSentences.length) {
          excluded++;
          continue;
        }
        eligible.push({
          ...b,
          text: keptSentences.join(" "),
        });
      }
    } else {
      eligible.push({ ...b, text: rawText });
    }
  }

  const primaryHeadings = [
    ...new Set(eligible.map((b) => b.heading).filter(Boolean)),
  ] as string[];
  const subHeadings = [
    ...new Set(eligible.map((b) => b.subheading).filter(Boolean)),
  ] as string[];
  const useSubheadings = primaryHeadings.length < 2 && subHeadings.length >= 2;
  const groupHeading = (b: ArticleSourceBlock) =>
    useSubheadings ? b.subheading : b.heading;
  const rawHeadings = useSubheadings ? subHeadings : primaryHeadings;
  let headings = rawHeadings;
  // When a section has > 6 headings (e.g. Phase 1..7 + child H4s), prioritize major H3/numbered headings
  const sequenceGroups = new Map<string, { ordinal: number; heading: string }[]>();
  for (const heading of rawHeadings) {
    const match = heading.match(/^(step|phase|stage)\s+(\d+)\b/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const group = sequenceGroups.get(key) || [];
    group.push({ ordinal: Number(match[2]), heading });
    sequenceGroups.set(key, group);
  }
  const completeGroups = [...sequenceGroups.values()].filter(
    (group) => group.length >= 2 && group.every((item, index) => item.ordinal === index + 1),
  );
  const sequence = completeGroups.length === 1
    ? completeGroups[0].map((item) => item.heading)
    : undefined;
  if (sequence && /\b(?:workflow|process|steps?|phases?|stages?|action plan)\b/i.test(section.title)) {
    headings = sequence;
  } else if (!useSubheadings && rawHeadings.length > 6) {
    const phaseHeadings = rawHeadings.filter((h) =>
      /^(?:phase|step|pillar|stage|myth|mistake|\d+[.):])\s*/i.test(h),
    );
    const h3Headings = [
      ...new Set(
        eligible
          .filter((b) => b.heading && getBlockHeadingLevel(b) !== 4)
          .map((b) => b.heading!),
      ),
    ];
    if (phaseHeadings.length >= 3) {
      headings = phaseHeadings;
    } else if (h3Headings.length >= 2 && h3Headings.length <= 6) {
      headings = h3Headings;
    }
  }

  const overviewList = eligible.filter(
    (b) =>
      !b.heading && b.kind === "list" && /^.{3,76}\s[—–]\s.{25,}$/.test(b.text),
  );
  const expanded: { block: ArticleSourceBlock; presetTitle?: string }[] =
    overviewList.length < 2 && headings.length < 2
      ? expandCompoundBlocks(eligible)
      : eligible.map((block) => ({ block, presetTitle: undefined }));

  let groups: { title?: string; blocks: ArticleSourceBlock[] }[];
  if (overviewList.length >= 2 && overviewList.length <= 6) {
    groups = overviewList.map((b) => ({ blocks: [b] }));
  } else if (headings.length >= 2) {
    if (headings !== sequence && headings.length < rawHeadings.length) {
      // Fold child heading blocks into the most recent prioritized parent heading
      const selectedSet = new Set(headings);
      const bucketMap = new Map<string, ArticleSourceBlock[]>(
        headings.map((h) => [h, []]),
      );
      let activeKey = "";
      for (const b of eligible) {
        const gh = groupHeading(b);
        if (gh && selectedSet.has(gh)) {
          activeKey = gh;
        }
        if (activeKey && bucketMap.has(activeKey)) {
          bucketMap.get(activeKey)!.push(b);
        }
      }
      groups = headings
        .map((title) => ({ title, blocks: bucketMap.get(title) || [] }))
        .filter((g) => g.blocks.length > 0);
    } else {
      groups = headings
        .map((title) => ({
          title,
          blocks: eligible.filter((b) => groupHeading(b) === title),
        }))
        .filter((g) => g.blocks.length > 0);
    }
  } else if (expanded.length === 1) {
    groups = sentences(expanded[0].block.text).map((text) => ({
      title: undefined,
      blocks: [{ ...expanded[0].block, text }],
    }));
  } else {
    groups = expanded.map((item) => ({
      title: item.presetTitle,
      blocks: [item.block],
    }));
  }

  // Helper to synthesize a complete category summary when an H3 contains 3+ named tool/resource bullets
  const buildNamedListRollup = (
    groupTitle: string | undefined,
    blocks: ArticleSourceBlock[],
  ): { detail: string; blockIds: string[] } | null => {
    if (!groupTitle || isFaq) return null;
    const listBlocks = blocks.filter((b) => b.kind === "list");
    if (listBlocks.length < 3) return null;
    const parsedItems: Array<{ name: string; desc: string; id: string }> = [];
    for (const lb of listBlocks) {
      const m = lb.text.match(/^([A-Za-z0-9.+#&/\-\s]{2,34}?)\s*(?:—|–|:|\n)\s*(.{14,})$/);
      if (m) {
        const name = clean(m[1]);
        const desc = clean(m[2]);
        if (name.split(/\s+/).length <= 5 && !/^how to /i.test(name)) {
          parsedItems.push({ name, desc, id: lb.id });
        }
      }
    }
    if (parsedItems.length < 3) return null;
    const uniqueNames: string[] = [];
    const citedIds: string[] = [];
    for (const item of parsedItems) {
      if (!uniqueNames.some((n) => n.toLowerCase() === item.name.toLowerCase())) {
        uniqueNames.push(item.name);
        citedIds.push(item.id);
      }
      if (uniqueNames.length >= 4) break;
    }
    if (uniqueNames.length < 3) return null;
    const last = uniqueNames[uniqueNames.length - 1];
    const head = uniqueNames.slice(0, -1).join(", ");
    const samplePurpose = parsedItems[0].desc
      .replace(/^(?:a|an|the)\s+/i, "")
      .replace(/\.$/, "")
      .slice(0, 72);
    return {
      detail: `Includes ${head}, and ${last} — covering ${samplePurpose.charAt(0).toLowerCase() + samplePurpose.slice(1)}.`,
      blockIds: citedIds,
    };
  };

  const rawPoints = groups
    .map((group, i) => {
      const first = group.blocks[0];
      const text = clean(group.blocks.map((b) => b.text).join(" "));

      // Category rollup for multi-tool / multi-resource H3 lists
      const rollup = buildNamedListRollup(group.title, group.blocks);
      if (rollup && group.title) {
        const titleClean = stripTrailingCliffhangers(clean(group.title));
        return {
          id: `point-${sourceId(`${section.id}:${i}:${titleClean}`)}`,
          badge: "",
          title: titleClean,
          detail: rollup.detail,
          metricValue: "",
          sourceBlockIds: rollup.blockIds,
        };
      }

      // Self-contained FAQ answer synthesis (preserve Yes/No + up to 2 concise sentences)
      if (isFaq && group.title) {
        const faqParagraph = group.blocks
          .map((b) => clean(b.text))
          .filter(Boolean)
          .join(" ");
        if (!faqParagraph) return null;
        const faqSents = sentences(faqParagraph).filter(
          (s) => !personal.test(s) && !conversationalFiller.test(s),
        );
        let faqAnswer = faqSents[0] || faqParagraph;
        if (faqSents.length >= 2 && faqAnswer.length < 115 && (faqAnswer.length + faqSents[1].length + 1) <= 185) {
          faqAnswer = `${faqAnswer} ${faqSents[1]}`;
        }
        return {
          id: `point-${sourceId(`${section.id}:${i}:${group.title}`)}`,
          badge: "",
          title: clean(group.title),
          detail: faqAnswer.replace(/^\p{Ll}/u, (c) => c.toUpperCase()),
          metricValue: "",
          sourceBlockIds: [first.id],
        };
      }

      const allCandidates = group.blocks
        .flatMap((b) =>
          sentences(b.text).map((sentence) => ({ sentence, block: b })),
        )
        .filter(
          (x) =>
            !personal.test(x.sentence) &&
            !conversationalFiller.test(x.sentence),
        );
      const nonFragmentCandidates = allCandidates.filter(
        (x) => !isRhetoricalOrFragmentSentence(x.sentence),
      );
      const candidates = nonFragmentCandidates;
      if (!candidates.length) return null;

      const provisionalHeading = group.title || "";
      const headingWords = new Set(
        provisionalHeading
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 3),
      );
      const ranked = candidates
        .filter(
          (c) =>
            !/[:;]$|\b(?:including|such as|covering)[.:]?$/i.test(c.sentence),
        )
        .map((c) => {
          const len = c.sentence.length;
          return {
            ...c,
            score:
              (len < 48 ? -12 : 0) +
              (len >= 65 && len <= 185 ? 8 : 0) +
              (/^(?:and|but|or|so)\s+/i.test(c.sentence) ? -10 : 0) +
              (/\b(?:focus(?:es)?|uses?|practice|refers?|means?|helps?|designed|indicate|show|combines?|optimiz|structur|cit(?:e|ed|ation)|authority|ranking|signals?|answers?|is (?:a|the))\b/i.test(
                c.sentence,
              )
                ? 10
                : 0) +
              Math.min(len, 160) / 36 +
              [...headingWords].filter((w) =>
                c.sentence.toLowerCase().includes(w),
              ).length *
                2 -
              Math.max(0, len - 240) / 15,
          };
        })
        .sort((a, b) => b.score - a.score);
      const chosen = (
        ranked.length
          ? ranked
          : candidates.filter((c) => !/[:;]$/.test(c.sentence))
      ).slice(0, 1);

      if (!chosen.length) return null;
      const primarySentence = chosen[0]?.sentence || text;
      const derived = deriveStandaloneConcept(
        chosen[0]?.block.text || text,
        primarySentence,
        group.title,
        isFaq,
      );

      const rawTitle = clean(derived.title).replace(/:\s+using\b.*$/i, "");
      const title =
        isFaq || rawTitle.endsWith("?")
          ? rawTitle
          : stripTrailingCliffhangers(
              rawTitle
                .replace(/\s+and (?:why|how)\b.*$/i, "")
                .replace(/:\s+(?:best|longer|more|top|key)$/i, ""),
            ).replace(/[\s,&:–—-]+$/, "");

      const detail = (derived.detailOverride || primarySentence).trim();

      return {
        id: `point-${sourceId(`${section.id}:${i}:${title}`)}`,
        badge: "",
        title: clean(title),
        detail: detail.replace(/^\p{Ll}/u, (c) => c.toUpperCase()),
        metricValue: "",
        sourceBlockIds: [chosen[0]?.block.id || first.id],
      };
    })
    .filter((n): n is NonNullable<typeof n> =>
      Boolean(n && n.title && n.detail && norm(n.title) !== norm(n.detail)),
    );

  // Assign sequential badges AFTER filtering so badge numbering can never skip (e.g. 01, 02, 04)
  const points = rawPoints.map((pt, idx) => ({
    ...pt,
    badge: isFaq
      ? `Q${idx + 1}`
      : pt.title.match(/^(AEO|GEO|SEO|AI|ROI|KPI|CTA|URL|FAQ)\b/)?.[1] ||
        String(idx + 1).padStart(2, "0"),
  }));
  const nodes = assignDistinctSectionIcons(points.slice(0, 6), section.title);
  const omittedPoints = Math.max(0, points.length - nodes.length);
  const warnings: string[] = [];
  if (section.role !== "content")
    warnings.push(
      "This section appears to be an introduction or promotional material. Choose a substantive section for an educational infographic.",
    );
  if (nodes.length < 2)
    warnings.push(
      "Not enough explanatory source text was found. Paste the section body or choose another section.",
    );
  if (omittedPoints)
    warnings.push(
      `${omittedPoints} additional source points remain in the source panel. Split this section into another infographic if needed.`,
    );
  if (section.blocks.some((b) => b.kind === "table"))
    warnings.push(
      "Table rows retain their column labels. The full table is available in the source panel.",
    );
  return {
    nodes,
    brief: {
      sectionId: section.id,
      sourceUrl,
      relationship:
        /step[- ]by[- ]step|^step\s*\d|\bworkflow\b|\bprocess\b|how to /i.test(
          section.title,
        )
          ? "sequence"
          : "concepts",
      sourceBlocks: section.blocks,
      excludedBlocks: excluded,
      omittedPoints,
      warnings,
    },
  };
}
export function sectionFromText(
  title: string,
  text: string,
  id = `text-${sourceId(text)}`,
): ArticleSourceSection {
  let heading = "";
  const blocks = text
    .split(/\n+/)
    .map((s, i) => {
      const m = s.match(/^#{2,4}\s+(.+)/);
      if (m) heading = clean(m[1]);
      const value = clean(s.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""));
      return {
        id: `text-${sourceId(`${id}:${i}:${value}`)}`,
        kind: m ? ("heading" as const) : /^\s*(?:[-*•]|\d+[.)])\s+/.test(s) ? ("list" as const) : ("paragraph" as const),
        text: m ? heading : value,
        heading: heading || undefined,
      };
    })
    .filter((b) => b.text);
  return { id, title, blocks, role: "content" };
}
export function withPrismLayout(
  config: BlogInfographicConfig,
  layout: PrismLayout,
): BlogInfographicConfig {
  const spec = prismLayoutSpec(layout);
  return {
    ...config,
    visualEngine: "prism-antv",
    prismLayout: spec.id,
    aspectRatio: spec.ratio,
    templateSlug: `prism-${spec.id}`,
    templateName: spec.name,
    renderedPngDataUrl: undefined,
    renderedSvgMarkup: undefined,
  };
}
/** Relationships and content intent select geometry; incompatible layouts are never forced. */
export function recommendPrismLayout(
  brief: VisualBrief,
  points: number,
  topicText = "",
  usedLayouts?: PrismLayout[],
  sectionBody = "",
  sectionIndex?: number,
): PrismLayout {
  const fit = getSectionVisualFitProfile({
    title: topicText,
    nodeCount: points,
    relationship: brief.relationship,
  });
  return selectDiversePrismLayout({
    compatibleLayouts: fit.compatibleLayouts,
    usedLayouts,
    sectionTitle: topicText,
    sectionBody,
    nodeCount: points,
    sectionIndex,
  });
}

function buildConceptVariantForLayout(
  baseCard: BlogInfographicConfig,
  layout: PrismLayout,
  conceptNumber: number,
  isFaq: boolean,
): InfographicConceptAlternative {
  const spec = prismLayoutSpec(layout);
  const headlineBase = baseCard.headline.split(":")[0].trim() || baseCard.headline;
  const rawNodes = baseCard.nodes;

  const slicedNodes =
    layout === "split-equation"
      ? rawNodes.slice(0, 2)
      : layout === "pipeline-flow"
        ? rawNodes.slice(0, 4)
        : layout === "kpi-bento"
          ? rawNodes.slice(0, 5)
          : layout === "comparison" && rawNodes.length % 2 === 1
            ? rawNodes.slice(0, Math.max(2, rawNodes.length - 1))
            : rawNodes.slice(0, 6);

  const styledNodes = slicedNodes.map((n, i, arr) => {
    if (isFaq) {
      return { ...n, badge: `Q${i + 1}` };
    }
    let badge = String(i + 1).padStart(2, "0");
    if (layout === "kpi-bento") badge = `KPI 0${i + 1}`;
    else if (layout === "pipeline-flow") {
      badge = i === 0 ? "START" : i === arr.length - 1 ? "RESULT" : `STEP 0${i + 1}`;
    } else if (layout === "funnel-stages") badge = `STAGE 0${i + 1}`;
    else if (layout === "winding-roadmap") badge = `STOP 0${i + 1}`;
    else if (layout === "cycle-wheel") badge = `PHASE ${i + 1}`;
    else if (layout === "pyramid-tiers") badge = `TIER ${i + 1}`;
    else if (layout === "split-equation") badge = `PART ${i + 1}`;
    else if (layout === "before-after") badge = i % 2 === 0 ? "BEFORE" : "AFTER";
    else if (layout === "quadrant-matrix") badge = `0${i + 1}`;
    else if (layout === "hierarchy-tree") badge = `NODE ${i + 1}`;
    else if (layout === "zigzag-flowchart" || layout === "timeline") {
      badge = `STEP 0${i + 1}`;
    }
    return { ...n, badge };
  });

  const metaByLayout: Record<
    PrismLayout,
    {
      headline: string;
      subheadline: string;
      eyebrow: string;
      calloutBadge: string;
      calloutText: string;
      scene: string;
    }
  > = {
    "pie-chart": {
      headline: `${headlineBase}: Share & Composition`,
      subheadline:
        baseCard.subheadline ||
        `Proportional breakdown of the key components driving ${headlineBase}.`,
      eyebrow: "COMPOSITION · SEGMENTED PIE CHART",
      calloutBadge: "DATA SIGNAL",
      calloutText: `Compare all ${styledNodes.length} slices of ${headlineBase.slice(0, 32)} at a glance.`,
      scene: "donut-ring-analytics",
    },
    "vertical-bars": {
      headline: `${headlineBase}: Comparative Column Chart`,
      subheadline:
        baseCard.subheadline ||
        `Side-by-side column comparison highlighting top priorities across ${headlineBase}.`,
      eyebrow: "BENCHMARKS · VERTICAL BAR CHART",
      calloutBadge: "KEY METRIC",
      calloutText: `Prioritize the highest-impact columns across ${headlineBase.slice(0, 32)}.`,
      scene: "horizontal-bar-benchmark",
    },
    "winding-roadmap": {
      headline: `${headlineBase}: Milestone Roadmap`,
      subheadline:
        baseCard.subheadline ||
        `Follow the sequential stops from initial setup to execution across ${headlineBase}.`,
      eyebrow: "JOURNEY · WINDING MILESTONE ROADMAP",
      calloutBadge: "ROADMAP",
      calloutText: `Complete each milestone stop in sequence to build momentum on ${headlineBase.slice(0, 28)}.`,
      scene: "editorial-workflow-pipeline",
    },
    "stat-bars": {
      headline: `${headlineBase}: Ranked Signal Breakdown`,
      subheadline:
        baseCard.subheadline ||
        `Visualizing the ranked signals and drivers behind ${headlineBase}.`,
      eyebrow: "DATA & SIGNAL BREAKDOWN",
      calloutBadge: "DATA SIGNAL",
      calloutText: `Compare all ${styledNodes.length} drivers of ${headlineBase.slice(0, 32)} before prioritizing work.`,
      scene: "horizontal-bar-benchmark",
    },
    "donut-breakdown": {
      headline: `${headlineBase}: Core Breakdown`,
      subheadline:
        baseCard.subheadline ||
        `How the core pillars of ${headlineBase} compose a complete strategy.`,
      eyebrow: "COMPOSITION · DONUT BREAKDOWN",
      calloutBadge: "CORE MIX",
      calloutText: `Review every pillar of ${headlineBase.slice(0, 32)} to keep decisions aligned.`,
      scene: "donut-ring-analytics",
    },
    "kpi-bento": {
      headline: `${headlineBase}: Key Signal Dashboard`,
      subheadline:
        baseCard.subheadline ||
        `Executive scorecard highlighting the vital levers of ${headlineBase}.`,
      eyebrow: isFaq ? "FAQ QUICK SCORECARD" : "EXECUTIVE METRICS · KPI BENTO",
      calloutBadge: isFaq ? "QUICK ANSWER" : "KEY TAKEAWAY",
      calloutText: `Review all ${styledNodes.length} headline signals for ${headlineBase.slice(0, 32)}.`,
      scene: "analytics-benchmark-telemetry",
    },
    "pipeline-flow": {
      headline: `${headlineBase}: Execution Pipeline`,
      subheadline:
        baseCard.subheadline ||
        `How ${headlineBase} flows horizontally from input to measurable output.`,
      eyebrow: "STEP-BY-STEP EXECUTION FLOW",
      calloutBadge: "FLOW RULE",
      calloutText: `Execute each stage of ${headlineBase.slice(0, 32)} in sequence.`,
      scene: "editorial-workflow-pipeline",
    },
    "funnel-stages": {
      headline: `${headlineBase}: Stage-by-Stage Funnel`,
      subheadline:
        baseCard.subheadline ||
        `Narrowing focus across ${styledNodes.length} progressive stages of ${headlineBase}.`,
      eyebrow: "CONVERSION · TAPERED FUNNEL",
      calloutBadge: "FUNNEL RULE",
      calloutText: `Eliminate drop-off at every stage of ${headlineBase.slice(0, 32)}.`,
      scene: "conversion-funnel-velocity",
    },
    "zigzag-flowchart": {
      headline: `${headlineBase}: Decision Flowchart`,
      subheadline:
        baseCard.subheadline ||
        `Step-by-step decision checkpoints for executing ${headlineBase}.`,
      eyebrow: "WORKFLOW · DECISION FLOWCHART",
      calloutBadge: "FLOW RULE",
      calloutText: `Validate each checkpoint before moving forward in ${headlineBase.slice(0, 30)}.`,
      scene: "decision-flowchart-nodes",
    },
    timeline: {
      headline: `${headlineBase}: Chronological Timeline`,
      subheadline:
        baseCard.subheadline ||
        `Key milestones and phases shaping ${headlineBase} over time.`,
      eyebrow: "PROGRESSION · MILESTONE TIMELINE",
      calloutBadge: "MILESTONES",
      calloutText: `Track each phase of ${headlineBase.slice(0, 32)} from start to finish.`,
      scene: "evolution-timeline-arc",
    },
    "cycle-wheel": {
      headline: `${headlineBase}: Continuous Flywheel`,
      subheadline:
        baseCard.subheadline ||
        `How ${headlineBase} reinforces itself in a recurring optimization loop.`,
      eyebrow: "CONTINUOUS LOOP · FLYWHEEL",
      calloutBadge: "LOOP RULE",
      calloutText: `Revisit each phase of ${headlineBase.slice(0, 32)} whenever criteria change.`,
      scene: "continuous-flywheel-cycle",
    },
    "pyramid-tiers": {
      headline: `${headlineBase}: Strategic Priority Pyramid`,
      subheadline:
        baseCard.subheadline ||
        `Layering ${headlineBase} from core foundation up to top-tier impact.`,
      eyebrow: "STRATEGIC PYRAMID · PRIORITY TIERS",
      calloutBadge: "FOUNDATION",
      calloutText: `Build the base layer of ${headlineBase.slice(0, 32)} firmly before scaling.`,
      scene: "stacked-pyramid-tiers",
    },
    "hierarchy-tree": {
      headline: `${headlineBase}: System Architecture Tree`,
      subheadline:
        baseCard.subheadline ||
        `How each component branches cleanly from ${headlineBase}.`,
      eyebrow: "ARCHITECTURE · HIERARCHY TREE",
      calloutBadge: "ARCHITECTURE",
      calloutText: `Align every branch of ${headlineBase.slice(0, 32)} under one clear structure.`,
      scene: "hierarchy-org-tree",
    },
    "before-after": {
      headline: `${headlineBase}: Before vs. After Shift`,
      subheadline:
        baseCard.subheadline ||
        `Contrasting the old approach against modern execution in ${headlineBase}.`,
      eyebrow: "TRANSFORMATION · BEFORE VS AFTER",
      calloutBadge: "SHIFT",
      calloutText: `Upgrade every legacy step of ${headlineBase.slice(0, 32)} systematically.`,
      scene: "before-after-transform",
    },
    comparison: {
      headline: `${headlineBase}: Side-by-Side Comparison`,
      subheadline:
        baseCard.subheadline ||
        `Directly comparing both perspectives across ${headlineBase}.`,
      eyebrow: "COMPARISON · SIDE BY SIDE",
      calloutBadge: "KEY CONTRAST",
      calloutText: `Weigh both sides of ${headlineBase.slice(0, 32)} before committing.`,
      scene: "side-by-side-comparison-scale",
    },
    "split-equation": {
      headline: `${headlineBase}: Complete 2-Part Formula`,
      subheadline:
        baseCard.subheadline ||
        `Combining both pillars of ${headlineBase} into one clear view.`,
      eyebrow: isFaq ? "FAQ · 2-PART SUMMARY" : "CORE FORMULA · 2-PART DEFINITION",
      calloutBadge: isFaq ? "SUMMARY" : "DEFINITION",
      calloutText: `${headlineBase.slice(0, 26)} = ${styledNodes[0]?.title.slice(0, 20) || "Part 1"} + ${styledNodes[1]?.title.slice(0, 20) || "Part 2"}`,
      scene: "side-by-side-comparison-scale",
    },
    "quadrant-matrix": {
      headline: isFaq ? baseCard.headline : `${headlineBase}: Reference Matrix`,
      subheadline:
        baseCard.subheadline ||
        `Structured grid view organizing all ${styledNodes.length} items of ${headlineBase}.`,
      eyebrow: isFaq ? "FAQ MATRIX · QUICK ANSWERS" : "STRATEGIC MATRIX · CORE GRID",
      calloutBadge: isFaq ? "FAQ SUMMARY" : "MATRIX RULE",
      calloutText: isFaq
        ? `Scan every core question on ${headlineBase.slice(0, 30)} in one shareable grid.`
        : `Cover every quadrant of ${headlineBase.slice(0, 32)} for complete clarity.`,
      scene: "quadrant-priority-matrix",
    },
    checklist: {
      headline: isFaq ? baseCard.headline : `${headlineBase}: Action Checklist`,
      subheadline:
        baseCard.subheadline ||
        `Clear, scannable checklist covering every essential point of ${headlineBase}.`,
      eyebrow: isFaq ? "FAQ PLAYBOOK · KEY QUESTIONS" : "ACTION PLAYBOOK · CHECKLIST",
      calloutBadge: isFaq ? "FAQ GUIDE" : "CHECKLIST",
      calloutText: isFaq
        ? `Use these verified answers to navigate ${headlineBase.slice(0, 32)} confidently.`
        : `Verify every item on this ${headlineBase.slice(0, 28)} checklist before publishing.`,
      scene: "qa-checklist-verification",
    },
    editorial: {
      headline: isFaq ? baseCard.headline : `${headlineBase}: Editorial Playbook`,
      subheadline:
        baseCard.subheadline ||
        `Clean editorial overview summarizing all ${styledNodes.length} points of ${headlineBase}.`,
      eyebrow: isFaq ? "FAQ GUIDE · CLEAR ANSWERS" : "EDITORIAL PLAYBOOK · OVERVIEW",
      calloutBadge: isFaq ? "KEY ANSWERS" : "TAKEAWAY",
      calloutText: `Keep all ${styledNodes.length} points of ${headlineBase.slice(0, 32)} front of mind.`,
      scene: "editorial-cards-overview",
    },
    ribbon: {
      headline: isFaq ? baseCard.headline : `${headlineBase}: Visual Playbook Bands`,
      subheadline:
        baseCard.subheadline ||
        `Alternating editorial bands breaking down ${headlineBase} cleanly.`,
      eyebrow: isFaq ? "FAQ BANDS · KEY ANSWERS" : "VISUAL PLAYBOOK · RIBBON BANDS",
      calloutBadge: isFaq ? "Q&A GUIDE" : "PLAYBOOK",
      calloutText: `Review each band of ${headlineBase.slice(0, 32)} in sequence.`,
      scene: "alternating-ribbon-band",
    },
    constellation: {
      headline: `${headlineBase}: Connected Pillars`,
      subheadline:
        baseCard.subheadline ||
        `How every core pillar connects around ${headlineBase}.`,
      eyebrow: "ECOSYSTEM · CONNECTED PILLARS",
      calloutBadge: "CORE HUB",
      calloutText: `Every pillar reinforces the others across ${headlineBase.slice(0, 30)}.`,
      scene: "connected-constellation-hub",
    },
  };

  const meta = metaByLayout[layout];
  return {
    id: `${baseCard.sectionId}-concept-${conceptNumber}`,
    label: `Concept ${conceptNumber} · ${spec.name}`,
    archetypeLabel: spec.name,
    prismLayout: layout,
    headline: meta.headline,
    subheadline: meta.subheadline,
    eyebrowLabel: meta.eyebrow,
    calloutBadge: meta.calloutBadge,
    calloutText: meta.calloutText,
    comparisonLabels:
      layout === "comparison" || layout === "before-after"
        ? baseCard.comparisonLabels ||
          (layout === "before-after" ? ["Before", "After"] : undefined)
        : undefined,
    sceneIllustration: meta.scene,
    nodes: styledNodes,
  };
}

/**
 * Generates up to 4 genuinely compatible visual concepts per section drawn
 * STRICTLY from `getRecommendedLayoutsForConfig(baseCard).compatibleLayouts`
 * so incompatible archetypes (e.g., Funnel/Pyramid/Pie on FAQs) are never forced.
 */
export function buildSectionConceptAlternatives(
  baseCard: BlogInfographicConfig,
  _articleTitle?: string,
): InfographicConceptAlternative[] {
  const fit = getRecommendedLayoutsForConfig(baseCard);
  const isFaq = fit.intent === "faq";
  const primaryLayout = baseCard.prismLayout || fit.compatibleLayouts[0] || "editorial";

  const alt1: InfographicConceptAlternative = {
    id: `${baseCard.sectionId}-concept-1`,
    label: `Concept 1 · ${prismLayoutSpec(primaryLayout).name}`,
    archetypeLabel: prismLayoutSpec(primaryLayout).name,
    prismLayout: primaryLayout,
    headline: baseCard.headline,
    subheadline: baseCard.subheadline,
    eyebrowLabel: baseCard.eyebrowLabel,
    calloutBadge: baseCard.calloutBadge,
    calloutText: baseCard.calloutText,
    comparisonLabels: baseCard.comparisonLabels,
    sceneIllustration: baseCard.sceneIllustration,
    nodes: baseCard.nodes,
  };

  const compatibleRest = fit.compatibleLayouts
    .filter((l) => l !== primaryLayout)
    .slice(0, 3);

  const others = compatibleRest.map((layout, idx) =>
    buildConceptVariantForLayout(baseCard, layout, idx + 2, isFaq),
  );

  return [alt1, ...others];
}

export function buildAllArticleSectionVisuals(
  sections: ArticleSourceSection[],
  options: {
    sourceUrl?: string;
    domain?: string;
    articleTitle?: string;
    coverage?: ArticleSourceCoverage;
    baseConfig?: BlogInfographicConfig;
    brandTheme?: WebsiteBrandHint;
    includeUniversalOverview?: boolean;
  } = {},
): BlogInfographicConfig[] {
  const base = options.baseConfig || createPrismSample();
  const inferredArticleTitle =
    options.articleTitle ||
    sections.find((s) => s.role === "introduction")?.title ||
    sections[0]?.title;

  const contentCandidates = sections
    .filter(
      (s) =>
        s.role === "content" &&
        classifySectionArchetype(s, inferredArticleTitle).archetype !== "skip",
    )
    .map((section) => ({
      section,
      intel: classifySectionArchetype(section, inferredArticleTitle),
      visual: buildSectionVisual(section, options.sourceUrl),
    }))
    .filter((item) => item.visual.nodes.length >= 2);

  const pool =
    contentCandidates.length > 0
      ? contentCandidates
      : sections
          .map((section) => ({
            section,
            intel: classifySectionArchetype(section, inferredArticleTitle),
            visual: buildSectionVisual(section, options.sourceUrl),
          }))
          .filter((item) => item.visual.nodes.length >= 2);

  const selected = pool.slice(0, 12);
  const total = selected.length;
  const paletteCycle: BlogInfographicConfig["paletteId"][] = [
    "indigo-cyber",
    "blue-trust",
    "emerald-growth",
    "violet-saas",
    "amber-executive",
    "cyan-tech",
    "rose-editorial",
    "slate-minimal",
  ];
  const patternCycle = BACKGROUND_PATTERNS.map((p) => p.id);
  const cardStyleCycle = CARD_STYLES.map((c) => c.id);
  const depthCycle = ["soft", "raised", "layered"] as const;

  const hint = options.brandTheme;
  const isNewDomainExtraction = Boolean(options.domain || options.sourceUrl || hint);
  let prevLayout: PrismLayout | undefined;
  const usedLayoutsInArticle = new Set<PrismLayout>();

  const sectionVisuals = selected.map(({ section, intel, visual }, idx) => {
    const nodesForSection = visual.nodes;
    const nCount = nodesForSection.length;
    let comparisonLabels: [string, string] | undefined;

    const rawComparisonCandidate =
      intel.archetype === "comparison" ||
      /\b(vs\.?|versus|compare|comparison|difference|trade-off|two revolutions|two worlds|two meanings)\b/i.test(
        section.title,
      );
    const derivedLabels = rawComparisonCandidate
      ? extractComparisonLabels(section.title, nodesForSection)
      : undefined;
    const rightSideToken = derivedLabels?.[1]?.toLowerCase().split(/\s+/)[0] || "";
    const hasBothComparisonSides =
      Boolean(derivedLabels) &&
      (!/vs|versus/i.test(section.title) ||
        nodesForSection.some(
          (n, ni) =>
            ni % 2 === 1 &&
            rightSideToken.length >= 2 &&
            `${n.title} ${n.detail}`.toLowerCase().includes(rightSideToken),
        ));

    const fit = getSectionVisualFitProfile({
      title: section.title,
      nodeTitles: nodesForSection.map((n) => n.title),
      nodeDetails: nodesForSection.map((n) => n.detail),
      nodeBadges: nodesForSection.map((n) => n.badge),
      nodeMetrics: nodesForSection.map((n) => n.metricValue || ""),
      nodeCount: nCount,
      isFaqHint: intel.isFaq,
      relationship: visual.brief.relationship,
      hasBothComparisonSides,
      archetype: intel.archetype,
    });

    const pickUnused = (optionsList: PrismLayout[]): PrismLayout => {
      const fresh = optionsList.find(
        (l) => l !== prevLayout && !usedLayoutsInArticle.has(l),
      );
      if (fresh) return fresh;
      return optionsList.find((l) => l !== prevLayout) || optionsList[0];
    };

    const layout: PrismLayout = pickUnused(fit.compatibleLayouts);
    if (
      (layout === "comparison" || layout === "before-after") &&
      derivedLabels
    ) {
      comparisonLabels = derivedLabels;
    }
    prevLayout = layout;
    usedLayoutsInArticle.add(layout);

    const paletteId =
      idx === 0 &&
      base.paletteId !== "blue-trust" &&
      (!hint?.isDark || base.paletteId === "indigo-cyber")
        ? base.paletteId
        : paletteCycle[idx % paletteCycle.length];

    const adjustedTitle =
      visual.brief.omittedPoints > 0
        ? section.title.replace(/^\d+(?=\s)/, (count) =>
            Number(count) === visual.nodes.length + visual.brief.omittedPoints
              ? String(visual.nodes.length)
              : count,
          )
        : section.title;
    const { headline, subheadline } = sectionHeadline(
      adjustedTitle,
      nodesForSection,
      inferredArticleTitle,
    );
    const autoHighlights = extractHeadlineHighlightPhrases(headline).join(", ");
    const domainLabel = (
      hint?.siteName ||
      options.domain ||
      "Article Playbook"
    ).slice(0, 32);

    const cardStyle = intel.isFaq
      ? "bordered-bento"
      : cardStyleCycle[idx % cardStyleCycle.length];
    const eyebrowLabel = intel.isFaq
      ? intel.recommendedEyebrow || "FAQ PLAYBOOK · KEY QUESTIONS"
      : total > 1
        ? `SECTION ${String(idx + 1).padStart(2, "0")} · ${domainLabel.toUpperCase()}`
        : undefined;

    // Prevent cross-website signature/logo leakage: when extracting a domain/URL,
    // use ONLY the extracted domain/brandTheme, never stale signature/logo from a previous site.
    const cleanSignatureName = isNewDomainExtraction
      ? hint?.siteName || options.domain || ""
      : base.signature?.name || hint?.siteName || options.domain || "";
    const cleanLogoDataUrl = isNewDomainExtraction
      ? hint?.logoDataUrl
      : base.brand?.logoDataUrl || hint?.logoDataUrl;

    const compiledCard = runInfographicQaCritic(
      withPrismLayout(
        {
          ...base,
          id: `sec-vis-${section.id}-${idx + 1}`,
          sectionId: section.id,
          paletteId,
          headline,
          subheadline,
          highlightWords: autoHighlights,
          eyebrowLabel,
          centerLabel: undefined,
          calloutText: undefined,
          calloutBadge: undefined,
          comparisonLabels: comparisonLabels || undefined,
          slideCounter:
            total > 1
              ? `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`
              : undefined,
          backgroundPattern: patternCycle[idx % patternCycle.length],
          cardStyle,
          fontFamily: base.fontFamily || "inter-jakarta",
          secondaryAccent:
            hint?.secondaryAccent || hint?.accent || base.secondaryAccent,
          depth: {
            preset: depthCycle[idx % depthCycle.length],
            strength: 65,
          },
          nodes: nodesForSection,
          visualBrief: {
            ...visual.brief,
            articleCoverage: options.coverage,
          },
          footerSourceLabel: options.domain
            ? `Source: ${options.domain}`
            : base.footerSourceLabel,
          altText: `${headline}: ${nodesForSection.map((n) => n.title).join("; ")}`,
          extractedBrand: hint || (isNewDomainExtraction ? undefined : base.extractedBrand),
          signature: {
            ...normalizeSignature(base.signature),
            name: cleanSignatureName,
            showLogo: Boolean(cleanLogoDataUrl),
          },
          brand: {
            ...base.brand,
            logoDataUrl: cleanLogoDataUrl,
            ...(base.brand?.customColors && !isNewDomainExtraction
              ? { customColors: base.brand.customColors }
              : hint?.accent
                ? {
                    customColors: brandSectionVariantColors(
                      hint.accent,
                      hint.secondaryAccent,
                      idx,
                      Boolean(hint.isDark ?? true),
                    ),
                  }
                : { customColors: undefined }),
          },
        },
        layout,
      ),
      inferredArticleTitle,
    );

    const alternatives = buildSectionConceptAlternatives(
      compiledCard,
      inferredArticleTitle,
    );
    return {
      ...compiledCard,
      conceptAlternatives: alternatives,
      activeConceptId: alternatives[0]?.id,
    };
  });
  const overview =
    aiSeoOverview(sections, base, options.sourceUrl) ||
    (options.includeUniversalOverview
      ? buildUniversalArticleOverview(
          sections,
          sectionVisuals,
          base,
          options.sourceUrl,
          options.domain,
        )
      : undefined);
  return overview ? [overview, ...sectionVisuals] : sectionVisuals;
}

/**
 * Cycles a section infographic through a fresh compatible combination of layout,
 * procedural background pattern, card surface style, and 2-tone highlights.
 */
export function shuffleInfographicVisualVariation(
  config: BlogInfographicConfig,
  step = 1,
): BlogInfographicConfig {
  const fit = getRecommendedLayoutsForConfig(config);
  const compatibleLayouts = fit.compatibleLayouts.length
    ? fit.compatibleLayouts
    : PRISM_LAYOUTS.filter(
        (l) => l.id !== "comparison" || config.nodes.length % 2 === 0,
      ).map((l) => l.id);
  const currLayoutIdx = Math.max(
    0,
    compatibleLayouts.indexOf(config.prismLayout || "editorial"),
  );
  const nextLayout =
    compatibleLayouts[(currLayoutIdx + step) % compatibleLayouts.length];

  const patterns = BACKGROUND_PATTERNS.map((p) => p.id);
  const currPatIdx = Math.max(
    0,
    patterns.indexOf(config.backgroundPattern || "dots-glow"),
  );
  const nextPattern = patterns[(currPatIdx + step) % patterns.length];

  const styles = CARD_STYLES.map((c) => c.id);
  const currStyleIdx = Math.max(
    0,
    styles.indexOf(config.cardStyle || "glass-editorial"),
  );
  const nextStyle = styles[(currStyleIdx + step) % styles.length];

  const highlights =
    config.highlightWords ??
    extractHeadlineHighlightPhrases(config.headline).join(", ");

  return withPrismLayout(
    {
      ...config,
      backgroundPattern: nextPattern,
      cardStyle: nextStyle,
      highlightWords: highlights,
    },
    nextLayout,
  );
}

/** A short definition can carry its own headline when it names the subject. */
function sectionHeadline(
  title: string,
  nodes: BlogInfographicNodeItem[],
  articleTitle?: string,
) {
  const subject = clean(title).match(/^what (?:is|are) (?:an?\s+|the\s+)?(.+?)\?$/i)?.[1];
  const answer =
    subject &&
    nodes
      .map((node) => clean(node.detail))
      .find(
        (detail) =>
          detail.length <= 84 &&
          norm(detail).startsWith(norm(subject) + " ") &&
          /[.!]$/.test(detail),
      );
  if (answer) {
    return { headline: answer.replace(/[.!]$/, ""), subheadline: "" };
  }
  if (subject && nodes.length >= 2) {
    const k1 = clean(nodes[0].title).slice(0, 24);
    const k2 = clean(nodes[1].title).slice(0, 24);
    if (k1 && k2 && !k1.endsWith("?") && !k2.endsWith("?")) {
      return {
        headline: `${subject}: ${k1} & ${k2}`,
        subheadline: `Core pillars and practical execution for ${subject}.`,
      };
    }
  }
  return synthesizeInfographicHeadlineAndSubheadline(title, articleTitle);
}

const INTERNAL_TEMPLATE_NAMES_RE =
  /\b(?:Executive KPI bento|Editorial atlas|Prism editorial|Modern bento|Zigzag flowchart|Split equation)\b/gi;

/**
 * Strips Markdown pipe-table rows, fenced code blocks, raw spreadsheet formulas,
 * checkboxes, horizontal rules, and emojis before extracting infographic card copy
 * so raw syntax never leaks into a rendered PNG.
 */
export function stripVisualNoiseFromMarkdown(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(/^\s*\|.*\|\s*$/gm, "")
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, "")
    .replace(/`?=\s*(?:IF|VLOOKUP|XLOOKUP|SUMIFS?|COUNTIFS?|INDEX|MATCH)\([^`\n]+\)`?/gi, "")
    .replace(/^(\s*[-*+]\s+)\[(?:x|X|\s)?\]\s+/gm, "$1")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\uFE0F]/gu, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Identifies final conclusion / wrap-up / next-steps H2 headings where
 * generating an infographic adds visual clutter instead of instructional value.
 * Structurally treats the final H2 as the closing section whenever totalSections >= 3
 * (even when the closing H2 uses a natural, topic-specific heading).
 */
export function isConclusionSectionHeading(
  heading: string,
  sectionIndex?: number,
  totalSections?: number,
): boolean {
  if (
    typeof sectionIndex === "number" &&
    typeof totalSections === "number" &&
    totalSections >= 3 &&
    sectionIndex === totalSections - 1
  ) {
    return true;
  }
  const clean = (heading || "").trim();
  return /^(?:conclusion|final\s+thoughts|wrapping\s+up|closing\s+thoughts|in\s+closing|summary\s*(?:&|and)\s*(?:key\s+)?takeaways?|key\s+takeaways?\s*(?:&|and)\s*(?:practical\s+)?next\s+steps|next\s+steps\s+for\b|putting\b.+\binto\s+practice)\b/i.test(
    clean,
  );
}

const DANGLING_END_WORDS_RE =
  /\b(?:and|or|but|the|a|an|your|our|their|my|its|this|that|these|those|for|with|to|of|in|on|at|by|from|into|via|as|is|are|was|were|be|must|can|will|should|covering|ensure|verify|verifiable|including|using|such)\s*$/i;

function polishInfographicPhrase(text: string, maxLen: number): string {
  let clean = (text || "")
    .replace(INTERNAL_TEMPLATE_NAMES_RE, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  let wasTruncated = false;
  if (clean.length > maxLen) {
    wasTruncated = true;
    const cut = clean.slice(0, maxLen);
    const lastPeriod = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (lastPeriod >= Math.floor(maxLen * 0.5)) {
      clean = cut.slice(0, lastPeriod + 1).trim();
    } else {
      const lastSpace = cut.lastIndexOf(" ");
      clean = (lastSpace > maxLen * 0.5 ? cut.slice(0, lastSpace) : cut).trim();
    }
  }
  // Never end with ellipsis or dangling connector punctuation; only prune trailing connector words
  // when the phrase was actually truncated (preserving complete headings like "Not Bolted On").
  for (let pass = 0; pass < 3; pass++) {
    let next = clean.replace(/(?:\.\.\.|…|&|,|;|:|-|—)+$/g, "").trim();
    if (wasTruncated) {
      next = next
        .replace(DANGLING_END_WORDS_RE, "")
        .replace(/(?:\.\.\.|…|&|,|;|:|-|—)+$/g, "")
        .trim();
    }
    if (next === clean || next.length < 6) break;
    clean = next;
  }
  return clean;
}

/** Direct writer adapter. It consumes section bodies, never re-scrapes generated article HTML. */
export function visualFromWriterSection(
  section: BlogSectionNode,
  options?: {
    usedLayouts?: PrismLayout[];
    sectionIndex?: number;
    totalSections?: number;
    forceDiverseLayout?: boolean;
  },
): BlogInfographicConfig {
  if (
    isConclusionSectionHeading(
      section.h2Text,
      options?.sectionIndex,
      options?.totalSections,
    )
  ) {
    return {
      ...section.infographicConfig,
      nodes: [],
      altText: "",
    };
  }

  const rawText = [
    section.bodyMarkdown,
    ...section.subHeadings
      .filter((s) => s.bodyMarkdown.trim())
      .map((s) => `### ${s.h3Text}\n${s.bodyMarkdown}`),
  ]
    .filter(Boolean)
    .join("\n\n");
  const text = stripVisualNoiseFromMarkdown(rawText);
  const result = buildSectionVisual(
    sectionFromText(section.h2Text, text, section.id),
  );
  const existingLayout = section.infographicConfig.prismLayout;
  const shouldRebalance =
    !existingLayout ||
    options?.forceDiverseLayout ||
    Boolean(options?.usedLayouts?.includes(existingLayout));
  const chosenLayout = shouldRebalance
    ? recommendPrismLayout(
        result.brief,
        result.nodes.length,
        section.h2Text,
        options?.usedLayouts,
        text,
        options?.sectionIndex,
      )
    : existingLayout;

  const built = runInfographicQaCritic(
    withPrismLayout(
      {
        ...section.infographicConfig,
        ...sectionHeadline(section.h2Text, result.nodes),
        nodes: result.nodes,
        visualBrief: result.brief,
      },
      chosenLayout,
    ),
  );
  const standalone = sanitizeInfographicConfigForStandalone(built);
  const polishedNodes = standalone.nodes.map((node) => ({
    ...node,
    title: polishInfographicPhrase(node.title, 54),
    detail: polishInfographicPhrase(node.detail, 140),
  }));
  const cleanHeadline = polishInfographicPhrase(standalone.headline || section.h2Text, 78);
  const nodeSummary = polishedNodes
    .slice(0, 4)
    .map((n) => n.title)
    .filter(Boolean)
    .join(", ");
  const accurateAltText = polishInfographicPhrase(
    nodeSummary ? `${cleanHeadline}: ${nodeSummary}` : cleanHeadline,
    125,
  );
  return {
    ...standalone,
    headline: cleanHeadline,
    nodes: polishedNodes,
    altText: accurateAltText,
  };
}
export function createPrismSample(): BlogInfographicConfig {
  return {
    id: "prism-example",
    sectionId: "sample-framework",
    templateId: 19,
    templateSlug: "prism-editorial",
    templateName: "Editorial atlas",
    visualEngine: "prism-antv",
    prismLayout: "editorial",
    headline: "Three sides of AI SEO",
    subheadline: "Different jobs. One clearer search strategy.",
    paletteId: "blue-trust",
    aspectRatio: "4:5",
    footerSourceLabel: "DoItWithAI.tools · Illustrative framework",
    altText:
      "Three complementary approaches: answer engine optimization, generative engine optimization and AI-assisted SEO.",
    nodes: [
      {
        id: "answer",
        badge: "AEO",
        title: "Answer the question",
        detail:
          "Answer engine optimization makes useful answers easy to find and understand. Lead with a direct explanation, then add context.",
        icon: "answer",
      },
      {
        id: "evidence",
        badge: "GEO",
        title: "Make the answer supportable",
        detail:
          "Generative engine optimization focuses on content that can inform AI-generated answers. Use original explanations and verifiable sources.",
        icon: "evidence",
      },
      {
        id: "assist",
        badge: "AI",
        title: "Improve the workflow",
        detail:
          "AI-assisted SEO supports research, drafting and analysis. Review its output for accuracy and usefulness before publishing.",
        icon: "workflow",
      },
    ],
  };
}
