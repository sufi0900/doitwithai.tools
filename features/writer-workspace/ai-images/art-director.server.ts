import {
  getCloudflareAiBinding,
  readCloudflareRuntimeEnv,
} from "./cloudflare-image.server";
import type {
  InfographicStageIconKey,
  StatCardChartType,
  VisualMessengerProtocolTrace,
  WriterAiComparisonColumn,
  WriterAiImageGenerateRequest,
  WriterAiImageOverlay,
  WriterAiInfographicStageSlot,
  WriterAiOverlayLayout,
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
  "clean text-free atmospheric backdrop only, blank uncluttered negative space, absolutely no text, no letters, no words, no numbers, no percentages, no labels, no charts, no logos, no watermarks";

/**
 * Strips diagram/chart/text terms before sending the backdrop prompt to
 * Cloudflare Workers AI (Leonardo Lucid Origin / FLUX.1 Schnell) so the pixel
 * generator NEVER paints garbled pseudo-text or literal plastic funnels.
 */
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

const STAGE_PALETTE: Array<{ hex: string; icon: InfographicStageIconKey }> = [
  { hex: "#F43F5E", icon: "search" },
  { hex: "#F97316", icon: "file-text" },
  { hex: "#EAB308", icon: "settings" },
  { hex: "#10B981", icon: "target" },
  { hex: "#38BDF8", icon: "trending-up" },
];

const STAT_CARD_ACCENTS = ["#38BDF8", "#F97316", "#F59E0B", "#10B981"] as const;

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

/**
 * Dual-Track Intent Classifier (V3):
 * Independently classifies the optimal visual form from the user's prompt.
 * CRITICAL RULE: "funnel" is ONLY selected when the user explicitly requests a funnel
 * (or TOFU/MOFU/BOFU). General prompts NEVER default to funnel!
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

  // 1. Explicit Funnel (ONLY when explicitly requested)
  if (
    /\b(funnels?|tofu|mofu|bofu|conversion\s+funnel|sales\s+funnel|marketing\s+funnel)\b/i.test(
      combined,
    )
  ) {
    return "funnel";
  }

  // 2. Statistical / Quantitative Data Dashboard (2x2 mixed charts)
  if (
    /\b(stat(?:s|istic|istics|istical)?|data\s+(?:about|on|for|viz|visualization|breakdown|report|dashboard)|metrics?|kpis?|impact\s+on|ctr|click[- ]through|zero[- ]click|percentage|percent|%|benchmarks?|survey|study|studies|numbers?|figures?|market\s+share|adoption\s+rate|decline|compression|growth\s+rate|roi|revenue\s+stats?|analytics|dashboard|trends?\s+data)\b/i.test(
      combined,
    )
  ) {
    return "stats-dashboard";
  }

  // 3. Universal Open-Ended Diagram (Venn, Matrix, SWOT, Flywheel, Mind Map, Flowchart, Architecture)
  if (
    /\b(venn|matrix|quadrant|swot|2x2|flywheel|cycle|loop|mind\s*map|org\s*chart|flowchart|decision\s*tree|architecture\s*diagram|ecosystem|layers?|stack|pyramid|wheel|spectrum|blueprint|system\s*diagram|network|hub\s*and\s*spoke)\b/i.test(
      combined,
    )
  ) {
    return "custom-svg";
  }

  // 4. Side-by-Side Comparison
  if (
    /\b(vs\.?|versus|compar(?:e|es|ed|ing|ison|isons)|difference(?:s)?|before\s+and\s+after|pros\s+and\s+cons)\b/i.test(
      combined,
    )
  ) {
    return "comparison";
  }

  // 5. Chronological Timeline / Roadmap
  if (
    /\b(timelines?|roadmaps?|chronolog(?:y|ical)|milestones?|history|evolution|rollout|phases?|journey)\b/i.test(
      combined,
    )
  ) {
    return "timeline";
  }

  // 6. Clean neutral default: 4-card structured framework ("steps"), NEVER "funnel"
  return "steps";
}

/**
 * Extracts a clean editorial topic & headline from natural-language prompts
 * (e.g. "a statistical data about ai impact on google ranking" -> "AI Impact on Google Search Rankings").
 */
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
      /^(?:please\s+)?(?:can\s+you\s+)?(?:create|generate|make|design|build|show|draw)?\s*(?:me\s+)?(?:a|an|the)?\s*(?:5-stage\s+|multi-stage\s+|step-by-step\s+|detailed\s+|modern\s+|high-quality\s+|statistical\s+|data\s+)?(?:funnel|timeline|roadmap|comparison|process|workflow|step|diagram|chart|visual|image|banner|graphic|infographic|poster|photo|picture|stats?|statistics?|statistical\s+data|data|dashboard|venn\s+diagram|matrix|flowchart|\s)+(?:\s*(?:about|for|of|showing|on|explaining|covering|around)\s+)?/i,
      "",
    )
    .replace(
      /\b(?:funnel|timeline|roadmap|infographic|diagram|chart|statistical\s+data|statistics|dashboard)\b/gi,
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
    headlineAccent: "INTELLIGENCE",
  };
}

/**
 * Sanitizes a Gemini-generated custom `<svg>` layer to guarantee XSS safety
 * and exact `viewBox="0 0 1200 675"` responsiveness before rendering or PNG export.
 */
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

  // Strip dangerous tags and event handlers
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, "");

  // Ensure standard namespace and responsive viewBox
  if (!/xmlns=/.test(svg)) {
    svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace("<svg", '<svg viewBox="0 0 1200 675"');
  }

  // Must contain actual vector primitives or text
  if (!/<(circle|rect|path|polygon|ellipse|line|text|g)\b/i.test(svg)) {
    return null;
  }

  return svg;
}

/**
 * Produces a strictly text-free atmospheric backdrop prompt for Cloudflare Workers AI
 * tailored to the chosen V3 visual layout.
 */
