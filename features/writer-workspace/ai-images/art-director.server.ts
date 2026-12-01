import { readCloudflareRuntimeEnv } from "./cloudflare-image.server";
import type {
  WriterAiComparisonColumn,
  WriterAiImageGenerateRequest,
  WriterAiImageOverlay,
  WriterAiOverlayLayout,
} from "./types";

export interface ArtDirectionPlan {
  imagePrompt: string;
  artDirectionSummary: string;
  overlay: WriterAiImageOverlay;
  directorSource: "gemini-free" | "deterministic-director";
}

const NO_TEXT_SUFFIX =
  "clean text-free atmospheric backdrop only, blank uncluttered surfaces, absolutely no text, no letters, no words, no numbers, no percentages, no labels, no charts, no logos, no watermarks";

const TEXT_TRIGGER_TERMS =
  /\b(comparisons?|vs\.?|versus|infographics?|charts?|diagrams?|graphs?|tables?|posters?|flyers?|slides?|typography|texts?|headlines?|subtitles?|labels?|captions?|numbers?|percentages?|words?|letters?|bullet\s*points?|bullets?|ui\s*cards?|watermarks?|logos?)\b/gi;

const ACRONYMS = new Set([
  "AI",
  "SEO",
  "AEO",
  "GEO",
  "SERP",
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
]);

function toDisplayTitle(raw: string): string {
  const words = raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean);
  return words
    .map((word) => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      if (word.length <= 2 && /^[a-z]+$/.test(word)) return word.toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function detectRequestedLayout(
  input: Pick<WriterAiImageGenerateRequest, "mode" | "userPrompt" | "sectionHeading">,
): WriterAiOverlayLayout {
  if (input.mode !== "hybrid-infographic") return "split-left";
  const combined = `${input.userPrompt || ""} ${input.sectionHeading || ""}`;
  if (
    /\b(vs\.?|versus|compar(?:e|es|ed|ing|ison|isons)|difference(?:s)?|before\s+and\s+after|pros\s+and\s+cons)\b/i.test(
      combined,
    )
  ) {
    return "comparison";
  }
  if (
    /\b(steps?|workflow|process|timeline|roadmap|stages?|phases?)\b/i.test(
      combined,
    )
  ) {
    return "steps";
  }
  return "split-left";
}

export function sanitizeVisualSubjectForNoText(
  raw: string,
  layout: WriterAiOverlayLayout = "split-left",
): string {
  const stripped = raw
    .replace(TEXT_TRIGGER_TERMS, " ")
    .replace(/\b(create|generate|make|build|design|show|draw)\b/gi, " ")
    .replace(/\b(with|that|shows?|showing|has|have)\s*$/i, " ")
    .replace(/[,;:|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (stripped.length < 14) {
    if (layout === "comparison") {
      return "Minimalist dual-tone architectural studio atmosphere divided by subtle ambient light";
    }
    if (layout === "steps") {
      return "Minimalist modern architectural desk composition with warm directional lighting";
    }
    return "Editorial minimalist modern workspace atmosphere with soft studio lighting";
  }

  return stripped;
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
      betweenMatch[1].replace(/^(create|make|generate|a|an|the)\s+/i, "").slice(0, 38),
    );
    const right = toDisplayTitle(betweenMatch[2].slice(0, 38));
    if (left.length >= 2 && right.length >= 2) {
      return { left, right };
    }
  }

  return {
    left: "Traditional Approach",
    right: toDisplayTitle(fallbackHeading.slice(0, 34)) || "Modern AI Workflow",
  };
}

function deriveHeadlineFromPrompt(
  userPrompt: string | undefined,
  fallbackHeading: string,
): string {
  if (!userPrompt?.trim()) return fallbackHeading.slice(0, 96);
  const cleaned = userPrompt
    .trim()
    .replace(
      /^(?:please\s+)?(?:create|generate|make|design|build|show)\s+(?:a|an|the)?\s*(?:visual|image|banner|graphic|infographic|comparison|diagram)?\s*(?:about|for|of|showing|on)?\s*/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length < 4) return fallbackHeading.slice(0, 96);
  return toDisplayTitle(cleaned).slice(0, 96);
}

function buildLayoutBackdropCue(
  mode: WriterAiImageGenerateRequest["mode"],
  layout: WriterAiOverlayLayout,
): string {
  if (mode === "editorial-photo") {
    return "balanced editorial framing, natural warm studio lighting, 50mm lens shallow depth of field, ultra-clean modern aesthetic";
  }
  if (layout === "comparison") {
    return "symmetrical split-screen dark matte studio backdrop with cool slate-blue glow on the left half and subtle warm amber glow on the right half, soft vertical ambient light seam in the center, completely blank uncluttered empty halves for side-by-side HTML typography overlay";
  }
  if (layout === "steps") {
    return "wide clean dark matte architectural backdrop with subtle ambient depth lighting and wide empty uncluttered lower canvas for 3 horizontal HTML step cards";
  }
  if (mode === "hybrid-infographic") {
    return "minimal dark matte architectural backdrop with soft ambient lighting, generous uncluttered negative space on the left 60% for crisp UI typography overlay, subtle tactile visual subject on the right 40%";
  }
  return "editorial magazine hero photography, rich moody lighting, generous uncluttered negative space on the left half for crisp headline overlay, refined SaaS brand aesthetic";
}

function extractFallbackPoints(
  summary: string | undefined,
  heading: string,
): string[] {
  if (summary && summary.trim().length > 20) {
    const sentences = summary
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim().replace(/\s+/g, " "))
      .filter((s) => s.length >= 12)
      .slice(0, 3)
      .map((s) => (s.length > 84 ? `${s.slice(0, 81).trim()}...` : s));
    if (sentences.length >= 2) return sentences;
  }

  return [
    `Focused workflow built around ${heading.slice(0, 44)}`,
    "Structured key takeaways with clear visual hierarchy",
    "Verified practical execution steps ready to publish",
  ];
}

