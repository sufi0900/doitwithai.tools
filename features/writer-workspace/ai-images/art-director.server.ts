import {
  getCloudflareAiBinding,
  readCloudflareRuntimeEnv,
} from "./cloudflare-image.server";
import type {
  InfographicStageIconKey,
  VisualMessengerProtocolTrace,
  WriterAiComparisonColumn,
  WriterAiImageGenerateRequest,
  WriterAiImageOverlay,
  WriterAiInfographicStageSlot,
  WriterAiOverlayLayout,
} from "./types";

export interface ArtDirectionPlan {
  imagePrompt: string;
  artDirectionSummary: string;
  overlay: WriterAiImageOverlay;
  directorSource:
    | "gemini-free"
    | "cloudflare-llama-70b"
    | "deterministic-director";
}

const NO_TEXT_SUFFIX =
  "clean text-free atmospheric backdrop only, blank uncluttered negative space, absolutely no text, no letters, no words, no numbers, no percentages, no labels, no charts, no logos, no watermarks";

/**
 * Words that trick diffusion models (Leonardo Lucid Origin / FLUX.1 Schnell)
 * into either rendering literal household objects (e.g. a plastic kitchen funnel!)
 * or painting garbled pseudo-text inside the image pixels.
 */
const LITERAL_METAPHOR_AND_TEXT_TRIGGERS =
  /\b(funnels?|pyramids?|timelines?|roadmaps?|flywheels?|pipelines?|comparisons?|vs\.?|versus|infographics?|charts?|diagrams?|graphs?|tables?|posters?|flyers?|slides?|typography|texts?|headlines?|subtitles?|labels?|captions?|numbers?|percentages?|words?|letters?|bullet\s*points?|bullets?|ui\s*cards?|watermarks?|logos?)\b/gi;

const ACRONYMS = new Set([
  "AI",
  "SEO",
  "AEO",
  "GEO",
  "SERP",
  "TOFU",
  "MOFU",
  "BOFU",
  "API",
  "CMS",
  "SaaS",
  "B2B",
  "B2C",
  "CTR",
  "ROI",
  "KPI",
  "LLM",
  "NLP",
  "UI",
  "UX",
  "HTML",
  "JSON",
  "CWV",
]);

const STAGE_PALETTE: Array<{ hex: string; icon: InfographicStageIconKey }> = [
  { hex: "#F43F5E", icon: "search" },      // Stage 1: Coral Rose (Discovery / TOFU)
  { hex: "#F97316", icon: "file-text" },   // Stage 2: Warm Orange (Research & Outlining)
  { hex: "#EAB308", icon: "settings" },    // Stage 3: Amber Gold (Drafting & Optimization / MOFU)
  { hex: "#10B981", icon: "target" },      // Stage 4: Emerald Teal (Refining & Conversion / BOFU)
  { hex: "#38BDF8", icon: "trending-up" }, // Stage 5: Sky Cyan (Measure & Iterate)
];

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
 * Stage 1 of the Visual-Text Messenger Protocol:
 * Detects the exact Infographic Geometry Archetype (`funnel`, `timeline`, `comparison`, `steps`, or `split-left`)
 * from either the user's explicit picker selection or natural-language prompt.
 */
export function detectRequestedLayout(
  input: Pick<
    WriterAiImageGenerateRequest,
    "mode" | "requestedLayout" | "userPrompt" | "sectionHeading"
  >,
): WriterAiOverlayLayout {
  if (input.mode !== "hybrid-infographic") return "split-left";
  if (input.requestedLayout && input.requestedLayout !== "auto" && input.requestedLayout !== "mixed" && input.requestedLayout !== "statistical" && input.requestedLayout !== "flowchart") {
    return input.requestedLayout;
  }

  const combined = `${input.userPrompt || ""} ${input.sectionHeading || ""}`;
  if (
    /\b(funnels?|tofu|mofu|bofu|pyramids?|tiers?|conversion\s+stages?|filtering)\b/i.test(
      combined,
    )
  ) {
    return "funnel";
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
    /\b(steps?|workflow|process|framework|architecture|pillars?|cycle|flywheel|system|infographics?|breakdown)\b/i.test(
      combined,
    )
  ) {
    return "steps";
  }
  return "funnel";
}