export function sanitizeVisualSubjectForNoText(
  raw: string,
  layout: WriterAiOverlayLayout = "split-left",
  mode: WriterAiImageGenerateRequest["mode"] = "hybrid-infographic",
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
      "modern creative studio desk with real laptop screen turned away, tactile paper notebook, ceramic coffee cup, natural daylight streaming through architectural blinds",
      "shot on 35mm f/1.8 prime lens, shallow depth of field, realistic natural material textures, Kodak Portra editorial color grading, no 3D plastic objects, no CGI",
    ].join(", ");
  }

  if (layout === "stats-dashboard") {
    return "Deep midnight-navy obsidian intelligence studio backdrop (#060B18) with subtle cool sapphire ambient glow in top-left and faint emerald ambient glow in bottom-right, ultra-clean dark glassmorphic negative space across all four quadrants, completely empty uncluttered dark canvas";
  }
  if (layout === "custom-svg") {
    return "Deep obsidian-indigo architectural studio canvas (#070B19) with gentle centered atmospheric radial depth and completely blank uncluttered dark negative space for an overlaid vector diagram";
  }
  if (layout === "funnel") {
    return "Deep midnight-navy obsidian technical studio backdrop (#070B19) with subtle radial indigo atmospheric vignette in the center and fine micro-grid texture, dark glassmorphic ambient depth, completely empty uncluttered dark canvas";
  }
  if (layout === "timeline") {
    return "Deep obsidian-slate architectural canvas (#080D1A) with subtle horizontal ambient light depth and clean dark glassmorphic negative space across the entire frame";
  }
  if (layout === "comparison") {
    return "Symmetrical split-screen dark matte studio backdrop (#090D16) with subtle cool sapphire ambient depth on the left half and warm emerald-teal ambient depth on the right half, completely blank uncluttered dark surfaces";
  }
  if (layout === "steps") {
    return "Wide dark obsidian-navy architectural canvas (#080C18) with soft ambient rim light and completely open uncluttered dark negative space for 4 structured diagram cards";
  }

  if (stripped.length < 12) {
    return "Editorial modern workspace atmosphere with sleek architectural glass, warm natural rim lighting, and generous dark negative space on the left half";
  }

  return `Editorial studio scene evoking ${stripped}, refined architectural glass and natural lighting, generous uncluttered dark negative space on the left 60%`;
}

function buildLayoutBackdropCue(
  mode: WriterAiImageGenerateRequest["mode"],
  layout: WriterAiOverlayLayout,
): string {
  if (mode === "editorial-photo") {
    return "authentic photojournalism aesthetic, natural daylight and warm practical studio lights, 35mm lens depth of field, zero artificial neon gradients";
  }
  if (layout === "stats-dashboard") {
    return "uniform deep navy-obsidian intelligence dashboard canvas designed as a dark backdrop for 4 crisp statistical data-visualization cards";
  }
  if (layout === "custom-svg") {
    return "uniform deep obsidian-navy technical canvas designed as a dark backdrop for a bespoke vector diagram";
  }
  if (layout === "funnel") {
    return "uniform deep navy-obsidian technical canvas designed as a dark backdrop for a central 5-stage vector funnel diagram and left/right callout columns";
  }
  if (layout === "timeline") {
    return "uniform deep slate-navy technical canvas designed as a dark backdrop for a 5-node connected roadmap diagram";
  }
  if (layout === "comparison") {
    return "dual-zone dark matte backdrop with empty left and right halves for side-by-side comparison cards";
  }
  if (layout === "steps") {
    return "wide dark matte technical canvas with uncluttered grid zones for 4 connected workflow cards";
  }
  return "editorial magazine hero photography, rich moody lighting, generous uncluttered dark negative space on the left half for crisp headline overlay";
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
    right: toDisplayTitle(fallbackHeading.slice(0, 34)) || "AI-Optimized Workflow",
  };
}

