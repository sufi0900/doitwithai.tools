import { readCloudflareRuntimeEnv } from "./cloudflare-image.server";
import type {
  WriterAiImageGenerateRequest,
  WriterAiImageOverlay,
} from "./types";

export interface ArtDirectionPlan {
  imagePrompt: string;
  artDirectionSummary: string;
  overlay: WriterAiImageOverlay;
  directorSource: "gemini-free" | "deterministic-director";
}

const NO_TEXT_SUFFIX =
  "absolutely no text, no letters, no words, no numbers, no logos, no watermarks, clean editorial composition";

function buildNegativeSpaceCue(mode: WriterAiImageGenerateRequest["mode"]): string {
  if (mode === "editorial-photo") {
    return "balanced editorial framing, natural warm studio lighting, 50mm lens shallow depth of field, ultra-clean modern aesthetic";
  }
  if (mode === "hybrid-infographic") {
    return "minimal dark matte architectural backdrop with soft ambient lighting, generous uncluttered negative space on the left 60% for crisp UI typography overlay, subtle visual subject on the right 40%";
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
      .slice(0, 4)
      .map((s) => (s.length > 92 ? `${s.slice(0, 89).trim()}...` : s));
    if (sentences.length >= 2) return sentences;
  }

  return [
    `Core strategy aligned with ${heading.slice(0, 48)}`,
    "Structured workflow built for clarity and fast execution",
    "Actionable takeaways ready for immediate publishing",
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
  const accentCue = input.brandAccent?.trim()
    ? `subtle ${input.brandAccent.trim()} accent lighting`
    : "subtle cobalt blue and warm amber accent lighting";

  const subject = userIdea
    ? userIdea
    : `Editorial conceptual workspace scene representing "${focusHeading}" with a modern desk, sleek hardware, architectural glass, and tactile studio objects`;

  const imagePrompt = [
    subject,
    accentCue,
    buildNegativeSpaceCue(input.mode),
    NO_TEXT_SUFFIX,
  ].join(", ");

  const overlay: WriterAiImageOverlay = {
    eyebrow:
      input.mode === "hybrid-infographic"
        ? "VISUAL BREAKDOWN"
        : input.target === "featured"
          ? "FEATURED EDITORIAL"
          : "KEY INSIGHT",
    headline: focusHeading.slice(0, 96),
    subheading: input.sectionSummary
      ? input.sectionSummary.trim().slice(0, 140)
      : `Practical guide to ${focusHeading.slice(0, 72)}.`,
    points:
      input.mode === "hybrid-infographic"
        ? extractFallbackPoints(input.sectionSummary, focusHeading)
        : [],
    altText: `Editorial visual illustrating ${focusHeading}`.slice(0, 140),
    theme: "dark",
  };

  return {
    imagePrompt,
    artDirectionSummary: `Directed ${input.mode} backdrop with negative-space framing and strict zero-text guardrails.`,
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

/**
 * Step 1 of the $0-Extra Hybrid Pipeline:
 * Uses Free Gemini Flash Text API to craft an editorial image prompt (strictly no text inside pixels)
 * plus crisp, typo-free structured overlay copy for Featured Banners & Hybrid Infographics.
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
    "Return ONLY valid JSON with this exact shape:",
    '{"imagePrompt":string,"artDirectionSummary":string,"overlay":{"eyebrow":string,"headline":string,"subheading":string,"points":string[],"altText":string,"theme":"dark"|"light"}}',
    "",
    "RULES:",
    "1. `imagePrompt` must describe a concrete, photorealistic editorial scene or refined architectural illustration (camera lens, lighting, materials, composition). NEVER produce generic glowing brains, neon hexagons, or cliché sci-fi stock.",
    "2. `imagePrompt` MUST explicitly forbid text, letters, words, logos, and watermarks inside the generated image pixels.",
    "3. For `featured-banner` and `hybrid-infographic`, instruct clean uncluttered negative space on the left 55% so crisp HTML/SVG typography sits cleanly on top.",
    "4. For `hybrid-infographic`, populate `overlay.points` with 3-4 concise, high-signal takeaway bullets (max 85 chars each). For `editorial-photo` and `featured-banner`, keep `overlay.points` as [].",
    "5. `overlay.altText` must be WCAG-compliant and descriptive (under 135 chars).",
  ].join("\n");

  const userPrompt = [
    `Article Title: ${input.articleTitle}`,
    input.sectionHeading ? `Section Heading: ${input.sectionHeading}` : "",
    input.sectionSummary ? `Section Context: ${input.sectionSummary.slice(0, 600)}` : "",
    `Target Slot: ${input.target}`,
    `Visual Mode: ${input.mode}`,
    input.brandAccent ? `Brand Accent: ${input.brandAccent}` : "",
    input.userPrompt ? `User Direction: ${input.userPrompt}` : "",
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
          temperature: 0.45,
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
    const rawPrompt =
      typeof parsed.imagePrompt === "string" && parsed.imagePrompt.trim().length >= 16
        ? parsed.imagePrompt.trim()
        : fallback.imagePrompt;

    const guardedPrompt = /no text/i.test(rawPrompt)
      ? rawPrompt
      : `${rawPrompt}, ${NO_TEXT_SUFFIX}`;

    const rawOverlay =
      parsed.overlay && typeof parsed.overlay === "object"
        ? (parsed.overlay as Record<string, unknown>)
        : {};

    const points = Array.isArray(rawOverlay.points)
      ? rawOverlay.points
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .map((p) => p.trim().slice(0, 96))
          .slice(0, 4)
      : fallback.overlay.points;

    return {
      imagePrompt: guardedPrompt.slice(0, 1200),
      artDirectionSummary:
        typeof parsed.artDirectionSummary === "string" && parsed.artDirectionSummary.trim()
          ? parsed.artDirectionSummary.trim().slice(0, 220)
          : fallback.artDirectionSummary,
      overlay: {
        eyebrow:
          typeof rawOverlay.eyebrow === "string" && rawOverlay.eyebrow.trim()
            ? rawOverlay.eyebrow.trim().slice(0, 40)
            : fallback.overlay.eyebrow,
        headline:
          typeof rawOverlay.headline === "string" && rawOverlay.headline.trim()
            ? rawOverlay.headline.trim().slice(0, 110)
            : fallback.overlay.headline,
        subheading:
          typeof rawOverlay.subheading === "string" && rawOverlay.subheading.trim()
            ? rawOverlay.subheading.trim().slice(0, 160)
            : fallback.overlay.subheading,
        points:
          input.mode === "hybrid-infographic"
            ? points.length > 0
              ? points
              : fallback.overlay.points
            : [],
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