/**
 * Extracts the clean core topic from any natural-language user prompt
 * (e.g. "a funnel infographic about content writing optimization" -> "Content Writing Optimization").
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
      headlineAccent: "OPTIMIZATION",
    };
  }

  const stripped = raw
    .replace(
      /^(?:please\s+)?(?:can\s+you\s+)?(?:create|generate|make|design|build|show|draw)?\s*(?:me\s+)?(?:a|an|the)?\s*(?:5-stage\s+|multi-stage\s+|step-by-step\s+|detailed\s+|modern\s+|high-quality\s+)?(?:funnel|timeline|roadmap|comparison|process|workflow|step|diagram|chart|visual|image|banner|graphic|infographic|poster|photo|picture|\s)+\s*(?:about|for|of|showing|on|explaining|covering|around)?\s*/i,
      "",
    )
    .replace(
      /\b(?:funnel|timeline|roadmap|infographic|diagram|chart)\b/gi,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();

  const coreTopic = toDisplayTitle(
    stripped.length >= 4 ? stripped : fallbackHeading,
  ).slice(0, 68);

  const isFunnel = /\b(funnel|tofu|mofu|bofu|pyramid)\b/i.test(raw);
  const isTimeline = /\b(timeline|roadmap|phases|milestone)\b/i.test(raw);

  if (isFunnel) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Funnel`,
      headlineAccent: "FUNNEL",
    };
  }
  if (isTimeline) {
    return {
      coreTopic,
      formattedHeadline: `${coreTopic} Roadmap`,
      headlineAccent: "ROADMAP",
    };
  }

  return {
    coreTopic,
    formattedHeadline: coreTopic,
    headlineAccent: "FRAMEWORK",
  };
}

/**
 * Translates abstract/metaphorical user prompts into concrete, physically real
 * photography or atmospheric dark-canvas instructions so Leonardo/FLUX never
 * draws a plastic kitchen funnel or random neon room wall.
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

  return `Editorial studio scene evoke ${stripped}, refined architectural glass and natural lighting, generous uncluttered dark negative space on the left 60%`;
}

function buildLayoutBackdropCue(
  mode: WriterAiImageGenerateRequest["mode"],
  layout: WriterAiOverlayLayout,
): string {
  if (mode === "editorial-photo") {
    return "authentic photojournalism aesthetic, natural daylight and warm practical studio lights, 35mm lens depth of field, zero artificial neon gradients";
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
  rawPrompt: string | undefined,
  fallbackHeading: string,
): { left: string; right: string } {
  const clean = (rawPrompt || "")
    .replace(/\b(comparisons?|infographics?|charts?|diagrams?|visuals?)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const betweenMatch = clean.match(
    /(?:about|between|comparing|compare|of|for)?\s*([^,;]+?)\s+(?:vs\.?|versus|and)\s+([^,;]+)/i,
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
 * Intelligent Domain-Aware Slot Synthesizer:
 * Synthesizes 5 specific, topic-accurate infographic stages for ANY user topic
 * when external LLM APIs are offline (e.g., local test runner), guaranteeing zero
 * truncated strings ("Writing O") and zero generic placeholder boilerplate.
 */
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

  if (isContentOrSeo) {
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
      : [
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
 * Deterministic Art Director & Slot Filler (used when offline or as structural baseline).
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
      protocolVersion: "v2-slot-messenger",
      detectedArchetype: "comparison",
      slotCount: 6,
      visualSkeletonSummary: `2-Column Comparison Matrix Skeleton (${left} vs. ${right})`,
      textStrategistSource: "domain-semantic-synthesizer",
      filledSlotIds: [
        "left-1",
        "left-2",
        "left-3",
        "right-1",
        "right-2",
        "right-3",
      ],
    };

    return {
      imagePrompt,
      artDirectionSummary: `Messenger Protocol V2: Dual-zone comparison skeleton (${left} vs. ${right}) + structured comparison slots.`,
      overlay: {
        layout: "comparison",
        eyebrow: "SIDE-BY-SIDE ARCHITECTURE COMPARISON",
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
    protocolVersion: "v2-slot-messenger",
    detectedArchetype: layout,
    slotCount,
    visualSkeletonSummary:
      layout === "funnel"
        ? "5-Tier Conical Funnel Skeleton with Left Stage Badges & Right Tactical Callout Slots"
        : layout === "timeline"
          ? "5-Node Connected Roadmap Skeleton with Milestone Badges & Callout Cards"
          : "4-Stage Connected Process Grid Skeleton",
    textStrategistSource: "domain-semantic-synthesizer",
    filledSlotIds: activeStages.map((s) => s.slotId),
  };

  const overlay: WriterAiImageOverlay = {
    layout,
    eyebrow:
      input.mode === "hybrid-infographic"
        ? layout === "funnel"
          ? "5-STAGE OPTIMIZATION FUNNEL"
          : layout === "timeline"
            ? "STRATEGIC EXECUTION ROADMAP"
            : "STEP-BY-STEP ARCHITECTURE"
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
    artDirectionSummary: `Messenger Protocol V2: Directed ${input.mode} (${layout}) visual skeleton with ${activeStages.length} structured domain slots.`,
    overlay,
    directorSource: "deterministic-director",
  };
}

function parseJsonPayload(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() || trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("Art director response missing JSON object.");
  }
  return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
}

function parseComparisonColumn(
  rawCol: unknown,
  fallbackCol: WriterAiComparisonColumn,
): WriterAiComparisonColumn {
  if (!rawCol || typeof rawCol !== "object") return fallbackCol;
  const obj = rawCol as Record<string, unknown>;
  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim().slice(0, 48)
      : fallbackCol.title;
  const badge =
    typeof obj.badge === "string" && obj.badge.trim()
      ? obj.badge.trim().slice(0, 24)
      : fallbackCol.badge;
  const points = Array.isArray(obj.points)
    ? obj.points
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 88))
        .slice(0, 3)
    : [];
  return {
    title,
    badge,
    points: points.length >= 2 ? points : fallbackCol.points,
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
        ? obj.detail.trim().slice(0, 115)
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

/**
 * Queries Gemini Flash (trying configured model + gemini-2.5-flash + gemini-2.0-flash)
 * OR falls back to native Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`)
 * so the Visual-Text Messenger Protocol ALWAYS has a real reasoning LLM filling the slots!
 */