/**
 * Offline / Fallback Statistical Dashboard Synthesizer.
 * When the user asks about AI impact on Google rankings, returns real 2025-2026
 * benchmark studies; for any other topic, produces a clean structured 4-card
 * analytical template ready for live Gemini search enrichment.
 */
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
      eyebrow: "SEO & SEARCH INTELLIGENCE REPORT • 2025–2026",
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
          title: "AI Overview (AIO) Search Coverage",
          subtitle: "Share of US desktop queries displaying an AI-generated summary",
          sourceBadge: "BrightEdge / Similarweb",
          heroMetric: "39%–50%",
          explanation:
            "of US desktop search queries now trigger an AI Overview above traditional organic blue links, led by informational & comparison searches.",
          accentHex: "#38BDF8",
          chartType: "donut-ring",
          donutPercent: 45,
          donutCenterValue: "~45%",
          donutCenterLabel: "AVG COVERAGE",
        },
        {
          id: "stat-2",
          cardNumber: 2,
          title: "#1 Organic Rank CTR Decline",
          subtitle: "Average CTR loss for #1 organic position when an AI Overview appears",
          sourceBadge: "Ahrefs Longitudinal Study",
          heroMetric: "-58%",
          explanation:
            "lower average CTR for the #1 organic page in 2026 vs. non-AIO queries — nearly double the -34.5% drop seen in early 2025.",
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
          subtitle: "Queries resolved directly on Google without clicking an external site",
          sourceBadge: "CMU / ISB Field Study",
          heroMetric: "73%",
          explanation:
            "zero-click rate on AIO-enabled queries, driving a -39.8% drop in outbound organic clicks to publishers.",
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
              label: "Outbound Site Click",
              valueText: "27% Click",
              percent: 27,
              colorHex: "#475569",
            },
          ],
          footnote:
            "Uncited page-one results suffer the steepest traffic loss below the fold.",
        },
        {
          id: "stat-4",
          cardNumber: 4,
          title: "Desktop #1 CTR Compression",
          subtitle: "Actual click-through rate on heavily AIO-impacted desktop segments",
          sourceBadge: "DataForSEO Tracking",
          heroMetric: "17.8% → 7.4%",
          explanation:
            "Top desktop #1 CTR compressed by more than half, making inline AI Overview citations essential for visibility.",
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
              label: "AIO-Impacted Desktop",
              valueText: "7.4% CTR",
              percent: 38,
              colorHex: "#38BDF8",
            },
          ],
        },
      ],
      keyTakeaway:
        "Ranking #1 no longer guarantees traffic. Winning requires AI Share of Voice (AISOV) & Generative Engine Optimization (GEO).",
      sourcesLine:
        "Sources: Ahrefs, DataForSEO, BrightEdge, Similarweb, CMU/ISB (2025–2026)",
    };
  }

  return {
    eyebrow: "DATA INTELLIGENCE BRIEF • 2025–2026",
    headline: `${coreTopic} — Key Metrics`,
    subheading: `Structured statistical overview and performance benchmarks for ${coreTopic}`,
    strategicPivotBadge: {
      label: "Core Shift",
      value: "Manual → Data-Driven",
    },
    statsCards: [
      {
        id: "stat-1",
        cardNumber: 1,
        title: "Adoption & Market Penetration",
        subtitle: `Primary adoption benchmark across ${coreTopic}`,
        sourceBadge: "Industry Benchmark",
        heroMetric: "62%",
        explanation: `Organizations actively integrating ${coreTopic} workflows into core production operations.`,
        accentHex: "#38BDF8",
        chartType: "donut-ring",
        donutPercent: 62,
        donutCenterValue: "62%",
        donutCenterLabel: "ADOPTION",
      },
      {
        id: "stat-2",
        cardNumber: 2,
        title: "Year-over-Year Velocity Shift",
        subtitle: "Comparative acceleration from early baseline to current maturity",
        sourceBadge: "Benchmark Tracking",
        heroMetric: "+44%",
        explanation: `Measured efficiency and output improvement across mature ${coreTopic} deployments.`,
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
        title: "Resource & Effort Allocation",
        subtitle: "Breakdown between automated workflows and manual review",
        sourceBadge: "Operational Split",
        heroMetric: "68%",
        explanation: `Share of repeatable ${coreTopic} tasks handled via structured automation vs. human oversight.`,
        accentHex: "#F59E0B",
        chartType: "stacked-split",
        bars: [
          {
            label: "Automated Core",
            valueText: "68% Automated",
            percent: 68,
            colorHex: "#F59E0B",
          },
          {
            label: "Manual Strategy",
            valueText: "32% Human",
            percent: 32,
            colorHex: "#475569",
          },
        ],
      },
      {
        id: "stat-4",
        cardNumber: 4,
        title: "Before vs. After Impact",
        subtitle: "Observed outcome improvement after structured optimization",
        sourceBadge: "Outcome Delta",
        heroMetric: "2.3×",
        explanation: `Consistent performance lift recorded after standardizing ${coreTopic} measurement.`,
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
    keyTakeaway: `Connect live Gemini search grounding for real-time cited statistics on ${coreTopic}.`,
    sourcesLine: "Sources: Industry Benchmark Synthesis (2025–2026)",
  };
}

/**
 * Fallback bespoke SVG generator for `custom-svg` prompts (Venn, SWOT, Flywheel, etc.)
 * when Gemini is offline, so `custom-svg` always renders a crisp 1200x675 vector diagram.
 */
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
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <radialGradient id="v1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38BDF8" stop-opacity="0.34"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0.08"/></radialGradient>
    <radialGradient id="v2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#10B981" stop-opacity="0.34"/><stop offset="100%" stop-color="#10B981" stop-opacity="0.08"/></radialGradient>
    <radialGradient id="v3" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0.34"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0.08"/></radialGradient>
  </defs>
  <circle cx="470" cy="300" r="185" fill="url(#v1)" stroke="#38BDF8" stroke-width="2.5"/>
  <circle cx="730" cy="300" r="185" fill="url(#v2)" stroke="#10B981" stroke-width="2.5"/>
  <circle cx="600" cy="455" r="185" fill="url(#v3)" stroke="#F59E0B" stroke-width="2.5"/>
  <text x="385" y="275" fill="#E0F2FE" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR A</text>
  <text x="385" y="305" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">Discovery &amp; Authority</text>
  <text x="815" y="275" fill="#D1FAE5" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR B</text>
  <text x="815" y="305" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">Direct Answers &amp; Schema</text>
  <text x="600" y="515" fill="#FEF3C7" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="800" text-anchor="middle">PILLAR C</text>
  <text x="600" y="545" fill="#94A3B8" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">AI Citations &amp; Entity Trust</text>
  <circle cx="600" cy="360" r="56" fill="#0F172A" fill-opacity="0.88" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2"/>
  <text x="600" y="355" fill="#FFFFFF" font-family="Inter,system-ui,sans-serif" font-size="14" font-weight="800" text-anchor="middle">UNIFIED</text>
  <text x="600" y="376" fill="#38BDF8" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700" text-anchor="middle">IMPACT</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <rect x="70" y="130" width="490" height="220" rx="18" fill="#0F172A" fill-opacity="0.88" stroke="#38BDF8" stroke-width="2"/>
  <rect x="640" y="130" width="490" height="220" rx="18" fill="#0F172A" fill-opacity="0.88" stroke="#10B981" stroke-width="2"/>
  <rect x="70" y="390" width="490" height="220" rx="18" fill="#0F172A" fill-opacity="0.88" stroke="#F59E0B" stroke-width="2"/>
  <rect x="640" y="390" width="490" height="220" rx="18" fill="#0F172A" fill-opacity="0.88" stroke="#F43F5E" stroke-width="2"/>
  <text x="105" y="182" fill="#38BDF8" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">01 • CORE INPUTS</text>
  <text x="105" y="218" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Foundational drivers &amp; research signals for ${safeTopic}</text>
  <text x="675" y="182" fill="#10B981" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">02 • STRATEGIC ENGINE</text>
  <text x="675" y="218" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Repeatable workflows, architecture &amp; semantic alignment</text>
  <text x="105" y="442" fill="#F59E0B" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">03 • KEY CONSTRAINTS</text>
  <text x="105" y="478" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Risk controls, latency limits &amp; quality guardrails</text>
  <text x="675" y="442" fill="#F43F5E" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="800">04 • MEASURABLE OUTCOMES</text>
  <text x="675" y="478" fill="#E2E8F0" font-family="Inter,system-ui,sans-serif" font-size="15">Verified KPIs, visibility share &amp; compounding feedback loop</text>
</svg>`;
}

export function synthesizeDomainStagesForTopic(
  coreTopic: string,
  layout: WriterAiOverlayLayout,
  sectionSummary?: string,
): WriterAiInfographicStageSlot[] {
  const topicLower = coreTopic.toLowerCase();
  const isContentOrSeo =
    /\b(content|writing|seo|blog|copywriting|article|keyword|serp|search|editorial|marketing|aeo|geo)\b/i.test(
      topicLower,
    );

  if (isContentOrSeo && layout === "funnel") {
    return [
      {
        slotId: "slot-1",
        stepNumber: 1,
        title: "DISCOVERY & INTENT (TOFU)",
        tag: "TOFU",
        detail:
          "Target high-intent search queries, map entity gaps, and craft magnetic headlines.",
        metricBadge: "Stage 01",
        iconKey: STAGE_PALETTE[0].icon,
        colorHex: STAGE_PALETTE[0].hex,
      },
      {
        slotId: "slot-2",
        stepNumber: 2,
        title: "RESEARCH & OUTLINING",
        tag: "STRUCTURE",
        detail:
          "Analyze SERP winners, structure H2/H3 information gain, and address audience pain points.",
        metricBadge: "Stage 02",
        iconKey: STAGE_PALETTE[1].icon,
        colorHex: STAGE_PALETTE[1].hex,
      },
      {
        slotId: "slot-3",
        stepNumber: 3,
        title: "DRAFTING & SEO OPTIMIZATION (MOFU)",
        tag: "MOFU",
        detail:
          "Weave semantic NLP entities naturally, optimize meta tags, and maximize scannability.",
        metricBadge: "Stage 03",
        iconKey: STAGE_PALETTE[2].icon,
        colorHex: STAGE_PALETTE[2].hex,
      },
      {
        slotId: "slot-4",
        stepNumber: 4,
        title: "REFINING & CONVERSION (BOFU)",
        tag: "BOFU",
        detail:
          "Embed high-clarity CTAs, strengthen internal link anchors, and add verifiable proof.",
        metricBadge: "Stage 04",
        iconKey: STAGE_PALETTE[3].icon,
        colorHex: STAGE_PALETTE[3].hex,
      },
      {
        slotId: "slot-5",
        stepNumber: 5,
        title: "MEASURE & ITERATE (REINVEST)",
        tag: "GROWTH",
        detail:
          "Track engagement & AI citations, refresh decaying sections, and A/B test titles.",
        metricBadge: "Stage 05",
        iconKey: STAGE_PALETTE[4].icon,
        colorHex: STAGE_PALETTE[4].hex,
      },
    ];
  }

  const summarySentences = (sectionSummary || "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter((s) => s.length >= 18 && s.length <= 120);

  const stageTemplates =
    layout === "timeline"
      ? [
          {
            title: "PHASE 1: BASELINE & DISCOVERY",
            tag: "PHASE 01",
            detail: `Audit current ${coreTopic} bottlenecks, baseline metrics, and core requirements.`,
          },
          {
            title: "PHASE 2: ARCHITECTURE & PLANNING",
            tag: "PHASE 02",
            detail: `Design structured ${coreTopic} workflows, data contracts, and quality guardrails.`,
          },
          {
            title: "PHASE 3: CORE IMPLEMENTATION",
            tag: "PHASE 03",
            detail: `Execute high-leverage ${coreTopic} automation with real-time validation checkpoints.`,
          },
          {
            title: "PHASE 4: OPTIMIZATION & QA",
            tag: "PHASE 04",
            detail: `Benchmark output speed, eliminate friction, and verify accuracy across edge cases.`,
          },
          {
            title: "PHASE 5: SCALE & CONTINUOUS LOOP",
            tag: "PHASE 05",
            detail: `Monitor live telemetry, compound performance gains, and iterate on feedback.`,
          },
        ]
      : layout === "funnel"
        ? [
            {
              title: "1. DISCOVERY & FOUNDATION (TOFU)",
              tag: "TOFU",
              detail: `Identify high-impact ${coreTopic} opportunities, audience intent, and baseline KPIs.`,
            },
            {
              title: "2. STRATEGY & STRUCTURAL DESIGN",
              tag: "PLANNING",
              detail: `Map repeatable ${coreTopic} frameworks, priority workflows, and decision criteria.`,
            },
            {
              title: "3. EXECUTION & OPTIMIZATION (MOFU)",
              tag: "MOFU",
              detail: `Deploy core ${coreTopic} levers with automated quality checks and semantic precision.`,
            },
            {
              title: "4. CONVERSION & ACTIVATION (BOFU)",
              tag: "BOFU",
              detail: `Turn qualified engagement into measurable outcomes with frictionless pathways.`,
            },
            {
              title: "5. TELEMETRY & ITERATION (SCALE)",
              tag: "REINVEST",
              detail: `Analyze conversion attribution, refine underperforming stages, and scale winners.`,
            },
          ]
        : [
            {
              title: "1. CORE SIGNAL ANALYSIS",
              tag: "INPUTS",
              detail: `Audit key drivers, data sources, and baseline performance across ${coreTopic}.`,
            },
            {
              title: "2. STRUCTURAL ARCHITECTURE",
              tag: "DESIGN",
              detail: `Organize high-leverage ${coreTopic} workflows with clear decision guardrails.`,
            },
            {
              title: "3. EXECUTION & OPTIMIZATION",
              tag: "ACTION",
              detail: `Deploy targeted ${coreTopic} improvements backed by verifiable quality checks.`,
            },
            {
              title: "4. MEASUREMENT & COMPOUNDING",
              tag: "IMPACT",
              detail: `Track live KPIs, surface bottlenecks early, and iterate continuously.`,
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

/**
 * Deterministic Art Director & Fallback Synthesizer (V3).
 */
export function buildDeterministicArtDirection(
  input: WriterAiImageGenerateRequest,
): ArtDirectionPlan {
  const focusHeading = (input.sectionHeading?.trim() || input.articleTitle).trim();
  const userIdea = input.userPrompt?.trim();
  const layout = detectRequestedLayout(input);

  const { coreTopic, formattedHeadline, headlineAccent } =
    extractCoreTopicFromPrompt(userIdea, focusHeading);

  const visualSubject = sanitizeVisualSubjectForNoText(
    userIdea || focusHeading,
    layout,
    input.mode,
  );

  const imagePrompt = [
    visualSubject,
    buildLayoutBackdropCue(input.mode, layout),
    NO_TEXT_SUFFIX,
  ].join(", ");

  if (layout === "stats-dashboard") {
    const stats = synthesizeStatsDashboardFallback(coreTopic, userIdea);
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v3-universal-research-messenger",
      detectedArchetype: "stats-dashboard",
      slotCount: stats.statsCards.length,
      visualSkeletonSummary:
        "2×2 Mixed Data-Visualization Intelligence Grid (Donut Ring, Dual Bars, 100% Stacked Split, Before→After Delta)",
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: stats.statsCards.map((c) => c.id),
      webResearchGrounded: false,
      researchSourceCount: 0,
    };

    return {
      imagePrompt,
      artDirectionSummary: `Universal Messenger V3: 2×2 Statistical Data Dashboard (${stats.headline}) with 4 mixed vector charts.`,
      overlay: {
        layout: "stats-dashboard",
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
        theme: "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  if (layout === "custom-svg") {
    const svg = buildFallbackCustomSvg(coreTopic, userIdea);
    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v3-universal-research-messenger",
      detectedArchetype: "custom-svg",
      slotCount: 4,
      visualSkeletonSummary: `Bespoke 1200×675 Vector Diagram Layer (${coreTopic})`,
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: ["svg-canvas"],
      webResearchGrounded: false,
      researchSourceCount: 0,
    };

    return {
      imagePrompt,
      artDirectionSummary: `Universal Messenger V3: Bespoke sanitized SVG vector diagram for ${coreTopic}.`,
      overlay: {
        layout: "custom-svg",
        eyebrow: "CUSTOM VECTOR ARCHITECTURE",
        headline: formattedHeadline,
        headlineAccent,
        subheading: `Visual diagram mapping ${coreTopic}.`,
        points: [],
        customSvg: svg,
        keyTakeaway: `Custom geometric diagram generated specifically for ${coreTopic}.`,
        messengerTrace: trace,
        altText: `Custom vector diagram illustrating ${coreTopic}`.slice(0, 140),
        theme: "dark",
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
      badge: "AI-Optimized",
      points: [
        `${right} with real-time entity and intent mapping`,
        "Automated brief, live scoring, and diagram generation",
        "Engineered for both SERP rankings and AI citations",
      ],
    };

    const trace: VisualMessengerProtocolTrace = {
      protocolVersion: "v3-universal-research-messenger",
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
    };

    return {
      imagePrompt,
      artDirectionSummary: `Universal Messenger V3: Dual-zone comparison matrix (${left} vs. ${right}).`,
      overlay: {
        layout: "comparison",
        eyebrow: "SIDE-BY-SIDE COMPARISON",
        headline: `${left} vs. ${right}`,
        headlineAccent: right,
        subheading: `Key operational and performance differences between ${left} and ${right}.`,
        points: [
          `${left}: static manual workflow`,
          `${right}: structured AI-assisted execution`,
        ],
        comparison: { left: leftCol, right: rightCol },
        messengerTrace: trace,
        altText: `Comparison infographic: ${left} versus ${right}`.slice(0, 140),
        theme: "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  const stages = synthesizeDomainStagesForTopic(
    coreTopic,
    layout,
    input.sectionSummary,
  );
  const slotCount = layout === "steps" ? 4 : 5;
  const activeStages = stages.slice(0, slotCount);

  const trace: VisualMessengerProtocolTrace = {
    protocolVersion: "v3-universal-research-messenger",
    detectedArchetype: layout,
    slotCount,
    visualSkeletonSummary:
      layout === "funnel"
        ? "5-Tier Conical Funnel Diagram + Left Stage Badges & Right Tactical Callouts"
        : layout === "timeline"
          ? "5-Node Connected Roadmap + Milestone Cards"
          : "4-Stage Connected Process Grid",
    textStrategistSource: "domain-semantic-synthesizer",
    filledSlotIds: activeStages.map((s) => s.slotId),
    webResearchGrounded: false,
    researchSourceCount: 0,
  };

  const overlay: WriterAiImageOverlay = {
    layout,
    eyebrow:
      input.mode === "hybrid-infographic"
        ? layout === "funnel"
          ? "5-STAGE OPTIMIZATION FUNNEL"
          : layout === "timeline"
            ? "STRATEGIC EXECUTION ROADMAP"
            : "4-STAGE FRAMEWORK"
        : input.target === "featured"
          ? "FEATURED EDITORIAL"
          : "KEY INSIGHT",
    headline: formattedHeadline,
    headlineAccent,
    subheading: input.sectionSummary
      ? input.sectionSummary.trim().slice(0, 145)
      : `End-to-end strategic framework for ${coreTopic}.`,
    points:
      input.mode === "hybrid-infographic"
        ? activeStages.map((s) => `${s.title}: ${s.detail}`)
        : [],
    stages: input.mode === "hybrid-infographic" ? activeStages : undefined,
    messengerTrace: input.mode === "hybrid-infographic" ? trace : undefined,
    altText:
      input.mode === "hybrid-infographic"
        ? `${formattedHeadline} infographic showing ${activeStages.length} structured stages`.slice(
            0,
            140,
          )
        : `Editorial visual illustrating ${formattedHeadline}`.slice(0, 140),
    theme: "dark",
  };

  return {
    imagePrompt,
    artDirectionSummary: `Universal Messenger V3: Directed ${input.mode} (${layout}) visual with ${activeStages.length} structured slots.`,
    overlay,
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
): WriterAiInfographicStageSlot[] {
  if (!Array.isArray(rawStages) || rawStages.length < 3) {
    return fallbackStages.slice(0, targetCount);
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
        ? obj.title.trim().slice(0, 46)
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
      iconKey: STAGE_PALETTE[i % STAGE_PALETTE.length].icon,
      colorHex: STAGE_PALETTE[i % STAGE_PALETTE.length].hex,
    });
  }

  while (parsed.length < targetCount && fallbackStages[parsed.length]) {
    parsed.push(fallbackStages[parsed.length]);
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
): WriterAiStatBarItem[] {
  if (!Array.isArray(rawBars) || rawBars.length < 2) {
    return (
      fallbackBars || [
        { label: "Baseline", valueText: "35%", percent: 35, colorHex: "#F59E0B" },
        { label: "Current", valueText: "78%", percent: 78, colorHex: defaultAccent },
      ]
    );
  }
  const bars: WriterAiStatBarItem[] = [];
  for (let i = 0; i < Math.min(rawBars.length, 3); i += 1) {
    const b = rawBars[i] as Record<string, unknown>;
    if (!b || typeof b !== "object") continue;
    bars.push({
      label:
        typeof b.label === "string" && b.label.trim()
          ? b.label.trim().slice(0, 32)
          : `Series ${i + 1}`,
      valueText:
        typeof b.valueText === "string" && b.valueText.trim()
          ? b.valueText.trim().slice(0, 22)
          : `${clampPercent(b.percent, 50)}%`,
      percent: clampPercent(b.percent, i === 0 ? 45 : 75),
      colorHex:
        typeof b.colorHex === "string" && /^#[0-9A-Fa-f]{6}$/.test(b.colorHex.trim())
          ? b.colorHex.trim()
          : i === 0
            ? defaultAccent
            : "#38BDF8",
    });
  }
  return bars.length >= 2
    ? bars
    : fallbackBars || [
        { label: "Baseline", valueText: "35%", percent: 35, colorHex: "#F59E0B" },
        { label: "Current", valueText: "78%", percent: 78, colorHex: defaultAccent },
      ];
}

function parseStatsCards(
  rawCards: unknown,
  fallbackCards: WriterAiStatCard[],
): WriterAiStatCard[] {
  if (!Array.isArray(rawCards) || rawCards.length < 2) {
    return fallbackCards;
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
      typeof obj.accentHex === "string" &&
      /^#[0-9A-Fa-f]{6}$/.test(obj.accentHex.trim())
        ? obj.accentHex.trim()
        : STAT_CARD_ACCENTS[i % STAT_CARD_ACCENTS.length];

    cards.push({
      id: `stat-${i + 1}`,
      cardNumber: i + 1,
      title:
        typeof obj.title === "string" && obj.title.trim()
          ? obj.title.trim().slice(0, 48)
          : fb.title,
      subtitle:
        typeof obj.subtitle === "string" && obj.subtitle.trim()
          ? obj.subtitle.trim().slice(0, 86)
          : fb.subtitle,
      sourceBadge:
        typeof obj.sourceBadge === "string" && obj.sourceBadge.trim()
          ? obj.sourceBadge.trim().slice(0, 32)
          : fb.sourceBadge,
      heroMetric:
        typeof obj.heroMetric === "string" && obj.heroMetric.trim()
          ? obj.heroMetric.trim().slice(0, 22)
          : fb.heroMetric,
      explanation:
        typeof obj.explanation === "string" && obj.explanation.trim()
          ? obj.explanation.trim().slice(0, 145)
          : fb.explanation,
      accentHex,
      chartType,
      donutPercent:
        chartType === "donut-ring"
          ? clampPercent(obj.donutPercent, fb.donutPercent ?? 50)
          : undefined,
      donutCenterValue:
        chartType === "donut-ring" &&
        typeof obj.donutCenterValue === "string" &&
        obj.donutCenterValue.trim()
          ? obj.donutCenterValue.trim().slice(0, 12)
          : fb.donutCenterValue,
      donutCenterLabel:
        chartType === "donut-ring" &&
        typeof obj.donutCenterLabel === "string" &&
        obj.donutCenterLabel.trim()
          ? obj.donutCenterLabel.trim().slice(0, 18)
          : fb.donutCenterLabel,
      bars:
        chartType !== "donut-ring"
          ? parseStatBars(obj.bars, fb.bars, accentHex)
          : undefined,
      footnote:
        typeof obj.footnote === "string" && obj.footnote.trim()
          ? obj.footnote.trim().slice(0, 96)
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
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.5-flash-lite",
      ].filter((m): m is string => Boolean(m && m.trim())),
    ),
  );
  return { apiKey: apiKey || null, candidateModels };
}

/**
 * V3 Call 1 — Live Web Research Pass (Gemini Google Search Grounding):
 * Runs `tools: [{ google_search: {} }]` (WITHOUT `responseMimeType: "application/json"`,
 * which v1beta rejects alongside search tools) to gather real, up-to-date 2025–2026
 * statistics, cited studies, and factual domain context before designing the visual.
 */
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
    "1. Up to 4 distinct verified quantitative statistics or key insights with exact numbers/percentages and the exact study/organization name (e.g., Ahrefs, BrightEdge, Similarweb, DataForSEO, Gartner, Pew, McKinsey, etc.).",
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
          generationConfig: {
            temperature: 0.2,
          },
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

/**
 * V3 Call 2 — Dual-Track Visual Architect & Grounded Content Compiler:
 * Calls Gemini Flash (or falls back to native Cloudflare Workers AI Llama-3.3-70B)
 * with strict JSON output mode.
 */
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
        // Continue to next candidate model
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
          max_tokens: 1400,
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
      // Fall back cleanly to deterministic synthesizer
    }
  }

  return null;
}

/**
 * Universal Visual-Text Messenger Protocol V3:
 * 1. Dual-Track Analysis: Independently decides (A) the optimal visual form
 *    (`stats-dashboard`, `custom-svg`, `comparison`, `timeline`, `steps`, or `funnel` ONLY if requested)
 *    AND (B) live web-researched content via Gemini Search Grounding (`tools: [{ google_search: {} }]`).
 * 2. Compiles strict JSON with exact data charts / SVG / comparison / stages + a strictly
 *    text-free atmospheric backdrop prompt for Cloudflare Workers AI.
 */
export async function directWriterVisualPrompt(
  input: WriterAiImageGenerateRequest,
): Promise<ArtDirectionPlan> {
  const fallback = buildDeterministicArtDirection(input);
  const detectedLayout = fallback.overlay.layout || "steps";
  const isAutoLayout =
    !input.requestedLayout || input.requestedLayout === "auto";

  // Step 1: Run Live Web Research Pass for hybrid infographics (skips for pure editorial photos)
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

  const systemPrompt = [
    "You are the Universal Visual-Text Messenger V3 Architect inside a Two-Model Infographic Engine.",
    "DUAL-TRACK ARCHITECTURE:",
    "- TRACK A (VISUAL FORM DECISION): Independently choose the SINGLE BEST visual form for the user's request:",
    '  1. "stats-dashboard": 2x2 Mixed Data-Visualization Intelligence Grid with 4 cards — Card 1 "donut-ring", Card 2 "dual-bar", Card 3 "stacked-split", Card 4 "before-after" — plus a top-right Strategic Pivot badge, bottom Key Takeaway, and Sources line. ALWAYS pick this for statistics, data, metrics, impact percentages, CTR, market share, studies, or surveys.',
    '  2. "custom-svg": Bespoke sanitized 1200x675 SVG diagram (`overlay.customSvg`) for Venn diagrams, 2x2 SWOT matrices, circular flywheels, mind maps, layered architectures, or flowcharts.',
    '  3. "comparison": Side-by-side 2-column comparison matrix (`left` vs `right`, 3 points each).',
    '  4. "timeline": 5-node chronological roadmap with milestone cards.',
    '  5. "steps": 4-card structured framework / workflow grid.',
    '  6. "funnel": 5-stage 3D conical funnel. STRICT RULE: NEVER choose "funnel" unless the user explicitly asks for a funnel or TOFU/MOFU/BOFU.',
    "- TRACK B (RESEARCHED CONTENT): Use the Live Web Research Brief below (when provided) to populate exact, verified 2025–2026 numbers, study names, and concrete domain insights. NEVER output generic boilerplate like '1. Data Analysis, 2. Content Creation'.",
    "",
    "Return ONLY valid JSON matching this contract:",
    '{"imagePrompt":string,"artDirectionSummary":string,"overlay":{"layout":"stats-dashboard"|"custom-svg"|"comparison"|"timeline"|"steps"|"funnel"|"split-left","eyebrow":string,"headline":string,"headlineAccent":string,"subheading":string,"strategicPivotBadge":{"label":string,"value":string}|null,"statsCards":[{"title":string,"subtitle":string,"sourceBadge":string,"heroMetric":string,"explanation":string,"accentHex":"#38BDF8"|"#F97316"|"#F59E0B"|"#10B981","chartType":"donut-ring"|"dual-bar"|"stacked-split"|"before-after","donutPercent":number,"donutCenterValue":string,"donutCenterLabel":string,"bars":[{"label":string,"valueText":string,"percent":number,"colorHex":string}],"footnote":string}]|null,"customSvg":string|null,"stages":[{"title":string,"tag":string,"detail":string}]|null,"comparison":{"left":{"title":string,"badge":string,"points":string[]},"right":{"title":string,"badge":string,"points":string[]}}|null,"keyTakeaway":string,"sourcesLine":string,"altText":string,"theme":"dark"}}',
    "",
    "STRICT QUALITY RULES:",
    "1. For `stats-dashboard`, provide EXACTLY 4 rich `statsCards` using varied chartTypes (`donut-ring`, `dual-bar`, `stacked-split`, `before-after`), exact sourceBadge per card (e.g. 'BrightEdge / Similarweb', 'Ahrefs Study'), a crisp `strategicPivotBadge`, a punchy `keyTakeaway`, and a `sourcesLine`.",
    "2. For `custom-svg`, generate a clean, high-contrast dark-theme `<svg viewBox=\"0 0 1200 675\">` with readable Inter/sans-serif labels (font-size 14–22px), generous padding, zero overlapping text, and zero scripts.",
    "3. For `funnel` or `timeline`, provide EXACTLY 5 stages. For `steps`, provide EXACTLY 4 stages. Keep stage titles under 40 chars so they wrap cleanly.",
    "4. `imagePrompt` MUST describe ONLY an uncluttered dark atmospheric backdrop (or authentic 35mm photography for `editorial-photo`) with ZERO text, ZERO letters, ZERO charts, ZERO numbers, and ZERO literal kitchen funnels.",
  ].join("\n");

  const userMessage = [
    `Article Title: ${input.articleTitle}`,
    input.sectionHeading ? `Section Heading: ${input.sectionHeading}` : "",
    input.sectionSummary
      ? `Section Context: ${input.sectionSummary.slice(0, 500)}`
      : "",
    `Visual Mode: ${input.mode}`,
    isAutoLayout
      ? `Visual Form Mode: AUTO-DECIDE (Initial classifier hint: ${detectedLayout} — you may choose the best form among stats-dashboard, custom-svg, comparison, timeline, steps, or funnel ONLY if explicitly requested).`
      : `Locked Visual Form Requested by User: ${input.requestedLayout}`,
    input.userPrompt
      ? `User Prompt (HIGHEST PRIORITY): ${input.userPrompt}`
      : "",
    researchBrief
      ? `\n--- LIVE WEB RESEARCH BRIEF (USE THESE VERIFIED FACTS & CITATIONS) ---\n${researchBrief}\nGrounded Sources: ${researchSourceNames.join(", ")}`
      : "",
    "Respond with strictly valid JSON.",
  ]
    .filter(Boolean)
    .join("\n");

  const llmOutput = await callMessengerReasoningLlm(
    systemPrompt,
    userMessage,
    Boolean(researchBrief),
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

    const rawLayout = rawOverlay.layout;
    const validLayouts: WriterAiOverlayLayout[] = [
      "stats-dashboard",
      "custom-svg",
      "comparison",
      "timeline",
      "steps",
      "funnel",
      "split-left",
    ];

    let layout: WriterAiOverlayLayout =
      input.mode !== "hybrid-infographic"
        ? "split-left"
        : !isAutoLayout && input.requestedLayout
          ? (input.requestedLayout as WriterAiOverlayLayout)
          : typeof rawLayout === "string" &&
              validLayouts.includes(rawLayout as WriterAiOverlayLayout)
            ? (rawLayout as WriterAiOverlayLayout)
            : detectedLayout;

    // Hard guardrail: NEVER allow AI to pick "funnel" in auto mode unless user prompt explicitly asks for funnel
    if (
      isAutoLayout &&
      layout === "funnel" &&
      !/\b(funnels?|tofu|mofu|bofu)\b/i.test(
        `${input.userPrompt || ""} ${input.sectionHeading || ""}`,
      )
    ) {
      layout = detectedLayout === "funnel" ? "steps" : detectedLayout;
    }

    const rawPrompt =
      typeof parsed.imagePrompt === "string" &&
      parsed.imagePrompt.trim().length >= 16
        ? parsed.imagePrompt.trim()
        : fallback.imagePrompt;

    const sanitizedSubject = sanitizeVisualSubjectForNoText(
      rawPrompt,
      layout,
      input.mode,
    );
    const guardedPrompt = `${sanitizedSubject}, ${buildLayoutBackdropCue(
      input.mode,
      layout,
    )}, ${NO_TEXT_SUFFIX}`;

    const headline =
      typeof rawOverlay.headline === "string" &&
      rawOverlay.headline.trim().length >= 4
        ? rawOverlay.headline.trim().slice(0, 78)
        : fallback.overlay.headline;

    const headlineAccent =
      typeof rawOverlay.headlineAccent === "string" &&
      rawOverlay.headlineAccent.trim()
        ? rawOverlay.headlineAccent.trim().slice(0, 36)
        : fallback.overlay.headlineAccent;

    const keyTakeaway =
      typeof rawOverlay.keyTakeaway === "string" && rawOverlay.keyTakeaway.trim()
        ? rawOverlay.keyTakeaway.trim().slice(0, 180)
        : fallback.overlay.keyTakeaway;

    const sourcesLine =
      typeof rawOverlay.sourcesLine === "string" && rawOverlay.sourcesLine.trim()
        ? rawOverlay.sourcesLine.trim().slice(0, 140)
        : researchSourceNames.length > 0
          ? `Sources: ${researchSourceNames.join(", ")}`
          : fallback.overlay.sourcesLine;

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
              ? sp.label.trim().slice(0, 26)
              : "Strategic Pivot",
          value: sp.value.trim().slice(0, 36),
        };
      }
    }

    let statsCards: WriterAiStatCard[] | undefined;
    let customSvg: string | undefined;
    let stages: WriterAiInfographicStageSlot[] | undefined;
    let comparison = fallback.overlay.comparison;

    if (layout === "stats-dashboard") {
      const fbStats =
        fallback.overlay.statsCards ||
        synthesizeStatsDashboardFallback(headline, input.userPrompt).statsCards;
      statsCards = parseStatsCards(rawOverlay.statsCards, fbStats);
    } else if (layout === "custom-svg") {
      const cleanedSvg = sanitizeCustomSvgV3(
        typeof rawOverlay.customSvg === "string"
          ? rawOverlay.customSvg
          : undefined,
      );
      customSvg = cleanedSvg || buildFallbackCustomSvg(headline, input.userPrompt);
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
          title: "AI-Optimized Workflow",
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
      const slotCount = layout === "steps" ? 4 : 5;
      const fbStages =
        fallback.overlay.stages ||
        synthesizeDomainStagesForTopic(headline, layout, input.sectionSummary);
      stages = parseInfographicStages(rawOverlay.stages, fbStages, slotCount);
    }

    const slotCount =
      layout === "stats-dashboard"
        ? statsCards?.length || 4
        : layout === "custom-svg"
          ? 1
          : layout === "comparison"
            ? 6
            : stages?.length || 4;

    const visualSkeletonSummary =
      layout === "stats-dashboard"
        ? "2×2 Mixed Data-Visualization Intelligence Grid (Donut Ring, Dual Bars, Stacked Split, Delta Bars)"
        : layout === "custom-svg"
          ? "Bespoke 1200×675 Sanitized Vector Diagram Layer"
          : layout === "funnel"
            ? "5-Tier 3D Conical Funnel + Left Stage Badges & Right Strategy Callouts"
            : layout === "timeline"
              ? "5-Node Connected Roadmap + Milestone Cards"
              : layout === "comparison"
                ? "Dual-Column Side-by-Side Comparison Matrix"
                : "4-Stage Connected Process Architecture Grid";

    const messengerTrace: VisualMessengerProtocolTrace = {
      protocolVersion: "v3-universal-research-messenger",
      detectedArchetype: layout,
      slotCount,
      visualSkeletonSummary,
      textStrategistSource: llmOutput.source,
      filledSlotIds:
        layout === "stats-dashboard"
          ? (statsCards || []).map((c) => c.id)
          : layout === "custom-svg"
            ? ["custom-svg-layer"]
            : (stages || []).map((s) => s.slotId),
      webResearchGrounded: Boolean(researchBrief),
      researchSourceCount: researchSourceNames.length,
    };

    return {
      imagePrompt: guardedPrompt.slice(0, 1200),
      artDirectionSummary:
        typeof parsed.artDirectionSummary === "string" &&
        parsed.artDirectionSummary.trim()
          ? parsed.artDirectionSummary.trim().slice(0, 220)
          : `Universal Messenger V3 (${llmOutput.source}): ${visualSkeletonSummary}`,
      overlay: {
        layout,
        eyebrow:
          typeof rawOverlay.eyebrow === "string" && rawOverlay.eyebrow.trim()
            ? rawOverlay.eyebrow.trim().slice(0, 52)
            : fallback.overlay.eyebrow,
        headline,
        headlineAccent,
        subheading:
          typeof rawOverlay.subheading === "string" &&
          rawOverlay.subheading.trim()
            ? rawOverlay.subheading.trim().slice(0, 160)
            : fallback.overlay.subheading,
        points:
          layout === "stats-dashboard" && statsCards
            ? statsCards.map((c) => `${c.title}: ${c.heroMetric}`)
            : stages
              ? stages.map((s) => `${s.title}: ${s.detail}`)
              : fallback.overlay.points,
        stages,
        statsCards,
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
        theme: "dark",
      },
      directorSource: llmOutput.source,
    };
  } catch {
    return fallback;
  }
}