/**
 * Deterministic fallback Art Director so prompts stay magazine-grade
 * even if GEMINI_API_KEY is absent or rate-limited.
 */
export function buildDeterministicArtDirection(
  input: WriterAiImageGenerateRequest,
): ArtDirectionPlan {
  const focusHeading = (input.sectionHeading?.trim() || input.articleTitle).trim();
  const userIdea = input.userPrompt?.trim();
  const layout = detectRequestedLayout(input);
  const accentCue = input.brandAccent?.trim()
    ? `subtle ${input.brandAccent.trim()} accent lighting`
    : "subtle cobalt blue and warm amber accent lighting";

  const visualSubject = userIdea
    ? sanitizeVisualSubjectForNoText(userIdea, layout)
    : `Editorial conceptual workspace scene representing ${focusHeading.slice(0, 80)} with sleek studio objects and soft architectural depth`;

  const imagePrompt = [
    visualSubject,
    accentCue,
    buildLayoutBackdropCue(input.mode, layout),
    NO_TEXT_SUFFIX,
  ].join(", ");

  if (layout === "comparison") {
    const { left, right } = parseComparisonSubjects(userIdea, focusHeading);
    const leftCol: WriterAiComparisonColumn = {
      title: left,
      badge: "Baseline",
      points: [
        `Manual ${left} setup and static keyword checks`,
        "Slower iteration across research, outline, and drafts",
        "Relies heavily on periodic manual audits",
      ],
    };
    const rightCol: WriterAiComparisonColumn = {
      title: right,
      badge: "Next-Gen",
      points: [
        `${right} research with entity and intent mapping`,
        "Faster structured brief, live scoring, and visual output",
        "Designed for both search rankings and AI citations",
      ],
    };

    return {
      imagePrompt,
      artDirectionSummary: `Directed text-free split comparison backdrop (${left} vs. ${right}).`,
      overlay: {
        layout: "comparison",
        eyebrow: "SIDE-BY-SIDE COMPARISON",
        headline: `${left} vs. ${right}`,
        subheading: `Key structural differences between ${left} and ${right}.`,
        points: [
          `${left}: static manual workflow`,
          `${right}: structured AI-assisted execution`,
        ],
        comparison: { left: leftCol, right: rightCol },
        altText: `Comparison graphic: ${left} versus ${right}`.slice(0, 140),
        theme: "dark",
      },
      directorSource: "deterministic-director",
    };
  }

  const resolvedHeadline = deriveHeadlineFromPrompt(userIdea, focusHeading);

  const overlay: WriterAiImageOverlay = {
    layout,
    eyebrow:
      input.mode === "hybrid-infographic"
        ? layout === "steps"
          ? "STEP-BY-STEP WORKFLOW"
          : "VISUAL BREAKDOWN"
        : input.target === "featured"
          ? "FEATURED EDITORIAL"
          : "KEY INSIGHT",
    headline: resolvedHeadline,
    subheading: input.sectionSummary
      ? input.sectionSummary.trim().slice(0, 140)
      : `Practical breakdown of ${resolvedHeadline.slice(0, 72)}.`,
    points:
      input.mode === "hybrid-infographic"
        ? extractFallbackPoints(
            input.sectionSummary,
            userIdea ? resolvedHeadline : focusHeading,
          )
        : [],
    altText: `Editorial visual illustrating ${resolvedHeadline}`.slice(0, 140),
    theme: "dark",
  };

  return {
    imagePrompt,
    artDirectionSummary: `Directed text-free ${input.mode} (${layout}) backdrop with strict zero-text guardrails.`,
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
        .map((p) => p.trim().slice(0, 78))
        .slice(0, 3)
    : [];
  return {
    title,
    badge,
    points: points.length >= 2 ? points : fallbackCol.points,
  };
}

/**
 * Step 1 of the $0-Extra Hybrid Pipeline:
 * Uses Free Gemini Flash Text API to craft an empty, text-free backdrop prompt
 * AND crisp, user-directed structured overlay copy placed cleanly in HTML/CSS.
 */
export async function directWriterVisualPrompt(
  input: WriterAiImageGenerateRequest,
): Promise<ArtDirectionPlan> {
  const fallback = buildDeterministicArtDirection(input);
  const apiKey = readCloudflareRuntimeEnv([
    "STUDIO_GEMINI_API_KEY",
    "AUTONOMOUS_AUTOMATION_GEMINI_KEY",
    "GEMINI_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
  ]);

  if (!apiKey) {
    return fallback;
  }

  const model =
    readCloudflareRuntimeEnv(["WRITER_ART_DIRECTOR_MODEL"]) ||
    "gemini-2.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemPrompt = [
    "You are an Editorial Art Director for a high-craft SaaS & technology publication.",
    "Our architecture splits visual generation cleanly into two layers:",
    "Layer 1 (`imagePrompt` -> Image Diffusion Model): Generates ONLY an EMPTY, BLANK, TEXT-FREE background visual / placeholder mood composition.",
    "Layer 2 (`overlay` -> HTML/CSS UI Renderer): Places crisp, responsive typography, comparison cards, or step cards cleanly on top.",
    "",
    "Return ONLY valid JSON with this exact shape:",
    '{"imagePrompt":string,"artDirectionSummary":string,"overlay":{"layout":"split-left"|"comparison"|"steps","eyebrow":string,"headline":string,"subheading":string,"points":string[],"comparison":{"left":{"title":string,"badge":string,"points":string[]},"right":{"title":string,"badge":string,"points":string[]}} | null,"altText":string,"theme":"dark"}}',
    "",
    "STRICT RULES:",
    "1. If User Direction is provided, `overlay` MUST directly fulfill User Direction (e.g. if user asks for a comparison between X and Y, set `overlay.layout` to \"comparison\", set `headline` to \"X vs. Y\", and fill `overlay.comparison.left` and `overlay.comparison.right` with 3 concise, accurate bullet points max 75 chars each — NEVER ignore User Direction or substitute the generic article title).",
    "2. `imagePrompt` MUST NEVER contain words like infographic, chart, diagram, graph, text, letters, numbers, percentages, labels, comparison boxes, UI, words, or logos (those cause the pixel generator to paint garbled text inside the image!).",
    "3. For `layout: \"comparison\"`, `imagePrompt` MUST describe an EMPTY symmetrical left/right dual-zone studio backdrop (cool ambient tone on left half, warm ambient tone on right half, clean uncluttered blank matte regions on both sides where HTML cards will sit).",
    "4. For `layout: \"steps\"`, `imagePrompt` MUST describe a wide dark matte architectural backdrop with open blank lower canvas for 3 step cards, and `overlay.points` should contain 3 crisp steps.",
    "5. For `featured-banner` or `split-left`, instruct generous blank dark negative space on the left 60% and populate `overlay.points` ([] for editorial-photo/featured-banner, 3 concise items for hybrid-infographic).",
    "6. Keep `overlay.headline` under 72 chars and concise so it never overflows. Keep `overlay.altText` WCAG-compliant under 135 chars.",
  ].join("\n");

  const userPrompt = [
    `Article Title: ${input.articleTitle}`,
    input.sectionHeading ? `Section Heading: ${input.sectionHeading}` : "",
    input.sectionSummary ? `Section Context: ${input.sectionSummary.slice(0, 600)}` : "",
    `Target Slot: ${input.target}`,
    `Visual Mode: ${input.mode}`,
    `Detected Intent Layout: ${fallback.overlay.layout || "split-left"}`,
    input.brandAccent ? `Brand Accent: ${input.brandAccent}` : "",
    input.userPrompt ? `User Direction (HIGHEST PRIORITY FOR OVERLAY & BACKDROP): ${input.userPrompt}` : "",
    "Output strictly valid JSON.",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      return fallback;
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!rawText.trim()) return fallback;

    const parsed = parseJsonPayload(rawText);
    const rawOverlay =
      parsed.overlay && typeof parsed.overlay === "object"
        ? (parsed.overlay as Record<string, unknown>)
        : {};

    const rawLayout = rawOverlay.layout;
    const layout: WriterAiOverlayLayout =
      input.mode !== "hybrid-infographic"
        ? "split-left"
        : rawLayout === "comparison" || rawLayout === "steps" || rawLayout === "split-left"
          ? rawLayout
          : fallback.overlay.layout || "split-left";

    const rawPrompt =
      typeof parsed.imagePrompt === "string" && parsed.imagePrompt.trim().length >= 16
        ? parsed.imagePrompt.trim()
        : fallback.imagePrompt;

    const sanitizedSubject = sanitizeVisualSubjectForNoText(rawPrompt, layout);
    const guardedPrompt = `${sanitizedSubject}, ${buildLayoutBackdropCue(input.mode, layout)}, ${NO_TEXT_SUFFIX}`;

    const points = Array.isArray(rawOverlay.points)
      ? rawOverlay.points
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .map((p) => p.trim().slice(0, 86))
          .slice(0, 3)
      : fallback.overlay.points;

    let comparison = fallback.overlay.comparison;
    if (
      layout === "comparison" &&
      rawOverlay.comparison &&
      typeof rawOverlay.comparison === "object"
    ) {
      const cmp = rawOverlay.comparison as Record<string, unknown>;
      const fb = fallback.overlay.comparison ?? {
        left: { title: "Option A", badge: "Baseline", points: ["Core approach"] },
        right: { title: "Option B", badge: "Next-Gen", points: ["Modern approach"] },
      };
      comparison = {
        left: parseComparisonColumn(cmp.left, fb.left),
        right: parseComparisonColumn(cmp.right, fb.right),
      };
    }

    return {
      imagePrompt: guardedPrompt.slice(0, 1200),
      artDirectionSummary:
        typeof parsed.artDirectionSummary === "string" && parsed.artDirectionSummary.trim()
          ? parsed.artDirectionSummary.trim().slice(0, 220)
          : fallback.artDirectionSummary,
      overlay: {
        layout,
        eyebrow:
          typeof rawOverlay.eyebrow === "string" && rawOverlay.eyebrow.trim()
            ? rawOverlay.eyebrow.trim().slice(0, 40)
            : fallback.overlay.eyebrow,
        headline:
          typeof rawOverlay.headline === "string" && rawOverlay.headline.trim()
            ? rawOverlay.headline.trim().slice(0, 84)
            : fallback.overlay.headline,
        subheading:
          typeof rawOverlay.subheading === "string" && rawOverlay.subheading.trim()
            ? rawOverlay.subheading.trim().slice(0, 150)
            : fallback.overlay.subheading,
        points:
          input.mode === "hybrid-infographic"
            ? points.length > 0
              ? points
              : fallback.overlay.points
            : [],
        comparison: layout === "comparison" ? comparison : undefined,
        altText:
          typeof rawOverlay.altText === "string" && rawOverlay.altText.trim()
            ? rawOverlay.altText.trim().slice(0, 140)
            : fallback.overlay.altText,
        theme: rawOverlay.theme === "light" ? "light" : "dark",
      },
      directorSource: "gemini-free",
    };
  } catch {
    return fallback;
  }
}