async function callMessengerReasoningLlm(
  systemPrompt: string,
  userPrompt: string,
): Promise<{
  rawJsonText: string;
  source: "gemini-free" | "cloudflare-llama-70b";
} | null> {
  const apiKey = readCloudflareRuntimeEnv([
    "STUDIO_GEMINI_API_KEY",
    "GEMINI_API_KEY",
    "AUTONOMOUS_AUTOMATION_GEMINI_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
  ]);

  if (apiKey) {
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
        ].filter(Boolean),
      ),
    );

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
          signal: AbortSignal.timeout(10_000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.3,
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
            return { rawJsonText: text.trim(), source: "gemini-free" };
          }
        }
      } catch {
        // Continue to next candidate model
      }
    }
  }

  // Fallback 2: Native Cloudflare Workers AI 70B LLM Binding (env.AI) — $0 & zero API key required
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
          max_tokens: 900,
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
      // Fall back cleanly to domain semantic synthesizer
    }
  }

  return null;
}

/**
 * Step 1 & 2 of the Universal Visual-Text Messenger Protocol V2:
 * 1. Visual Architect prepares the geometric diagram skeleton (`funnel` | `timeline` | `comparison` | `steps`)
 *    with empty slot contracts (`slot-1`..`slot-5`) and a text-free visual canvas prompt.
 * 2. Messenger dispatches the topic + empty slot manifest to Gemini (or Workers AI Llama-3.3-70B),
 *    which researches the topic and fills every stage title, tag, and tactical callout box.
 */
