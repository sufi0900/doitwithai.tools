import {
  getCloudflareAiBinding,
  readCloudflareRuntimeEnv,
} from "./cloudflare-image.server";
import type {
  InfographicStageIconKey,
  InfographicSurfacePreset,
  StatCardChartType,
  VisualMessengerProtocolTrace,
  WriterAiChecklistItem,
  WriterAiComparisonColumn,
  WriterAiImageGenerateRequest,
  WriterAiImageOverlay,
  WriterAiInfographicStageSlot,
  WriterAiOverlayLayout,
  WriterAiPillarColumn,
  WriterAiStatBarItem,
  WriterAiStatCard,
} from "./types";

export interface ArtDirectionPlan {
  imagePrompt: string;
  artDirectionSummary: string;
  overlay: WriterAiImageOverlay;
  directorSource:
    | "gemini-search-grounded"
    | "gemini-free"
    | "cloudflare-llama-70b"
    | "deterministic-director";
}

const NO_TEXT_SUFFIX =
  "authentic natural photography, zero text, no letters, no words, no numbers, no logos, no watermarks";

const LITERAL_METAPHOR_AND_TEXT_TRIGGERS =
  /\b(funnels?|pyramids?|timelines?|roadmaps?|flywheels?|pipelines?|comparisons?|vs\.?|versus|infographics?|charts?|diagrams?|graphs?|tables?|posters?|flyers?|slides?|typography|texts?|headlines?|subtitles?|labels?|captions?|numbers?|percentages?|words?|letters?|bullet\s*points?|bullets?|ui\s*cards?|watermarks?|logos?|venn|matrix|quadrant|swot|statistics?|statistical|data\s*viz|dashboard)\b/gi;

const ACRONYMS = new Set([
  "AI",
  "SEO",
  "AEO",
  "GEO",
  "SERP",
  "AIO",
  "CTR",
  "AISOV",
  "TOFU",
  "MOFU",
  "BOFU",
  "API",
  "CMS",
  "SaaS",
  "B2B",
  "B2C",
  "ROI",
  "KPI",
  "KPIs",
  "LLM",
  "LLMs",
  "NLP",
  "FAQ",
  "UI",
  "UX",
  "HTML",
  "JSON",
  "CWV",
  "SWOT",
  "CMU",
  "ISB",
]);

const VALID_ICON_KEYS: InfographicStageIconKey[] = [
  "search",
  "file-text",
  "settings",
  "target",
  "trending-up",
  "layers",
  "zap",
  "shield",
  "cpu",
  "globe",
  "bar-chart",
  "check-circle",
  "compass",
  "database",
  "code",
  "sparkles",
  "users",
  "lock",
  "rocket",
  "award",
  "book-open",
  "link",
  "lightbulb",
  "activity",
];

const STAGE_PALETTE: Array<{ hex: string; icon: InfographicStageIconKey }> = [
  { hex: "#38BDF8", icon: "search" },
  { hex: "#F97316", icon: "file-text" },
  { hex: "#10B981", icon: "cpu" },
  { hex: "#A855F7", icon: "target" },
  { hex: "#F43F5E", icon: "trending-up" },
];

const STAT_CARD_ACCENTS = ["#38BDF8", "#F97316", "#F59E0B", "#10B981"] as const;

/**
 * Anchors infographic multi-card accent series on the user's verified brand color
 * so stats, pillars, process steps, and timelines visibly match the connected website
 * instead of defaulting to hardcoded sky blue (#38BDF8).
 */