export async function directWriterVisualPrompt(
  input: WriterAiImageGenerateRequest,
): Promise<ArtDirectionPlan> {
  const fallback = buildDeterministicArtDirection(input);
  const detectedLayout = fallback.overlay.layout || "funnel";
  const targetSlotCount = detectedLayout === "steps" ? 4 : 5;

  const systemPrompt = [
    "You are the Strategic Content & Visual Co-Pilot inside a Two-Model Infographic Messenger Protocol.",
    "HOW OUR PROTOCOL WORKS:",
    "- Model A (Visual Canvas & Vector Diagram Engine) draws the high-precision visual backdrop and geometric infographic skeleton with EMPTY placeholder text boxes:",
    "  * `funnel`: A 5-tier 3D glowing conical funnel in the center, with 5 left-side stage title badges + icons (`slot-1` to `slot-5`) and 5 right-side tactical execution callout boxes connected by leader lines.",
    "  * `timeline`: A 5-node connected roadmap track with milestone badges and callout boxes.",
    "  * `comparison`: A 2-column side-by-side comparison matrix (`left` vs `right`, 3 points each).",
    "  * `steps`: A 4-card connected 2x2 architecture process grid (`slot-1` to `slot-4`).",
    "- Model B (YOU — Gemini Topic Researcher & Slot Strategist) must research the user's topic, think through the domain strategy, and fill every empty slot with crisp, authoritative, zero-fluff copy.",
    "",
    "Return ONLY valid JSON matching this exact contract:",
    '{"imagePrompt":string,"artDirectionSummary":string,"overlay":{"layout":"funnel"|"timeline"|"comparison"|"steps"|"split-left","eyebrow":string,"headline":string,"headlineAccent":string,"subheading":string,"stages":[{"title":string,"tag":string,"detail":string}],"comparison":{"left":{"title":string,"badge":string,"points":string[]},"right":{"title":string,"badge":string,"points":string[]}}|null,"altText":string,"theme":"dark"}}',
    "",
    "CRITICAL RULES:",
    "1. NEVER echo raw user prompt grammar like 'a Funnel Infographic About...' as the headline. Turn it into an authoritative uppercase/title-case headline (e.g. 'CONTENT WRITING OPTIMIZATION FUNNEL' with `headlineAccent`: 'OPTIMIZATION FUNNEL').",
    "2. For `funnel` or `timeline`, populate `overlay.stages` with EXACTLY 5 researched, domain-specific stages in logical order (e.g. for a Content Writing Optimization Funnel: 1. Discovery & Awareness (TOFU), 2. Research & Outlining, 3. Drafting & SEO Optimization (MOFU), 4. Refining & Conversion (BOFU), 5. Measure & Iterate (Reinvest)). Each stage `title` must be 2-4 words (max 38 chars), `tag` 1 word (e.g. 'TOFU', 'MOFU', 'BOFU'), and `detail` 3 concrete comma-separated tactics (max 105 chars).",
    "3. For `steps`, populate `overlay.stages` with EXACTLY 4 stages.",
    "4. For `comparison`, populate `overlay.comparison.left` and `overlay.comparison.right` with 3 concrete, domain-accurate comparison points each.",
    "5. For `imagePrompt`: If Visual Mode is `editorial-photo` (Realistic AI Photo), write a natural-language photorealistic cinematography prompt (concrete real-world human/workspace subject, 35mm f/1.8 lens, natural lighting, authentic textures — NEVER draw a literal plastic kitchen funnel or random neon gradients!). If Visual Mode is `hybrid-infographic`, describe a deep obsidian-navy atmospheric studio backdrop with zero text, zero letters, and zero objects blocking the diagram.",
  ].join("\n");

  const userMessage = [
    `Article Title: ${input.articleTitle}`,
    input.sectionHeading ? `Section Heading: ${input.sectionHeading}` : "",
    input.sectionSummary
      ? `Section Context: ${input.sectionSummary.slice(0, 600)}`
      : "",
    `Visual Mode: ${input.mode}`,
    `Visual Skeleton Archetype Prepared by Model A: ${detectedLayout} (${targetSlotCount} empty slots ready to fill)`,
    input.userPrompt
      ? `User Prompt / Topic (HIGHEST PRIORITY — research this topic and fill all ${targetSlotCount} slots for it): ${input.userPrompt}`
      : "",
    "Respond with strictly valid JSON.",
  ]
    .filter(Boolean)
    .join("\n");

  const llmOutput = await callMessengerReasoningLlm(systemPrompt, userMessage);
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
    const layout: WriterAiOverlayLayout =
      input.mode !== "hybrid-infographic"
        ? "split-left"
        : input.requestedLayout && input.requestedLayout !== "auto" && input.requestedLayout !== "mixed" && input.requestedLayout !== "statistical" && input.requestedLayout !== "flowchart"
          ? input.requestedLayout
          : rawLayout === "funnel" ||
              rawLayout === "timeline" ||
              rawLayout === "comparison" ||
              rawLayout === "steps" ||
              rawLayout === "split-left"
            ? rawLayout
            : detectedLayout;

    const slotCount = layout === "steps" ? 4 : 5;
    const fallbackStages =
      fallback.overlay.stages ||
      synthesizeDomainStagesForTopic(
        fallback.overlay.headline,
        layout,
        input.sectionSummary,
      );

    const stages = parseInfographicStages(
      rawOverlay.stages,
      fallbackStages,
      slotCount,
    );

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

    let comparison = fallback.overlay.comparison;
    if (
      layout === "comparison" &&
      rawOverlay.comparison &&
      typeof rawOverlay.comparison === "object"
    ) {
      const cmp = rawOverlay.comparison as Record<string, unknown>;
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
      comparison = {
        left: parseComparisonColumn(cmp.left, fb.left),
        right: parseComparisonColumn(cmp.right, fb.right),
      };
    }

    const headline =
      typeof rawOverlay.headline === "string" &&
      rawOverlay.headline.trim().length >= 4
        ? rawOverlay.headline.trim().slice(0, 74)
        : fallback.overlay.headline;

    const headlineAccent =
      typeof rawOverlay.headlineAccent === "string" &&
      rawOverlay.headlineAccent.trim()
        ? rawOverlay.headlineAccent.trim().slice(0, 36)
        : fallback.overlay.headlineAccent;

    const messengerTrace: VisualMessengerProtocolTrace = {
      protocolVersion: "v2-slot-messenger",
      detectedArchetype: layout,
      slotCount: layout === "comparison" ? 6 : stages.length,
      visualSkeletonSummary:
        layout === "funnel"
          ? "5-Tier 3D Conical Funnel Skeleton + Left Stage Icons & Right Strategy Callouts"
          : layout === "timeline"
            ? "5-Node Connected Roadmap Skeleton + Milestone Cards"
            : layout === "comparison"
              ? "Dual-Column Side-by-Side Comparison Matrix"
              : "4-Stage Connected Process Architecture Grid",
      textStrategistSource: llmOutput.source,
      filledSlotIds: stages.map((s) => s.slotId),
    };

    return {
      imagePrompt: guardedPrompt.slice(0, 1200),
      artDirectionSummary:
        typeof parsed.artDirectionSummary === "string" &&
        parsed.artDirectionSummary.trim()
          ? parsed.artDirectionSummary.trim().slice(0, 220)
          : `Messenger Protocol V2 (${llmOutput.source}): ${messengerTrace.visualSkeletonSummary}`,
      overlay: {
        layout,
        eyebrow:
          typeof rawOverlay.eyebrow === "string" && rawOverlay.eyebrow.trim()
            ? rawOverlay.eyebrow.trim().slice(0, 44)
            : fallback.overlay.eyebrow,
        headline,
        headlineAccent,
        subheading:
          typeof rawOverlay.subheading === "string" &&
          rawOverlay.subheading.trim()
            ? rawOverlay.subheading.trim().slice(0, 150)
            : fallback.overlay.subheading,
        points:
          input.mode === "hybrid-infographic"
            ? stages.map((s) => `${s.title}: ${s.detail}`)
            : [],
        stages: input.mode === "hybrid-infographic" ? stages : undefined,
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