function deriveBrandSeriesAccents(brandAccentHex?: string): string[] {
  const clean =
    brandAccentHex && /^#[0-9a-f]{6}$/i.test(brandAccentHex.trim())
      ? brandAccentHex.trim().toUpperCase()
      : "#38BDF8";
  const baseDefaults = ["#38BDF8", "#F97316", "#10B981", "#A855F7", "#F43F5E"];
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const hslHex = (hue: number, sat: number, lit: number) => {
    const hh = ((hue % 1) + 1) % 1;
    const ss = Math.max(0.35, Math.min(0.88, sat));
    const ll = Math.max(0.42, Math.min(0.64, lit));
    const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
    const p = 2 * ll - q;
    const f = (t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    return `#${[f(hh + 1 / 3), f(hh), f(hh - 1 / 3)]
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()}`;
  };
  if (d === 0) return [clean, ...baseDefaults.slice(1)];
  return [
    clean,
    hslHex(h + 0.09, s * 0.92, l + 0.05),
    hslHex(h + 0.45, Math.max(0.55, s * 0.85), 0.54),
    hslHex(h - 0.11, s * 0.88, l - 0.04),
    hslHex(h + 0.55, Math.max(0.52, s * 0.82), 0.56),
  ];
}

function toDisplayTitle(raw: string): string {
  const words = raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean);
  return words
    .map((word, index) => {
      const cleanWord = word.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
      const upper = cleanWord.toUpperCase();
      if (ACRONYMS.has(upper)) return word.replace(cleanWord, upper);
      if (
        index > 0 &&
        word.length <= 3 &&
        /^(a|an|the|and|or|for|to|in|on|of|by|at|vs)$/i.test(word)
      ) {
        return word.toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function normalizeIconKey(
  raw: unknown,
  fallback: InfographicStageIconKey,
): InfographicStageIconKey {
  if (
    typeof raw === "string" &&
    VALID_ICON_KEYS.includes(raw.trim().toLowerCase() as InfographicStageIconKey)
  ) {
    return raw.trim().toLowerCase() as InfographicStageIconKey;
  }
  return fallback;
}

/**
 * Pixel-Perfect Guardrail #1:
 * Enforces crisp short hero metrics (<= 11 chars like "18%", "-58%", "17.8%→7.4%", "2.4×")
 * so the LLM can NEVER inject 3-line phrases like "42% more efficient" or "Content quality (24%)".
 */
export function normalizeShortHeroMetric(raw: string, fallback: string): string {
  const clean = raw.trim().replace(/\s+/g, " ");
  if (!clean) return fallback;
  if (clean.length <= 11 && /\d/.test(clean)) return clean;

  const rangeOrArrow = clean.match(
    /[+-]?\d+(?:\.\d+)?%?\s*(?:→|->|to|–|-)\s*[+-]?\d+(?:\.\d+)?%?/i,
  );
  if (rangeOrArrow?.[0]) {
    const formatted = rangeOrArrow[0]
      .replace(/\s*->\s*|\s+to\s+/gi, "→")
      .replace(/\s+/g, "");
    if (formatted.length <= 13) return formatted;
  }

  const singleMetric = clean.match(/[+-]?\$?\d+(?:\.\d+)?(?:\s*[kKmMbBx×%]|%)/);
  if (singleMetric?.[0]) {
    return singleMetric[0].replace(/\s+/g, "").replace(/x$/i, "×");
  }

  return fallback;
}

/**
 * Pixel-Perfect Guardrail #2:
 * Ensures a 100% stacked-split bar's two segments ALWAYS sum to 100%
 * (prevents the V3 "69% | 100%" bug!).
 */
export function normalizeStackedSplitBars(
  bars: WriterAiStatBarItem[],
): WriterAiStatBarItem[] {
  const first = bars[0] || {
    label: "Primary",
    valueText: "68%",
    percent: 68,
    colorHex: "#F59E0B",
  };
  const second = bars[1] || {
    label: "Secondary",
    valueText: "32%",
    percent: 32,
    colorHex: "#475569",
  };

  const p0 = Math.max(10, Math.min(90, Math.round(first.percent)));
  let p1 = Math.max(10, Math.min(90, Math.round(second.percent)));

  if (p0 + p1 !== 100) {
    p1 = 100 - p0;
  }

  const formatSplitText = (val: string, pct: number): string => {
    const trimmed = val.trim();
    if (/\d+%/.test(trimmed)) {
      return trimmed.replace(/\d+(?:\.\d+)?%/, `${pct}%`).slice(0, 18);
    }
    return `${pct}% ${trimmed}`.slice(0, 18);
  };

  return [
    {
      ...first,
      percent: p0,
      valueText: formatSplitText(first.valueText || first.label, p0),
      colorHex: first.colorHex || "#F59E0B",
    },
    {
      ...second,
      percent: p1,
      valueText: formatSplitText(second.valueText || second.label, p1),
      colorHex: second.colorHex || "#475569",
    },
  ];
}

/**
 * Pixel-Perfect Guardrail #3:
 * Ensures donut ring center label is <= 10 chars and donutPercent syncs with heroMetric.
 */
export function normalizeDonutFields(
  heroMetric: string,
  rawPercent: unknown,
  rawCenterVal: unknown,
  rawCenterLabel: unknown,
  fallbackPercent: number,
): { donutPercent: number; donutCenterValue: string; donutCenterLabel: string } {
  const numericFromHero = heroMetric.match(/(\d+(?:\.\d+)?)/);
  let pct =
    typeof rawPercent === "number" && Number.isFinite(rawPercent)
      ? Math.round(rawPercent)
      : Number.isFinite(Number(rawPercent))
        ? Math.round(Number(rawPercent))
        : fallbackPercent;

  if (
    numericFromHero &&
    heroMetric.includes("%") &&
    !heroMetric.includes("–") &&
    !heroMetric.includes("→")
  ) {
    const parsedHero = Math.round(Number(numericFromHero[1]));
    if (parsedHero >= 4 && parsedHero <= 100) {
      pct = parsedHero;
    }
  }
  pct = Math.max(5, Math.min(100, pct));

  const centerVal =
    typeof rawCenterVal === "string" &&
    rawCenterVal.trim().length > 0 &&
    rawCenterVal.trim().length <= 7
      ? rawCenterVal.trim()
      : `${pct}%`;

  const rawLbl =
    typeof rawCenterLabel === "string" && rawCenterLabel.trim()
      ? rawCenterLabel.trim().toUpperCase()
      : "SHARE";
  const shortLbl =
    rawLbl.length <= 10
      ? rawLbl
      : rawLbl
          .split(/\s+/)
          .slice(0, 2)
          .join(" ")
          .slice(0, 10)
          .trim();

  return {
    donutPercent: pct,
    donutCenterValue: centerVal,
    donutCenterLabel: shortLbl || "SHARE",
  };
}

/**
 * V4 8-Archetype Intent Classifier:
 * Routes every prompt to the richest matching editorial structure.
 * - NEVER defaults to funnel (funnel ONLY on explicit funnel/TOFU/MOFU/BOFU).
 * - Informational/explainer/on-page/guide prompts route to `pillar-anatomy` (3 Deep Pillars),
 *   NOT generic 4-box grids!
 */
export function detectRequestedLayout(
  input: Pick<
    WriterAiImageGenerateRequest,
    "mode" | "requestedLayout" | "userPrompt" | "sectionHeading"
  >,
): WriterAiOverlayLayout {
  if (input.mode !== "hybrid-infographic") return "split-left";
  if (input.requestedLayout && input.requestedLayout !== "auto") {
    return input.requestedLayout;
  }

  const combined = `${input.userPrompt || ""} ${input.sectionHeading || ""}`;

  if (
    /\b(funnels?|tofu|mofu|bofu|conversion\s+funnel|sales\s+funnel|marketing\s+funnel)\b/i.test(
      combined,
    )
  ) {
    return "funnel";
  }

  if (
    /\b(stat(?:s|istic|istics|istical)?|data\s+(?:about|on|for|viz|visualization|breakdown|report|dashboard)|metrics?|kpis?|impact\s+on|ctr|click[- ]through|zero[- ]click|percentage|percent|%|benchmarks?|survey|study|studies|numbers?|figures?|market\s+share|adoption\s+rate|decline|compression|growth\s+rate|roi|revenue\s+stats?|analytics|dashboard|trends?\s+data)\b/i.test(
      combined,
    )
  ) {
    return "stats-dashboard";
  }

  if (
    /\b(checklists?|audits?|playbooks?|best\s+practices|dos?\s+and\s+don'?ts|action\s+items|cheat\s*sheet|to-?do)\b/i.test(
      combined,
    )
  ) {
    return "checklist";
  }

  if (
    /\b(venn|matrix|quadrant|swot|2x2|flywheel|cycle|loop|mind\s*map|org\s*chart|flowchart|decision\s*tree|architecture\s*diagram|ecosystem|layers?|stack|pyramid|wheel|spectrum|blueprint|system\s*diagram|network|hub\s*and\s*spoke)\b/i.test(
      combined,
    )
  ) {
    return "custom-svg";
  }

  if (
    /\b(vs\.?|versus|compar(?:e|es|ed|ing|ison|isons)|difference(?:s)?|before\s+and\s+after|pros\s+and\s+cons)\b/i.test(
      combined,
    )
  ) {
    return "comparison";
  }

  if (
    /\b(timelines?|roadmaps?|chronolog(?:y|ical)|milestones?|history|evolution|rollout|phases?|journey)\b/i.test(
      combined,
    )
  ) {
    return "timeline";
  }

  if (
    /\b(how\s+to|step-by-step|steps?|workflow|process|pipeline|sequence)\b/i.test(
      combined,
    )
  ) {
    return "process-flow";
  }

  return "pillar-anatomy";
}

export function extractCoreTopicFromPrompt(
  userPrompt: string | undefined,
  fallbackHeading: string,
): { coreTopic: string; formattedHeadline: string; headlineAccent: string } {
  const raw = (userPrompt || "").trim();
  if (!raw) {
    const cleanFallback = toDisplayTitle(fallbackHeading.slice(0, 78));
    return {
      coreTopic: cleanFallback,
      formattedHeadline: cleanFallback,
      headlineAccent: "INTELLIGENCE",
    };
  }

  const stripped = raw
    .replace(
      /^(?:please\s+)?(?:can\s+you\s+)?(?:create|generate|make|design|build|show|draw)?\s*(?:me\s+)?(?:a|an|the)?\s*(?:5-stage\s+|multi-stage\s+|step-by-step\s+|detailed\s+|modern\s+|high-quality\s+|statistical\s+|data\s+|informational\s+|visual\s+)?(?:funnel|timeline|roadmap|comparison|process|workflow|step|diagram|chart|visual|image|banner|graphic|infographic|poster|photo|picture|stats?|statistics?|statistical\s+data|data|dashboard|checklist|venn\s+diagram|matrix|flowchart|\s)+(?:\s*(?:explaining|about|for|of|showing|on|covering|around)\s+)+/i,
      "",
    )
    .replace(
      /\b(?:funnel|timeline|roadmap|infographic|diagram|chart|statistical\s+data|statistics|dashboard|informational\s+graphic)\b/gi,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();

  const coreTopic = toDisplayTitle(
    stripped.length >= 4 ? stripped : fallbackHeading,
  ).slice(0, 72);

  if (/\b(funnel|tofu|mofu|bofu)\b/i.test(raw)) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Funnel`,
      headlineAccent: "FUNNEL",
    };
  }
  if (/\b(timeline|roadmap|phases|milestone)\b/i.test(raw)) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Roadmap`,
      headlineAccent: "ROADMAP",
    };
  }
  if (/\b(checklist|audit|playbook)\b/i.test(raw)) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Checklist`,
      headlineAccent: "CHECKLIST",
    };
  }
  if (/\b(venn|matrix|swot|flywheel|flowchart|architecture)\b/i.test(raw)) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Visual Map`,
      headlineAccent: "DIAGRAM",
    };
  }

  return {
    coreTopic,
    formattedHeadline: coreTopic,
    headlineAccent: "BLUEPRINT",
  };
}

export function sanitizeCustomSvgV3(rawSvg: string | undefined): string | null {
  if (!rawSvg || typeof rawSvg !== "string") return null;
  const trimmed = rawSvg
    .trim()
    .replace(/^```(?:svg|xml|html)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const startIdx = trimmed.indexOf("<svg");
  const endIdx = trimmed.lastIndexOf("</svg>");
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return null;

  let svg = trimmed.slice(startIdx, endIdx + 6);

  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(?:href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi,
      "",
    );

  if (!/xmlns=/.test(svg)) {
    svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace("<svg", '<svg viewBox="0 0 1200 675"');
  }

  if (!/<(circle|rect|path|polygon|ellipse|line|text|g)\b/i.test(svg)) {
    return null;
  }

  return svg;
}

export function sanitizeVisualSubjectForNoText(
  raw: string,
  layout: WriterAiOverlayLayout = "split-left",
  mode: WriterAiImageGenerateRequest["mode"] = "editorial-photo",
): string {
  const stripped = raw
    .replace(LITERAL_METAPHOR_AND_TEXT_TRIGGERS, " ")
    .replace(
      /\b(create|generate|make|build|design|show|draw|about|for|of|with|that|shows?|showing)\b/gi,
      " ",
    )
    .replace(/[,;:|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (mode === "editorial-photo") {
    const topicHint =
      stripped.length >= 4
        ? stripped
        : "modern digital strategy and editorial research";
    return [
      `Authentic editorial photograph representing ${topicHint}`,
      "modern creative studio desk with realistic workspace materials, natural daylight streaming through architectural windows",
      "shot on 35mm f/1.8 prime lens, shallow depth of field, Kodak Portra editorial color grading, no 3D plastic objects, no CGI",
    ].join(", ");
  }

  if (mode === "featured-banner") {
    const topicHint = stripped.length >= 4 ? stripped : "modern SaaS editorial";
    return `Refined editorial studio photography representing ${topicHint}, warm architectural lighting, clean uncluttered dark negative space on the left half`;
  }

  return `Vector brand surface (${layout}) — zero diffusion backdrop required`;
}

function parseComparisonSubjects(
  userPrompt: string | undefined,
  fallbackHeading: string,
): { left: string; right: string } {
  const source = (userPrompt || fallbackHeading).trim();
  const vsMatch = source.match(
    /(?:about|of|for|comparing|comparison(?:\s+of)?|between)?\s*([a-z0-9][a-z0-9\s\-/+&]{1,42}?)\s+(?:vs\.?|versus)\s+([a-z0-9][a-z0-9\s\-/+&]{1,42})/i,
  );
  if (vsMatch?.[1] && vsMatch?.[2]) {
    const left = toDisplayTitle(
      vsMatch[1]
        .replace(
          /^(create|make|generate|a|an|the|comparison|comparisons|infographic|about|between)\s+/gi,
          "",
        )
        .slice(0, 38),
    );
    const right = toDisplayTitle(vsMatch[2].slice(0, 38));
    if (left.length >= 2 && right.length >= 2) {
      return { left, right };
    }
  }

  const betweenMatch = source.match(
    /(?:between|about|comparing)\s+([a-z0-9][a-z0-9\s\-/+&]{1,42}?)\s+and\s+([a-z0-9][a-z0-9\s\-/+&]{1,42})/i,
  );
  if (betweenMatch?.[1] && betweenMatch?.[2]) {
    const left = toDisplayTitle(
      betweenMatch[1]
        .replace(/^(create|make|generate|a|an|the)\s+/i, "")
        .slice(0, 38),
    );
    const right = toDisplayTitle(betweenMatch[2].slice(0, 38));
    if (left.length >= 2 && right.length >= 2) {
      return { left, right };
    }
  }

  return {
    left: "Traditional Manual Workflow",
    right:
      toDisplayTitle(fallbackHeading.slice(0, 34)) || "AI-Optimized Workflow",
  };
}

export function synthesizeStatsDashboardFallback(
  coreTopic: string,
  userPrompt?: string,
): {
  eyebrow: string;
  headline: string;
  subheading: string;
  strategicPivotBadge: { label: string; value: string };
  statsCards: WriterAiStatCard[];
  keyTakeaway: string;
  sourcesLine: string;
} {
  const combined = `${coreTopic} ${userPrompt || ""}`.toLowerCase();
  const isAiGoogleRanking =
    /\b(ai|aio|ai\s*overview|generative)\b/.test(combined) &&
    /\b(google|ranking|rankings|seo|serp|search|ctr)\b/.test(combined);

  if (isAiGoogleRanking) {
    return {
      eyebrow: "SEO & SEARCH INTELLIGENCE • 2025–2026",
      headline: "AI Impact on Google Search Rankings",
      subheading:
        "How Google AI Overviews (AIO) reshaped organic visibility, click-through rates, and zero-click behavior",
      strategicPivotBadge: {
        label: "Strategic Pivot",
        value: "SEO → GEO (AI Citations)",
      },
      statsCards: [
        {
          id: "stat-1",
          cardNumber: 1,
          title: "AI Overview Search Coverage",
          subtitle: "US desktop queries showing an AI summary above blue links",
          sourceBadge: "BrightEdge / Similarweb",
          heroMetric: "39%–50%",
          explanation:
            "of US desktop searches now trigger an AI Overview, led by informational and comparison queries.",
          accentHex: "#38BDF8",
          chartType: "donut-ring",
          donutPercent: 45,
          donutCenterValue: "~45%",
          donutCenterLabel: "COVERAGE",
        },
        {
          id: "stat-2",
          cardNumber: 2,
          title: "#1 Organic Rank CTR Decline",
          subtitle: "Average CTR drop for position #1 when AIO appears",
          sourceBadge: "Ahrefs Study",
          heroMetric: "-58%",
          explanation:
            "lower average CTR for the #1 organic page in 2026 vs. non-AIO queries — up from -34.5% in early 2025.",
          accentHex: "#F97316",
          chartType: "dual-bar",
          bars: [
            {
              label: "Early 2025 Rollout",
              valueText: "-34.5% CTR",
              percent: 58,
              colorHex: "#F59E0B",
            },
            {
              label: "2026 Matured AIO",
              valueText: "-58.0% CTR",
              percent: 96,
              colorHex: "#F43F5E",
            },
          ],
        },
        {
          id: "stat-3",
          cardNumber: 3,
          title: "Zero-Click Search Surge",
          subtitle: "Queries resolved on Google without an external site click",
          sourceBadge: "CMU / ISB Study",
          heroMetric: "73%",
          explanation:
            "zero-click rate on AIO-enabled searches, cutting outbound publisher clicks by nearly 40%.",
          accentHex: "#F59E0B",
          chartType: "stacked-split",
          bars: [
            {
              label: "Answered on SERP",
              valueText: "73% Zero-Click",
              percent: 73,
              colorHex: "#F59E0B",
            },
            {
              label: "Outbound Click",
              valueText: "27% Click",
              percent: 27,
              colorHex: "#475569",
            },
          ],
          footnote:
            "Uncited page-one links suffer the steepest traffic loss below the fold.",
        },
        {
          id: "stat-4",
          cardNumber: 4,
          title: "Desktop #1 CTR Compression",
          subtitle: "Observed CTR on heavily AIO-impacted desktop segments",
          sourceBadge: "DataForSEO",
          heroMetric: "17.8%→7.4%",
          explanation:
            "Top desktop #1 CTR compressed by more than half, making inline AI citations essential.",
          accentHex: "#10B981",
          chartType: "before-after",
          bars: [
            {
              label: "Without AI Overview",
              valueText: "17.8% CTR",
              percent: 92,
              colorHex: "#10B981",
            },
            {
              label: "With AI Overview",
              valueText: "7.4% CTR",
              percent: 38,
              colorHex: "#38BDF8",
            },
          ],
        },
      ],
      keyTakeaway:
        "Ranking #1 no longer guarantees clicks. Winning requires AI Share of Voice (AISOV) & Generative Engine Optimization (GEO).",
      sourcesLine:
        "Sources: Ahrefs, DataForSEO, BrightEdge, Similarweb, CMU/ISB (2025–2026)",
    };
  }

  return {
    eyebrow: "DATA INTELLIGENCE BRIEF • 2025–2026",
    headline: `${coreTopic} — Key Benchmarks`,
    subheading: `Structured statistical overview and performance benchmarks for ${coreTopic}`,
    strategicPivotBadge: {
      label: "Core Shift",
      value: "Manual → AI-Assisted",
    },
    statsCards: [
      {
        id: "stat-1",
        cardNumber: 1,
        title: "Adoption Rate",
        subtitle: `Primary adoption benchmark across ${coreTopic}`,
        sourceBadge: "Benchmark Model",
        heroMetric: "62%",
        explanation: `Teams actively integrating ${coreTopic} practices into production workflows.`,
        accentHex: "#38BDF8",
        chartType: "donut-ring",
        donutPercent: 62,
        donutCenterValue: "62%",
        donutCenterLabel: "ADOPTION",
      },
      {
        id: "stat-2",
        cardNumber: 2,
        title: "Efficiency Velocity",
        subtitle: "Comparative acceleration from baseline to mature execution",
        sourceBadge: "Benchmark Model",
        heroMetric: "+44%",
        explanation: `Measured output improvement across structured ${coreTopic} implementations.`,
        accentHex: "#F97316",
        chartType: "dual-bar",
        bars: [
          {
            label: "Baseline Stage",
            valueText: "34% Index",
            percent: 34,
            colorHex: "#F59E0B",
          },
          {
            label: "Mature Execution",
            valueText: "78% Index",
            percent: 78,
            colorHex: "#F97316",
          },
        ],
      },
      {
        id: "stat-3",
        cardNumber: 3,
        title: "Workflow Automation Split",
        subtitle: "Share of repeatable tasks automated vs. human review",
        sourceBadge: "Operational Split",
        heroMetric: "68%",
        explanation: `Portion of repeatable ${coreTopic} operations automated with human QA.`,
        accentHex: "#F59E0B",
        chartType: "stacked-split",
        bars: [
          {
            label: "Automated Core",
            valueText: "68% Auto",
            percent: 68,
            colorHex: "#F59E0B",
          },
          {
            label: "Human Strategy",
            valueText: "32% Human",
            percent: 32,
            colorHex: "#475569",
          },
        ],
      },
      {
        id: "stat-4",
        cardNumber: 4,
        title: "Before vs. After Lift",
        subtitle: "Observed outcome improvement after standardization",
        sourceBadge: "Outcome Delta",
        heroMetric: "2.3×",
        explanation: `Consistent performance lift recorded after standardizing ${coreTopic}.`,
        accentHex: "#10B981",
        chartType: "before-after",
        bars: [
          {
            label: "Legacy Baseline",
            valueText: "1.0× Output",
            percent: 42,
            colorHex: "#38BDF8",
          },
          {
            label: "Optimized System",
            valueText: "2.3× Output",
            percent: 94,
            colorHex: "#10B981",
          },
        ],
      },
    ],
    keyTakeaway: `Use live web-grounded research or click Edit Text to plug in your own first-party metrics for ${coreTopic}.`,
    sourcesLine: "Note: Industry Benchmark Model (editable inline)",
  };
}

export function synthesizePillarAnatomyFallback(
  coreTopic: string,
): WriterAiPillarColumn[] {
  const isOnPageSeo = /\b(on[- ]?page|seo|content|search|aeo|geo)\b/i.test(
    coreTopic,
  );
  if (isOnPageSeo) {
    return [
      {
        id: "pillar-1",
        title: "Semantic & Entity Architecture",
        badge: "PILLAR 01",
        summary: "Align headings and copy with how AI search models parse meaning.",
        bullets: [
          "Map primary & related entities in H2/H3 structure",
          "Answer core search intent in the opening 50 words",
          "Add scannable comparison tables & crisp definitions",
        ],
        iconKey: "layers",
        colorHex: "#38BDF8",
      },
      {
        id: "pillar-2",
        title: "Technical & Schema Signals",
        badge: "PILLAR 02",
        summary: "Give crawlers and LLMs machine-readable verification.",
        bullets: [
          "Deploy JSON-LD Article, FAQPage & HowTo schema",
          "Optimize Core Web Vitals (LCP, INP, zero CLS)",
          "Strengthen contextual internal linking & anchor clarity",
        ],
        iconKey: "code",
        colorHex: "#10B981",
      },
      {
        id: "pillar-3",
        title: "Information Gain & AI Citations",
        badge: "PILLAR 03",
        summary: "Stand out from generic AI copy to earn direct citations.",
        bullets: [
          "Embed verifiable first-party data & real screenshots",
          "Structure concise Q&A blocks for AI Overview extraction",
          "Refresh decaying pages quarterly with current benchmarks",
        ],
        iconKey: "sparkles",
        colorHex: "#F59E0B",
      },
    ];
  }

  return [
    {
      id: "pillar-1",
      title: "Foundational Inputs",
      badge: "PILLAR 01",
      summary: `Core signals and architecture required for ${coreTopic}.`,
      bullets: [
        "Define clear target outcomes & baseline metrics",
        "Audit high-friction bottlenecks before scaling",
        "Standardize reusable templates & quality criteria",
      ],
      iconKey: "compass",
      colorHex: "#38BDF8",
    },
    {
      id: "pillar-2",
      title: "Execution Engine",
      badge: "PILLAR 02",
      summary: `High-leverage workflows that power ${coreTopic}.`,
      bullets: [
        "Automate repetitive steps with strict validation",
        "Pair AI acceleration with expert human review",
        "Maintain fast feedback cycles across every stage",
      ],
      iconKey: "cpu",
      colorHex: "#10B981",
    },
    {
      id: "pillar-3",
      title: "Measurement & Scale",
      badge: "PILLAR 03",
      summary: "Turn live telemetry into compounding performance gains.",
      bullets: [
        "Track outcome KPIs rather than vanity volume",
        "Eliminate regressions through automated checks",
        "Iterate monthly on highest-converting assets",
      ],
      iconKey: "trending-up",
      colorHex: "#F59E0B",
    },
  ];
}

export function synthesizeChecklistFallback(
  coreTopic: string,
): WriterAiChecklistItem[] {
  return [
    {
      id: "chk-1",
      title: "Verify Primary Intent & Scope",
      detail: `Align ${coreTopic} deliverables directly with high-priority user outcomes.`,
      priority: "High Impact",
      category: "Strategy",
    },
    {
      id: "chk-2",
      title: "Structure Clear Hierarchy",
      detail: "Organize headings, key points, and visual callouts for instant scanning.",
      priority: "Quick Win",
      category: "Structure",
    },
    {
      id: "chk-3",
      title: "Add Verifiable Proof & Data",
      detail: "Back key claims with real benchmarks, examples, or first-party evidence.",
      priority: "High Impact",
      category: "Authority",
    },
    {
      id: "chk-4",
      title: "Eliminate Technical Friction",
      detail: "Verify speed, responsive layout, clean markup, and zero broken links.",
      priority: "Core",
      category: "Technical",
    },
    {
      id: "chk-5",
      title: "Optimize Conversion & Next Steps",
      detail: "Place clear, context-matched actions where reader intent peaks.",
      priority: "Quick Win",
      category: "Conversion",
    },
    {
      id: "chk-6",
      title: "Instrument Live Tracking & Refresh",
      detail: "Monitor engagement metrics and schedule regular accuracy updates.",
      priority: "Core",
      category: "Growth",
    },
  ];
}

export function buildFallbackCustomSvg(
  coreTopic: string,
  userPrompt?: string,
): string {
  const combined = `${coreTopic} ${userPrompt || ""}`.toLowerCase();
  const safeTopic = coreTopic
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 48);

  if (/\bvenn\b/.test(combined)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540">
  <defs>
    <radialGradient id="v1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38BDF8" stop-opacity="0.32"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0.06"/></radialGradient>
    <radialGradient id="v2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#10B981" stop-opacity="0.32"/><stop offset="100%" stop-color="#10B981" stop-opacity="0.06"/></radialGradient>
    <radialGradient id="v3" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0.32"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0.06"/></radialGradient>
  </defs>
  <circle cx="470" cy="220" r="165" fill="url(#v1)" stroke="#38BDF8" stroke-width="2.5"/>
  <circle cx="730" cy="220" r="165" fill="url(#v2)" stroke="#10B981" stroke-width="2.5"/>
  <circle cx="600" cy="355" r="165" fill="url(#v3)" stroke="#F59E0B" stroke-width="2.5"/>
  <text x="390" y="200" fill="#38BDF8" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR A</text>
  <text x="390" y="228" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">Discovery &amp; Authority</text>
  <text x="810" y="200" fill="#10B981" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR B</text>
  <text x="810" y="228" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">Direct Answers &amp; Schema</text>
  <text x="600" y="420" fill="#F59E0B" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR C</text>
  <text x="600" y="448" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">AI Citations &amp; Entity Trust</text>
  <circle cx="600" cy="272" r="52" fill="#0F172A" fill-opacity="0.92" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2"/>
  <text x="600" y="268" fill="#FFFFFF" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="800" text-anchor="middle">UNIFIED</text>
  <text x="600" y="288" fill="#38BDF8" font-family="Inter,system-ui,sans-serif" font-size="12" font-weight="700" text-anchor="middle">IMPACT</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540">
  <rect x="60" y="30" width="510" height="220" rx="18" fill="#0F172A" fill-opacity="0.90" stroke="#38BDF8" stroke-width="2"/>
  <rect x="630" y="30" width="510" height="220" rx="18" fill="#0F172A" fill-opacity="0.90" stroke="#10B981" stroke-width="2"/>
  <rect x="60" y="290" width="510" height="220" rx="18" fill="#0F172A" fill-opacity="0.90" stroke="#F59E0B" stroke-width="2"/>
  <rect x="630" y="290" width="510" height="220" rx="18" fill="#0F172A" fill-opacity="0.90" stroke="#F43F5E" stroke-width="2"/>
  <text x="95" y="82" fill="#38BDF8" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">01 • CORE DRIVERS</text>
  <text x="95" y="118" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Foundational inputs &amp; research signals for ${safeTopic}</text>
  <text x="665" y="82" fill="#10B981" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">02 • EXECUTION ARCHITECTURE</text>
  <text x="665" y="118" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Repeatable workflows, semantic alignment &amp; automation</text>
  <text x="95" y="342" fill="#F59E0B" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">03 • GUARDRAILS &amp; RISKS</text>
  <text x="95" y="378" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Quality checks, accuracy verification &amp; latency limits</text>
  <text x="665" y="342" fill="#F43F5E" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">04 • MEASURABLE OUTCOMES</text>
  <text x="665" y="378" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Verified KPIs, visibility share &amp; continuous feedback loop</text>
</svg>`;
}

export function synthesizeDomainStagesForTopic(
  coreTopic: string,
  layout: WriterAiOverlayLayout,
  sectionSummary?: string,
): WriterAiInfographicStageSlot[] {
  const summarySentences = (sectionSummary || "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter((s) => s.length >= 18 && s.length <= 120);

  const stageTemplates =
    layout === "timeline"
      ? [
          {
            title: "1. AUDIT & BASELINE",
            tag: "PHASE 01",
            detail: `Map current ${coreTopic} gaps, search intent, and baseline KPIs.`,
          },
          {
            title: "2. ARCHITECTURE",
            tag: "PHASE 02",
            detail: `Design structured ${coreTopic} workflows, schema, and guardrails.`,
          },
          {
            title: "3. EXECUTION",
            tag: "PHASE 03",
            detail: `Ship high-impact ${coreTopic} assets with semantic precision.`,
          },
          {
            title: "4. DISTRIBUTION",
            tag: "PHASE 04",
            detail: `Build authority signals, internal links, and cross-channel reach.`,
          },
          {
            title: "5. MEASURE & ITERATE",
            tag: "PHASE 05",
            detail: `Track rankings & AI citations, then refresh top performers.`,
          },
        ]
      : layout === "funnel"
        ? [
            {
              title: "1. DISCOVERY & INTENT (TOFU)",
              tag: "TOFU",
              detail: `Capture high-intent ${coreTopic} queries and craft magnetic headlines.`,
            },
            {
              title: "2. RESEARCH & STRUCTURE",
              tag: "PLANNING",
              detail: `Analyze SERP winners, outline information gain, and solve pain points.`,
            },
            {
              title: "3. OPTIMIZATION (MOFU)",
              tag: "MOFU",
              detail: `Weave semantic entities, crisp formatting, and verifiable evidence.`,
            },
            {
              title: "4. CONVERSION (BOFU)",
              tag: "BOFU",
              detail: `Embed high-clarity CTAs, trust proof, and frictionless pathways.`,
            },
            {
              title: "5. MEASURE & REINVEST",
              tag: "GROWTH",
              detail: `Monitor conversion attribution, refresh decay, and scale winners.`,
            },
          ]
        : [
            {
              title: "1. SIGNAL RESEARCH",
              tag: "INPUTS",
              detail: `Identify real search intent, entity gaps, and target KPIs for ${coreTopic}.`,
            },
            {
              title: "2. STRUCTURED BUILD",
              tag: "DESIGN",
              detail: `Organize clean ${coreTopic} architecture with crisp headings and proof.`,
            },
            {
              title: "3. QUALITY & SPEED",
              tag: "OPTIMIZE",
              detail: `Verify technical performance, schema accuracy, and scannability.`,
            },
            {
              title: "4. TRACK & COMPOUND",
              tag: "SCALE",
              detail: `Measure live outcomes and iterate continuously on top winners.`,
            },
          ];

  return stageTemplates.map((tpl, idx) => ({
    slotId: `slot-${idx + 1}`,
    stepNumber: idx + 1,
    title: tpl.title,
    tag: tpl.tag,
    detail: summarySentences[idx] || tpl.detail,
    metricBadge: `0${idx + 1}`,
    iconKey: STAGE_PALETTE[idx % STAGE_PALETTE.length].icon,
    colorHex: STAGE_PALETTE[idx % STAGE_PALETTE.length].hex,
  }));
}

export function buildDeterministicArtDirection(
  input: WriterAiImageGenerateRequest,
): ArtDirectionPlan {
  const focusHeading = (input.sectionHeading?.trim() || input.articleTitle).trim();
  const userIdea = input.userPrompt?.trim();
  const layout = detectRequestedLayout(input);
  const surfacePreset: InfographicSurfacePreset =
    input.surfacePreset || "obsidian-dark";
  const brandAccentHex = input.brandAccent?.trim() || "#38BDF8";

  const { coreTopic, formattedHeadline, headlineAccent } =
    extractCoreTopicFromPrompt(userIdea, focusHeading);

  const imagePrompt = [
    sanitizeVisualSubjectForNoText(userIdea || focusHeading, layout, input.mode),
    NO_TEXT_SUFFIX,
  ].join(", ");

  if (layout === "stats-dashboard") {
    const rawStats = synthesizeStatsDashboardFallback(coreTopic, userIdea);
    const brandSeries = deriveBrandSeriesAccents(brandAccentHex);
    const stats = {
      ...rawStats,
      statsCards: rawStats.statsCards.map((c, idx) => ({
        ...c,
        accentHex: brandSeries[idx % brandSeries.length],
      })),
    };
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: "stats-dashboard",
      slotCount: stats.statsCards.length,
      visualSkeletonSummary:
        "2×2 Data-Visualization Grid (Donut Ring, Dual Bars, 100% Stacked Split, Delta Bars)",
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: stats.statsCards.map((c) => c.id),
      webResearchGrounded: false,
      researchSourceCount: 0,
      researchStatus: "fallback",
    };

    return {
      imagePrompt,
      artDirectionSummary: `Clean Vector Studio V4: 2×2 Statistical Dashboard (${stats.headline}).`,
      overlay: {
        layout: "stats-dashboard",
        surfacePreset,
        brandAccentHex,
        eyebrow: stats.eyebrow,
        headline: stats.headline,
        headlineAccent: "STATISTICS",
        subheading: stats.subheading,
        points: stats.statsCards.map((c) => `${c.title}: ${c.heroMetric}`),
        statsCards: stats.statsCards,
        strategicPivotBadge: stats.strategicPivotBadge,
        keyTakeaway: stats.keyTakeaway,
        sourcesLine: stats.sourcesLine,
        messengerTrace: trace,
        altText: `Statistical infographic showing ${stats.headline}`.slice(0, 140),
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  if (layout === "pillar-anatomy") {
    const brandSeries = deriveBrandSeriesAccents(brandAccentHex);
    const pillars = synthesizePillarAnatomyFallback(coreTopic).map((p, idx) => ({
      ...p,
      colorHex: brandSeries[idx % brandSeries.length],
    }));
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: "pillar-anatomy",
      slotCount: pillars.length,
      visualSkeletonSummary:
        "Editorial 3-Pillar Anatomy Breakdown (Hero Brief + 3 Tactical Columns)",
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: pillars.map((p) => p.id),
      webResearchGrounded: false,
      researchSourceCount: 0,
      researchStatus: "fallback",
    };

    return {
      imagePrompt,
      artDirectionSummary: `Clean Vector Studio V4: 3-Pillar Editorial Anatomy (${formattedHeadline}).`,
      overlay: {
        layout: "pillar-anatomy",
        surfacePreset,
        brandAccentHex,
        eyebrow: "STRATEGIC PILLAR BREAKDOWN",
        headline: formattedHeadline,
        headlineAccent,
        subheading: `Core architecture and high-impact execution pillars for ${coreTopic}.`,
        points: pillars.map((p) => `${p.title}: ${p.summary}`),
        pillarColumns: pillars,
        keyTakeaway: `Combining all 3 pillars turns ${coreTopic} into a repeatable, measurable advantage.`,
        messengerTrace: trace,
        altText: `3-pillar editorial breakdown of ${coreTopic}`.slice(0, 140),
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  if (layout === "checklist") {
    const items = synthesizeChecklistFallback(coreTopic);
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: "checklist",
      slotCount: items.length,
      visualSkeletonSummary:
        "6-Item Prioritized Editorial Playbook Checklist (2-Column Grid)",
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: items.map((i) => i.id),
      webResearchGrounded: false,
      researchSourceCount: 0,
      researchStatus: "fallback",
    };

    return {
      imagePrompt,
      artDirectionSummary: `Clean Vector Studio V4: 6-Item Actionable Checklist (${formattedHeadline}).`,
      overlay: {
        layout: "checklist",
        surfacePreset,
        brandAccentHex,
        eyebrow: "ACTIONABLE EXECUTION CHECKLIST",
        headline: formattedHeadline,
        headlineAccent: "PLAYBOOK",
        subheading: `Prioritized audit items to execute ${coreTopic} without missed steps.`,
        points: items.map((i) => i.title),
        checklistItems: items,
        keyTakeaway: `Complete High Impact items first to capture 80% of ${coreTopic} gains quickly.`,
        messengerTrace: trace,
        altText: `Actionable checklist infographic for ${coreTopic}`.slice(0, 140),
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  if (layout === "custom-svg") {
    const svg = buildFallbackCustomSvg(coreTopic, userIdea);
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: "custom-svg",
      slotCount: 1,
      visualSkeletonSummary: `Bespoke 1200×675 Vector Diagram (${coreTopic})`,
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: ["svg-canvas"],
      webResearchGrounded: false,
      researchSourceCount: 0,
      researchStatus: "fallback",
    };

    return {
      imagePrompt,
      artDirectionSummary: `Clean Vector Studio V4: Bespoke SVG diagram for ${coreTopic}.`,
      overlay: {
        layout: "custom-svg",
        surfacePreset,
        brandAccentHex,
        eyebrow: "CUSTOM VECTOR DIAGRAM",
        headline: formattedHeadline,
        headlineAccent,
        subheading: `Visual diagram mapping ${coreTopic}.`,
        points: [],
        customSvg: svg,
        keyTakeaway: `Custom geometric vector map generated specifically for ${coreTopic}.`,
        messengerTrace: trace,
        altText: `Custom vector diagram illustrating ${coreTopic}`.slice(0, 140),
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  if (layout === "comparison") {
    const { left, right } = parseComparisonSubjects(userIdea, coreTopic);
    const leftCol: WriterAiComparisonColumn = {
      title: left,
      badge: "Baseline",
      points: [
        `Manual ${left} setup and static keyword checks`,
        "Slower iteration across research, outline, and drafts",
        "Fragmented QA and periodic manual audits",
      ],
    };
    const rightCol: WriterAiComparisonColumn = {
      title: right,
      badge: "Modern Approach",
      points: [
        `${right} with real-time entity and intent mapping`,
        "Automated brief, live scoring, and vector visual output",
        "Engineered for both SERP rankings and AI citations",
      ],
    };

    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: "comparison",
      slotCount: 6,
      visualSkeletonSummary: `2-Column Comparison Matrix (${left} vs. ${right})`,
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: [
        "left-1",
        "left-2",
        "left-3",
        "right-1",
        "right-2",
        "right-3",
      ],
      webResearchGrounded: false,
      researchSourceCount: 0,
      researchStatus: "fallback",
    };

    return {
      imagePrompt,
      artDirectionSummary: `Clean Vector Studio V4: Side-by-side comparison (${left} vs. ${right}).`,
      overlay: {
        layout: "comparison",
        surfacePreset,
        brandAccentHex,
        eyebrow: "SIDE-BY-SIDE COMPARISON",
        headline: `${left} vs. ${right}`,
        headlineAccent: right,
        subheading: `Key structural and operational differences between ${left} and ${right}.`,
        points: [`${left} vs. ${right}`],
        comparison: { left: leftCol, right: rightCol },
        keyTakeaway: `${right} outperforms ${left} on speed, semantic precision, and measurable scalability.`,
        messengerTrace: trace,
        altText: `Comparison infographic: ${left} versus ${right}`.slice(0, 140),
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  const stages = synthesizeDomainStagesForTopic(
    coreTopic,
    layout,
    input.sectionSummary,
  );
  const slotCount = layout === "process-flow" || layout === "steps" ? 4 : 5;
  const brandSeries = deriveBrandSeriesAccents(brandAccentHex);
  const activeStages = stages.slice(0, slotCount).map((s, idx) => ({
    ...s,
    colorHex: brandSeries[idx % brandSeries.length],
  }));

  const trace: VisualMessengerProtocolTrace = {
    protocolVersion: "v4-clean-vector-studio",
    detectedArchetype: layout,
    slotCount,
    visualSkeletonSummary:
      layout === "funnel"
        ? "5-Tier Vector Funnel + Left Stage Badges & Right Tactical Callouts"
        : layout === "timeline"
          ? "5-Milestone Horizontal Roadmap with Progress Rail"
          : "4-Step Connected Process Flow with Directional Arrows",
    textStrategistSource: "domain-semantic-synthesizer",
    filledSlotIds: activeStages.map((s) => s.slotId),
    webResearchGrounded: false,
    researchSourceCount: 0,
    researchStatus: "fallback",
  };

  return {
    imagePrompt,
    artDirectionSummary: `Clean Vector Studio V4: Directed ${input.mode} (${layout}) with ${activeStages.length} structured slots.`,
    overlay: {
      layout,
      surfacePreset,
      brandAccentHex,
      eyebrow:
        input.mode === "hybrid-infographic"
          ? layout === "funnel"
            ? "5-STAGE OPTIMIZATION FUNNEL"
            : layout === "timeline"
              ? "STRATEGIC EXECUTION ROADMAP"
              : "CONNECTED WORKFLOW"
          : input.target === "featured"
            ? "FEATURED EDITORIAL"
            : "KEY INSIGHT",
      headline: formattedHeadline,
      headlineAccent,
      subheading: input.sectionSummary
        ? input.sectionSummary.trim().slice(0, 145)
        : `End-to-end execution blueprint for ${coreTopic}.`,
      points:
        input.mode === "hybrid-infographic"
          ? activeStages.map((s) => `${s.title}: ${s.detail}`)
          : [],
      stages: input.mode === "hybrid-infographic" ? activeStages : undefined,
      keyTakeaway: `Follow all ${activeStages.length} stages sequentially to maximize ${coreTopic} results.`,
      messengerTrace: input.mode === "hybrid-infographic" ? trace : undefined,
      altText:
        input.mode === "hybrid-infographic"
          ? `${formattedHeadline} infographic showing ${activeStages.length} structured stages`.slice(
              0,
              140,
            )
          : `Editorial visual illustrating ${formattedHeadline}`.slice(0, 140),
      theme:
        surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
          ? "light"
          : "dark",
    },
    directorSource: "deterministic-director",
  };
}

function parseJsonPayload(rawText: string): Record<string, unknown> {
  const trimmed = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object returned by Art Director.");
  }
  return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
}

function parseComparisonColumn(
  raw: unknown,
  fallback: WriterAiComparisonColumn,
): WriterAiComparisonColumn {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;
  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim().slice(0, 42)
      : fallback.title;
  const badge =
    typeof obj.badge === "string" && obj.badge.trim()
      ? obj.badge.trim().slice(0, 22)
      : fallback.badge;
  const points = Array.isArray(obj.points)
    ? obj.points
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 88))
        .slice(0, 3)
    : [];
  return {
    title,
    badge,
    points: points.length > 0 ? points : fallback.points,
  };
}

function parseInfographicStages(
  rawStages: unknown,
  fallbackStages: WriterAiInfographicStageSlot[],
  targetCount: number,
  brandAccentHex?: string,
): WriterAiInfographicStageSlot[] {
  const series = deriveBrandSeriesAccents(brandAccentHex);
  if (!Array.isArray(rawStages) || rawStages.length < 3) {
    return fallbackStages.slice(0, targetCount).map((stage, i) => ({
      ...stage,
      colorHex: series[i % series.length],
    }));
  }

  const parsed: WriterAiInfographicStageSlot[] = [];
  for (let i = 0; i < Math.min(rawStages.length, targetCount); i += 1) {
    const item = rawStages[i];
    const fb = fallbackStages[i] || fallbackStages[fallbackStages.length - 1];
    if (!item || typeof item !== "object") {
      parsed.push(fb);
      continue;
    }
    const obj = item as Record<string, unknown>;
    const rawTitle =
      typeof obj.title === "string" && obj.title.trim().length >= 3
        ? obj.title.trim().slice(0, 42)
        : fb.title;
    const numberedTitle = /^\d+\./.test(rawTitle)
      ? rawTitle.toUpperCase()
      : `${i + 1}. ${rawTitle.toUpperCase()}`;

    const detail =
      typeof obj.detail === "string" && obj.detail.trim().length >= 10
        ? obj.detail.trim().slice(0, 120)
        : fb.detail;

    const tag =
      typeof obj.tag === "string" && obj.tag.trim()
        ? obj.tag.trim().toUpperCase().slice(0, 16)
        : fb.tag;

    parsed.push({
      slotId: `slot-${i + 1}`,
      stepNumber: i + 1,
      title: numberedTitle,
      tag,
      detail,
      metricBadge: `0${i + 1}`,
      iconKey: normalizeIconKey(
        obj.iconKey,
        STAGE_PALETTE[i % STAGE_PALETTE.length].icon,
      ),
      colorHex: series[i % series.length],
    });
  }

  while (parsed.length < targetCount && fallbackStages[parsed.length]) {
    const idx = parsed.length;
    parsed.push({
      ...fallbackStages[idx],
      colorHex: series[idx % series.length],
    });
  }

  return parsed;
}

function parsePillarColumns(
  rawPillars: unknown,
  fallbackPillars: WriterAiPillarColumn[],
  brandAccentHex?: string,
): WriterAiPillarColumn[] {
  const palette = deriveBrandSeriesAccents(brandAccentHex).slice(0, 3);
  if (!Array.isArray(rawPillars) || rawPillars.length < 2) {
    return fallbackPillars.map((p, i) => ({
      ...p,
      colorHex: palette[i % palette.length],
    }));
  }
  const parsed: WriterAiPillarColumn[] = [];
  for (let i = 0; i < Math.min(rawPillars.length, 3); i += 1) {
    const item = rawPillars[i];
    const fb = fallbackPillars[i] || fallbackPillars[0];
    if (!item || typeof item !== "object") {
      parsed.push(fb);
      continue;
    }
    const obj = item as Record<string, unknown>;
    const bullets = Array.isArray(obj.bullets)
      ? obj.bullets
          .filter((b): b is string => typeof b === "string" && b.trim().length > 4)
          .map((b) => b.trim().slice(0, 78))
          .slice(0, 3)
      : fb.bullets;

    parsed.push({
      id: `pillar-${i + 1}`,
      title:
        typeof obj.title === "string" && obj.title.trim()
          ? obj.title.trim().slice(0, 38)
          : fb.title,
      badge:
        typeof obj.badge === "string" && obj.badge.trim()
          ? obj.badge.trim().toUpperCase().slice(0, 14)
          : `PILLAR 0${i + 1}`,
      summary:
        typeof obj.summary === "string" && obj.summary.trim()
          ? obj.summary.trim().slice(0, 92)
          : fb.summary,
      bullets: bullets.length > 0 ? bullets : fb.bullets,
      iconKey: normalizeIconKey(obj.iconKey, fb.iconKey),
      colorHex: palette[i % palette.length],
    });
  }
  while (parsed.length < 3 && fallbackPillars[parsed.length]) {
    parsed.push(fallbackPillars[parsed.length]);
  }
  return parsed;
}

function parseChecklistItems(
  rawItems: unknown,
  fallbackItems: WriterAiChecklistItem[],
): WriterAiChecklistItem[] {
  if (!Array.isArray(rawItems) || rawItems.length < 4) {
    return fallbackItems;
  }
  const validPriorities: Array<WriterAiChecklistItem["priority"]> = [
    "High Impact",
    "Quick Win",
    "Core",
  ];
  const parsed: WriterAiChecklistItem[] = [];
  for (let i = 0; i < Math.min(rawItems.length, 6); i += 1) {
    const item = rawItems[i];
    const fb = fallbackItems[i] || fallbackItems[0];
    if (!item || typeof item !== "object") {
      parsed.push(fb);
      continue;
    }
    const obj = item as Record<string, unknown>;
    const priority =
      typeof obj.priority === "string" &&
      validPriorities.includes(obj.priority as WriterAiChecklistItem["priority"])
        ? (obj.priority as WriterAiChecklistItem["priority"])
        : fb.priority;

    parsed.push({
      id: `chk-${i + 1}`,
      title:
        typeof obj.title === "string" && obj.title.trim()
          ? obj.title.trim().slice(0, 44)
          : fb.title,
      detail:
        typeof obj.detail === "string" && obj.detail.trim()
          ? obj.detail.trim().slice(0, 96)
          : fb.detail,
      priority,
      category:
        typeof obj.category === "string" && obj.category.trim()
          ? obj.category.trim().slice(0, 18)
          : fb.category,
    });
  }
  while (parsed.length < 6 && fallbackItems[parsed.length]) {
    parsed.push(fallbackItems[parsed.length]);
  }
  return parsed;
}

function clampPercent(val: unknown, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(4, Math.min(100, Math.round(n)));
}

function parseStatBars(
  rawBars: unknown,
  fallbackBars: WriterAiStatBarItem[] | undefined,
  defaultAccent: string,
  chartType: StatCardChartType,
): WriterAiStatBarItem[] {
  const baseBars: WriterAiStatBarItem[] = [];
  if (Array.isArray(rawBars) && rawBars.length >= 2) {
    for (let i = 0; i < Math.min(rawBars.length, 2); i += 1) {
      const b = rawBars[i] as Record<string, unknown>;
      if (!b || typeof b !== "object") continue;
      baseBars.push({
        label:
          typeof b.label === "string" && b.label.trim()
            ? b.label.trim().slice(0, 26)
            : `Series ${i + 1}`,
        valueText:
          typeof b.valueText === "string" && b.valueText.trim()
            ? b.valueText.trim().slice(0, 18)
            : `${clampPercent(b.percent, 50)}%`,
        percent: clampPercent(b.percent, i === 0 ? 45 : 75),
        colorHex:
          typeof b.colorHex === "string" &&
          /^#[0-9A-Fa-f]{6}$/.test(b.colorHex.trim())
            ? b.colorHex.trim()
            : i === 0
              ? defaultAccent
              : "#38BDF8",
      });
    }
  }

  const resolved =
    baseBars.length >= 2
      ? baseBars
      : fallbackBars || [
          { label: "Baseline", valueText: "35%", percent: 35, colorHex: "#F59E0B" },
          { label: "Current", valueText: "65%", percent: 65, colorHex: defaultAccent },
        ];

  if (chartType === "stacked-split") {
    return normalizeStackedSplitBars(resolved);
  }
  return resolved;
}

function parseStatsCards(
  rawCards: unknown,
  fallbackCards: WriterAiStatCard[],
  wasWebGrounded: boolean,
  brandAccentHex?: string,
): WriterAiStatCard[] {
  const series = deriveBrandSeriesAccents(brandAccentHex);
  if (!Array.isArray(rawCards) || rawCards.length < 2) {
    return fallbackCards.map((c, i) => ({
      ...c,
      accentHex: series[i % series.length],
    }));
  }

  const validChartTypes: StatCardChartType[] = [
    "donut-ring",
    "dual-bar",
    "stacked-split",
    "before-after",
  ];

  const cards: WriterAiStatCard[] = [];
  for (let i = 0; i < Math.min(rawCards.length, 4); i += 1) {
    const raw = rawCards[i];
    const fb = fallbackCards[i] || fallbackCards[fallbackCards.length - 1];
    if (!raw || typeof raw !== "object") {
      cards.push(fb);
      continue;
    }
    const obj = raw as Record<string, unknown>;
    const chartType: StatCardChartType =
      typeof obj.chartType === "string" &&
      validChartTypes.includes(obj.chartType as StatCardChartType)
        ? (obj.chartType as StatCardChartType)
        : validChartTypes[i % validChartTypes.length];

    const accentHex =
      i === 0 && brandAccentHex && /^#[0-9A-Fa-f]{6}$/.test(brandAccentHex.trim())
        ? brandAccentHex.trim().toUpperCase()
        : typeof obj.accentHex === "string" &&
            /^#[0-9A-Fa-f]{6}$/.test(obj.accentHex.trim())
          ? obj.accentHex.trim().toUpperCase()
          : series[i % series.length];

    const heroMetric = normalizeShortHeroMetric(
      typeof obj.heroMetric === "string" ? obj.heroMetric : "",
      fb.heroMetric,
    );

    const donutFields =
      chartType === "donut-ring"
        ? normalizeDonutFields(
            heroMetric,
            obj.donutPercent,
            obj.donutCenterValue,
            obj.donutCenterLabel,
            fb.donutPercent ?? 50,
          )
        : null;

    const rawSource =
      typeof obj.sourceBadge === "string" && obj.sourceBadge.trim()
        ? obj.sourceBadge.trim().slice(0, 28)
        : fb.sourceBadge;
    const sourceBadge = wasWebGrounded
      ? rawSource
      : /study|report|survey/i.test(rawSource)
        ? "AI Synthesis Estimate"
        : rawSource;

    cards.push({
      id: `stat-${i + 1}`,
      cardNumber: i + 1,
      title:
        typeof obj.title === "string" && obj.title.trim()
          ? obj.title.trim().slice(0, 44)
          : fb.title,
      subtitle:
        typeof obj.subtitle === "string" && obj.subtitle.trim()
          ? obj.subtitle.trim().slice(0, 78)
          : fb.subtitle,
      sourceBadge,
      heroMetric,
      explanation:
        typeof obj.explanation === "string" && obj.explanation.trim()
          ? obj.explanation.trim().slice(0, 125)
          : fb.explanation,
      accentHex,
      chartType,
      donutPercent: donutFields?.donutPercent,
      donutCenterValue: donutFields?.donutCenterValue,
      donutCenterLabel: donutFields?.donutCenterLabel,
      bars:
        chartType !== "donut-ring"
          ? parseStatBars(obj.bars, fb.bars, accentHex, chartType)
          : undefined,
      footnote:
        typeof obj.footnote === "string" && obj.footnote.trim()
          ? obj.footnote.trim().slice(0, 88)
          : fb.footnote,
    });
  }

  while (cards.length < 4 && fallbackCards[cards.length]) {
    cards.push(fallbackCards[cards.length]);
  }

  return cards;
}

function getGeminiConfig(): { apiKey: string | null; candidateModels: string[] } {
  const apiKey = readCloudflareRuntimeEnv([
    "STUDIO_GEMINI_API_KEY",
    "GEMINI_API_KEY",
    "AUTONOMOUS_AUTOMATION_GEMINI_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
  ]);
  const configuredModel = readCloudflareRuntimeEnv([
    "WRITER_ART_DIRECTOR_MODEL",
    "GEMINI_MODEL",
  ]);
  const candidateModels = Array.from(
    new Set(
      [
        configuredModel,
        "gemini-flash-lite-latest",
        "gemini-flash-latest",
      ].filter((m): m is string => Boolean(m && m.trim())),
    ),
  );
  return { apiKey: apiKey || null, candidateModels };
}

async function runLiveWebResearchPass(
  topicPrompt: string,
  layoutHint: WriterAiOverlayLayout,
): Promise<{ researchBrief: string; sourceNames: string[] } | null> {
  const { apiKey, candidateModels } = getGeminiConfig();
  if (!apiKey) return null;

  const researchPrompt = [
    `Topic to research for an editorial infographic (${layoutHint}): ${topicPrompt}`,
    "Search the live web for the latest 2025–2026 empirical data, authoritative studies, exact percentages, before/after benchmarks, and concrete domain insights.",
    "Return a dense, fact-packed research brief (max 320 words) containing:",
    "1. Up to 4 distinct verified quantitative statistics or key insights with exact numbers/percentages and the exact study/organization name.",
    "2. Any clear before-vs-after or comparative delta.",
    "3. One concise strategic takeaway and a clean comma-separated list of source names.",
    "Do NOT invent statistics or studies. Only report real findings.",
  ].join("\n");

  for (const model of candidateModels.slice(0, 2)) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(9_000),
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: researchPrompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: { temperature: 0.2 },
        }),
      });

      if (!response.ok) continue;

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
          groundingMetadata?: {
            groundingChunks?: Array<{ web?: { title?: string; uri?: string } }>;
          };
        }>;
      };

      const candidate = payload.candidates?.[0];
      const text =
        candidate?.content?.parts
          ?.map((p) => p.text || "")
          .join("\n")
          .trim() ?? "";

      const sourceNames = Array.from(
        new Set(
          (candidate?.groundingMetadata?.groundingChunks || [])
            .map((c) => c.web?.title?.trim())
            .filter((t): t is string => Boolean(t && t.length > 1)),
        ),
      ).slice(0, 6);

      if (text.length >= 80) {
        return { researchBrief: text.slice(0, 2200), sourceNames };
      }
    } catch {
      // Try next candidate model
    }
  }

  return null;
}

async function callMessengerReasoningLlm(
  systemPrompt: string,
  userPrompt: string,
  wasWebGrounded: boolean,
): Promise<{
  rawJsonText: string;
  source: "gemini-search-grounded" | "gemini-free" | "cloudflare-llama-70b";
} | null> {
  const { apiKey, candidateModels } = getGeminiConfig();

  if (apiKey) {
    for (const model of candidateModels) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model,
        )}:generateContent`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: AbortSignal.timeout(11_000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.25,
              responseMimeType: "application/json",
            },
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
          if (text.trim().includes("{")) {
            return {
              rawJsonText: text.trim(),
              source: wasWebGrounded ? "gemini-search-grounded" : "gemini-free",
            };
          }
        }
      } catch {
        // Try next candidate model
      }
    }
  }

  const aiBinding = getCloudflareAiBinding();
  if (aiBinding) {
    try {
      const cfResult = (await aiBinding.run(
        "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
        {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.25,
          max_tokens: 1500,
        },
      )) as { response?: string } | string;

      const text =
        typeof cfResult === "string"
          ? cfResult
          : typeof cfResult?.response === "string"
            ? cfResult.response
            : "";
      if (text.trim().includes("{")) {
        return { rawJsonText: text.trim(), source: "cloudflare-llama-70b" };
      }
    } catch {
      // Fall back cleanly
    }
  }

  return null;
}

export async function directWriterVisualPrompt(
  input: WriterAiImageGenerateRequest,
): Promise<ArtDirectionPlan> {
  const fallback = buildDeterministicArtDirection(input);
  const detectedLayout = fallback.overlay.layout || "pillar-anatomy";
  const isAutoLayout =
    !input.requestedLayout || input.requestedLayout === "auto";
  const surfacePreset: InfographicSurfacePreset =
    input.surfacePreset || "obsidian-dark";
  const brandAccentHex = input.brandAccent?.trim() || "#38BDF8";

  let researchBrief = "";
  let researchSourceNames: string[] = [];
  if (input.mode === "hybrid-infographic") {
    const topicToResearch =
      input.userPrompt?.trim() ||
      input.sectionHeading?.trim() ||
      input.articleTitle;
    const research = await runLiveWebResearchPass(
      topicToResearch,
      detectedLayout,
    );
    if (research) {
      researchBrief = research.researchBrief;
      researchSourceNames = research.sourceNames;
    }
  }

  const wasWebGrounded = Boolean(researchBrief);

  const systemPrompt = [
    "You are the Clean Vector Infographic Studio V4 Architect.",
    "DUAL-TRACK ARCHITECTURE:",
    "- TRACK A (VISUAL FORM): Choose the SINGLE BEST editorial layout among:",
    '  1. "stats-dashboard": 2x2 Data-Visualization Grid (Card 1 donut-ring, Card 2 dual-bar, Card 3 stacked-split summing to 100%, Card 4 before-after).',
    '  2. "pillar-anatomy": 3 deep-dive tactical pillar columns (`pillarColumns`, 3 items, each with 3 concrete bullets & semantic `iconKey`). Best for informational/explainer/on-page guides.',
    '  3. "process-flow": 4 connected sequential workflow steps (`stages`, 4 items) with semantic `iconKey`.',
    '  4. "checklist": 6 prioritized actionable checklist items (`checklistItems`, 6 items with priority "High Impact"|"Quick Win"|"Core").',
    '  5. "comparison": 2-column side-by-side comparison (`comparison.left` vs `comparison.right`).',
    '  6. "timeline": 5-milestone roadmap (`stages`, 5 items).',
    '  7. "custom-svg": Bespoke sanitized 1200x540 `<svg>` for Venn, SWOT, flywheel, or architecture diagrams.',
    '  8. "funnel": 5-stage funnel. STRICT RULE: NEVER select "funnel" unless the user explicitly asks for a funnel or TOFU/MOFU/BOFU.',
    "",
    "STRICT PIXEL-PERFECT RULES:",
    '1. For `stats-dashboard`: `heroMetric` MUST be a short numeric token <= 10 chars (e.g. "45%", "-58%", "73%", "17.8%→7.4%", "2.4×") — NEVER multi-word phrases like "42% more efficient"!',
    "2. For `donut-ring`: `donutPercent` MUST match `heroMetric` (e.g., 18% -> donutPercent: 18), and `donutCenterLabel` MUST be <= 10 uppercase chars (e.g., 'COVERAGE', 'LIFT', 'SHARE').",
    "3. For `stacked-split`: the two `bars` MUST sum to EXACTLY 100% (e.g., 73 and 27 — NEVER 69 and 100!).",
    wasWebGrounded
      ? "4. Use ONLY the verified numbers and study names from the Live Web Research Brief below."
      : "4. No live web search brief is attached. Do NOT fabricate fake study names like 'Ahrefs Study' or 'Moz Study' — use honest labels like 'Industry Estimate' or 'Benchmark Model'.",
    `5. Pick semantic \`iconKey\` values from: ${VALID_ICON_KEYS.join(", ")}.`,
    "",
    "Return ONLY valid JSON matching:",
    '{"imagePrompt":string,"artDirectionSummary":string,"overlay":{"layout":"stats-dashboard"|"pillar-anatomy"|"process-flow"|"checklist"|"comparison"|"timeline"|"funnel"|"custom-svg"|"split-left","eyebrow":string,"headline":string,"subheading":string,"strategicPivotBadge":{"label":string,"value":string}|null,"statsCards":[...]|null,"pillarColumns":[{"title":string,"badge":string,"summary":string,"bullets":string[],"iconKey":string}]|null,"checklistItems":[{"title":string,"detail":string,"priority":"High Impact"|"Quick Win"|"Core","category":string}]|null,"stages":[{"title":string,"tag":string,"detail":string,"iconKey":string}]|null,"comparison":{"left":{"title":string,"badge":string,"points":string[]},"right":{"title":string,"badge":string,"points":string[]}}|null,"customSvg":string|null,"keyTakeaway":string,"sourcesLine":string,"altText":string,"theme":"dark"}}',
  ].join("\n");

  const userMessage = [
    `Article Title: ${input.articleTitle}`,
    input.sectionHeading ? `Section Heading: ${input.sectionHeading}` : "",
    input.sectionSummary
      ? `Section Context: ${input.sectionSummary.slice(0, 500)}`
      : "",
    `Visual Mode: ${input.mode}`,
    isAutoLayout
      ? `Visual Form Mode: AUTO-DECIDE (Suggested layout: ${detectedLayout}).`
      : `Locked Visual Form: ${input.requestedLayout}`,
    input.userPrompt ? `User Prompt: ${input.userPrompt}` : "",
    researchBrief
      ? `\n--- LIVE WEB RESEARCH BRIEF ---\n${researchBrief}\nGrounded Sources: ${researchSourceNames.join(", ")}`
      : "",
    "Respond with strictly valid JSON.",
  ]
    .filter(Boolean)
    .join("\n");

  const llmOutput = await callMessengerReasoningLlm(
    systemPrompt,
    userMessage,
    wasWebGrounded,
  );
  if (!llmOutput) {
    return fallback;
  }

  try {
    const parsed = parseJsonPayload(llmOutput.rawJsonText);
    const rawOverlay =
      parsed.overlay && typeof parsed.overlay === "object"
        ? (parsed.overlay as Record<string, unknown>)
        : {};

    const validLayouts: WriterAiOverlayLayout[] = [
      "stats-dashboard",
      "pillar-anatomy",
      "process-flow",
      "checklist",
      "comparison",
      "timeline",
      "funnel",
      "custom-svg",
      "steps",
      "split-left",
    ];

    let layout: WriterAiOverlayLayout =
      input.mode !== "hybrid-infographic"
        ? "split-left"
        : !isAutoLayout && input.requestedLayout
          ? (input.requestedLayout as WriterAiOverlayLayout)
          : typeof rawOverlay.layout === "string" &&
              validLayouts.includes(rawOverlay.layout as WriterAiOverlayLayout)
            ? (rawOverlay.layout as WriterAiOverlayLayout)
            : detectedLayout;

    if (
      isAutoLayout &&
      layout === "funnel" &&
      !/\b(funnels?|tofu|mofu|bofu)\b/i.test(
        `${input.userPrompt || ""} ${input.sectionHeading || ""}`,
      )
    ) {
      layout = detectedLayout === "funnel" ? "pillar-anatomy" : detectedLayout;
    }

    const headline =
      typeof rawOverlay.headline === "string" &&
      rawOverlay.headline.trim().length >= 4
        ? rawOverlay.headline.trim().slice(0, 78)
        : fallback.overlay.headline;

    const keyTakeaway =
      typeof rawOverlay.keyTakeaway === "string" && rawOverlay.keyTakeaway.trim()
        ? rawOverlay.keyTakeaway.trim().slice(0, 170)
        : fallback.overlay.keyTakeaway;

    const sourcesLine =
      wasWebGrounded &&
      typeof rawOverlay.sourcesLine === "string" &&
      rawOverlay.sourcesLine.trim()
        ? rawOverlay.sourcesLine.trim().slice(0, 140)
        : researchSourceNames.length > 0
          ? `Sources: ${researchSourceNames.join(", ")}`
          : "AI-synthesized framework (editable inline)";

    let strategicPivotBadge = fallback.overlay.strategicPivotBadge;
    if (
      rawOverlay.strategicPivotBadge &&
      typeof rawOverlay.strategicPivotBadge === "object"
    ) {
      const sp = rawOverlay.strategicPivotBadge as Record<string, unknown>;
      if (typeof sp.value === "string" && sp.value.trim()) {
        strategicPivotBadge = {
          label:
            typeof sp.label === "string" && sp.label.trim()
              ? sp.label.trim().slice(0, 24)
              : "Key Shift",
          value: sp.value.trim().slice(0, 32),
        };
      }
    }

    let statsCards: WriterAiStatCard[] | undefined;
    let pillarColumns: WriterAiPillarColumn[] | undefined;
    let checklistItems: WriterAiChecklistItem[] | undefined;
    let customSvg: string | undefined;
    let stages: WriterAiInfographicStageSlot[] | undefined;
    let comparison = fallback.overlay.comparison;

    if (layout === "stats-dashboard") {
      const fbStats =
        fallback.overlay.statsCards ||
        synthesizeStatsDashboardFallback(headline, input.userPrompt).statsCards;
      statsCards = parseStatsCards(
        rawOverlay.statsCards,
        fbStats,
        wasWebGrounded,
        brandAccentHex,
      );
    } else if (layout === "pillar-anatomy") {
      pillarColumns = parsePillarColumns(
        rawOverlay.pillarColumns,
        synthesizePillarAnatomyFallback(headline),
        brandAccentHex,
      );
    } else if (layout === "checklist") {
      checklistItems = parseChecklistItems(
        rawOverlay.checklistItems,
        synthesizeChecklistFallback(headline),
      );
    } else if (layout === "custom-svg") {
      const cleanedSvg = sanitizeCustomSvgV3(
        typeof rawOverlay.customSvg === "string"
          ? rawOverlay.customSvg
          : undefined,
      );
      customSvg =
        cleanedSvg || buildFallbackCustomSvg(headline, input.userPrompt);
    } else if (layout === "comparison") {
      const cmp =
        rawOverlay.comparison && typeof rawOverlay.comparison === "object"
          ? (rawOverlay.comparison as Record<string, unknown>)
          : null;
      const fb = fallback.overlay.comparison ?? {
        left: {
          title: "Traditional Approach",
          badge: "Baseline",
          points: ["Manual setup", "Slow iteration", "Periodic audits"],
        },
        right: {
          title: "Modern AI Workflow",
          badge: "Next-Gen",
          points: ["Automated intent mapping", "Live scoring", "AI citations"],
        },
      };
      comparison = cmp
        ? {
            left: parseComparisonColumn(cmp.left, fb.left),
            right: parseComparisonColumn(cmp.right, fb.right),
          }
        : fb;
    } else if (input.mode === "hybrid-infographic") {
      const slotCount = layout === "process-flow" || layout === "steps" ? 4 : 5;
      const fbStages =
        fallback.overlay.stages ||
        synthesizeDomainStagesForTopic(headline, layout, input.sectionSummary);
      stages = parseInfographicStages(
        rawOverlay.stages,
        fbStages,
        slotCount,
        brandAccentHex,
      );
    }

    const slotCount =
      layout === "stats-dashboard"
        ? statsCards?.length || 4
        : layout === "pillar-anatomy"
          ? pillarColumns?.length || 3
          : layout === "checklist"
            ? checklistItems?.length || 6
            : layout === "custom-svg"
              ? 1
              : layout === "comparison"
                ? 6
                : stages?.length || 4;

    const visualSkeletonSummary =
      layout === "stats-dashboard"
        ? "2×2 Data-Visualization Grid (Validated Math & Short Metrics)"
        : layout === "pillar-anatomy"
          ? "3-Pillar Editorial Anatomy Breakdown"
          : layout === "checklist"
            ? "6-Item Prioritized Playbook Checklist"
            : layout === "process-flow"
              ? "4-Step Connected Process Flow"
              : layout === "custom-svg"
                ? "Bespoke Sanitized Vector Diagram"
                : layout === "funnel"
                  ? "5-Tier Vector Funnel"
                  : layout === "timeline"
                    ? "5-Milestone Horizontal Roadmap"
                    : "Side-by-Side Comparison Matrix";

    const messengerTrace: VisualMessengerProtocolTrace = {
      protocolVersion: "v4-clean-vector-studio",
      detectedArchetype: layout,
      slotCount,
      visualSkeletonSummary,
      textStrategistSource: llmOutput.source,
      filledSlotIds:
        layout === "stats-dashboard"
          ? (statsCards || []).map((c) => c.id)
          : layout === "pillar-anatomy"
            ? (pillarColumns || []).map((p) => p.id)
            : layout === "checklist"
              ? (checklistItems || []).map((i) => i.id)
              : layout === "custom-svg"
                ? ["custom-svg-layer"]
                : (stages || []).map((s) => s.slotId),
      webResearchGrounded: wasWebGrounded,
      researchSourceCount: researchSourceNames.length,
      researchStatus: wasWebGrounded ? "live-web-grounded" : "ai-synthesis",
    };

    const rawPrompt =
      typeof parsed.imagePrompt === "string" &&
      parsed.imagePrompt.trim().length >= 16
        ? parsed.imagePrompt.trim()
        : fallback.imagePrompt;

    const guardedPrompt = `${sanitizeVisualSubjectForNoText(
      rawPrompt,
      layout,
      input.mode,
    )}, ${NO_TEXT_SUFFIX}`;

    return {
      imagePrompt: guardedPrompt.slice(0, 1200),
      artDirectionSummary:
        typeof parsed.artDirectionSummary === "string" &&
        parsed.artDirectionSummary.trim()
          ? parsed.artDirectionSummary.trim().slice(0, 220)
          : `Clean Vector Studio V4 (${llmOutput.source}): ${visualSkeletonSummary}`,
      overlay: {
        layout,
        surfacePreset,
        brandAccentHex,
        eyebrow:
          typeof rawOverlay.eyebrow === "string" && rawOverlay.eyebrow.trim()
            ? rawOverlay.eyebrow.trim().slice(0, 48)
            : fallback.overlay.eyebrow,
        headline,
        subheading:
          typeof rawOverlay.subheading === "string" &&
          rawOverlay.subheading.trim()
            ? rawOverlay.subheading.trim().slice(0, 150)
            : fallback.overlay.subheading,
        points:
          layout === "stats-dashboard" && statsCards
            ? statsCards.map((c) => `${c.title}: ${c.heroMetric}`)
            : layout === "pillar-anatomy" && pillarColumns
              ? pillarColumns.map((p) => `${p.title}: ${p.summary}`)
              : layout === "checklist" && checklistItems
                ? checklistItems.map((i) => i.title)
                : stages
                  ? stages.map((s) => `${s.title}: ${s.detail}`)
                  : fallback.overlay.points,
        stages,
        statsCards,
        pillarColumns,
        checklistItems,
        strategicPivotBadge:
          layout === "stats-dashboard" ? strategicPivotBadge : undefined,
        keyTakeaway,
        sourcesLine,
        customSvg,
        comparison: layout === "comparison" ? comparison : undefined,
        messengerTrace:
          input.mode === "hybrid-infographic" ? messengerTrace : undefined,
        altText:
          typeof rawOverlay.altText === "string" && rawOverlay.altText.trim()
            ? rawOverlay.altText.trim().slice(0, 140)
            : fallback.overlay.altText,
        theme:
          surfacePreset === "editorial-white" || surfacePreset === "warm-paper"
            ? "light"
            : "dark",
      },
      directorSource: llmOutput.source,
    };
  } catch {
    return fallback;
  }
}
