/**
 * Pure, unit-testable Social Blueprint Normalizers & Vague-Title Context Guards
 * File: lib/studio/social-agents/blueprint-normalizer.ts
 *
 * IMPORTANT (Zod v4 + Gemini/Bedrock JSON Schema contract):
 * All `*LlmSchema` definitions exported here MUST stay pure JSON-Schema-safe Zod
 * (no `.transform()`, `.preprocess()`, or `.catch()`) so `z.toJSONSchema(schema, { target: "draft-07" })`
 * never throws. All coercion, length clamping, enum aliasing, and default-filling happen
 * strictly inside `normalizeVideoDraftOutput()` and `normalizeVisualDraftOutput()`.
 */

import { z } from "zod";
import type {
  VectorCarouselSlideSpec,
  VideoStoryboardScene,
} from "@/lib/studio/media-providers/types";

// ────────────────────────────────────────────────────────────────────────────
// 1. VAGUE / CONTEXTLESS POST IDEA TITLE GUARD
// ────────────────────────────────────────────────────────────────────────────

const VAGUE_PLACEHOLDER_PATTERNS: RegExp[] = [
  /\bthis step\b/i,
  /\bthis topic\b/i,
  /\bthis process\b/i,
  /\bthis method\b/i,
  /\bthis checklist\b/i,
  /\bthis workflow\b/i,
  /\bthe old shortcut\b/i,
  /\bstuck at step\s+\d+\b/i,
  /\bmake this mistake\b/i,
  /\bon this issue\b/i,
  /<[^<>]{2,48}>/,
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "into", "about",
  "what", "when", "where", "which", "while", "most", "more", "very", "just",
  "here", "there", "their", "they", "them", "have", "been", "will", "would",
  "could", "should", "step", "steps", "guide", "tips", "check", "mistake",
  "mistakes", "avoid", "stop", "watch", "method", "works", "fail", "fails",
  "saves", "weeks", "delays", "people", "clients", "customers", "common",
]);

function extractMeaningfulKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function cleanSubjectPhrase(raw: string): string {
  return raw
    .replace(/<[^<>]+>/g, " ")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s:–—-]+|[\s:–—-]+$/g, "")
    .trim();
}

export function hasVagueContextlessTitle(title: string): boolean {
  const clean = (title || "").trim();
  if (clean.length < 6) return true;
  return VAGUE_PLACEHOLDER_PATTERNS.some((re) => re.test(clean));
}

/**
 * Ensures every generated social post idea title explicitly names a concrete
 * subject from the active website's niche instead of vague demo phrasing like
 * "Stop guessing on this step..." or "Get Stuck at Step 2".
 */
export function ensureNicheContextInTitle(params: {
  title: string;
  microTopic?: string | null;
  fallbackSubject?: string | null;
}): string {
  const rawTitle = (params.title || "").trim();
  const micro = cleanSubjectPhrase(params.microTopic || "");
  const fallback = cleanSubjectPhrase(params.fallbackSubject || "");
  const concreteSubject =
    micro && !hasVagueContextlessTitle(micro)
      ? micro
      : fallback && !hasVagueContextlessTitle(fallback)
        ? fallback
        : micro || fallback;

  if (!concreteSubject) {
    return rawTitle;
  }

  const subjectKeywords = extractMeaningfulKeywords(concreteSubject);
  const titleLower = rawTitle.toLowerCase();
  const titleContainsSubject =
    subjectKeywords.length === 0 ||
    subjectKeywords.some((kw) => titleLower.includes(kw));

  const isVague = hasVagueContextlessTitle(rawTitle);

  if (!isVague && titleContainsSubject) {
    return rawTitle;
  }

  // Replace vague placeholder phrases directly when the rest of the title is strong
  let repaired = rawTitle
    .replace(/\bthis step\b/gi, concreteSubject)
    .replace(/\bthis topic\b/gi, concreteSubject)
    .replace(/\bthis process\b/gi, concreteSubject)
    .replace(/\bthis method\b/gi, concreteSubject)
    .replace(/\bthis checklist\b/gi, `${concreteSubject} checklist`)
    .replace(/\bthis workflow\b/gi, `${concreteSubject} workflow`)
    .replace(/\bon this issue\b/gi, `with ${concreteSubject}`)
    .replace(/\bthe old shortcut\b/gi, `the risky ${concreteSubject} shortcut`)
    .replace(/\bstuck at step\s+\d+\b/gi, `stuck during ${concreteSubject}`)
    .replace(/\bmake this mistake\b/gi, `get ${concreteSubject} wrong`)
    .replace(/<[^<>]{2,48}>/g, concreteSubject)
    .replace(/\s+/g, " ")
    .trim();

  // Verify the repaired title now clearly names the concrete niche subject
  const repairedLower = repaired.toLowerCase();
  const repairedHasSubject =
    subjectKeywords.length === 0 ||
    subjectKeywords.some((kw) => repairedLower.includes(kw));

  if (!repairedHasSubject || hasVagueContextlessTitle(repaired)) {
    const shortSubj =
      concreteSubject.length > 68
        ? `${concreteSubject.slice(0, 65).replace(/\s+\S*$/, "")}`
        : concreteSubject;
    const capSubj = shortSubj.charAt(0).toUpperCase() + shortSubj.slice(1);
    const cleanedTail = repaired
      .replace(/^[^a-zA-Z0-9]+/, "")
      .replace(/^(stop guessing|why most people)\s*[-—:]?\s*/i, "")
      .trim();
    repaired = cleanedTail
      ? `${capSubj}: ${cleanedTail.charAt(0).toUpperCase()}${cleanedTail.slice(1)}`
      : `${capSubj}: Practical Breakdown & Mistakes to Avoid`;
  }

  return repaired.slice(0, 210);
}

// ────────────────────────────────────────────────────────────────────────────
// 2. RESILIENT JSON-SCHEMA-SAFE LLM SCHEMAS (VIDEO + VISUAL)
// ────────────────────────────────────────────────────────────────────────────

export const videoDraftLlmSchema = z.object({
  postPayload: z.object({
    title: z.string().min(2).max(200),
    abTitles: z.array(z.string().max(160)).max(5).optional(),
    mainBody: z.string().min(10).max(5200),
    pinnedComment: z.string().max(800).optional(),
    hashtagsOrTags: z.array(z.string().max(80)).max(16).optional(),
  }),
  videoBlueprint: z.object({
    targetDurationSec: z.number().min(5).max(1200).optional(),
    voiceProfile: z.string().max(320).optional(),
    visualStyleAnchor: z.string().max(520).optional(),
    protagonistOrMascotLock: z.string().max(420).optional(),
    fullVoiceoverScript: z.string().min(10).max(7500),
    thumbnailBoldOverlay: z.string().max(160).optional(),
    thumbnailCoverRule: z.string().max(360).optional(),
    thumbnailPrompt: z.string().max(1600).optional(),
    thumbnailOffsetMs: z.number().min(0).max(90000).optional().nullable(),
    scenes: z
      .array(
        z.object({
          sceneId: z.string().max(64).optional(),
          chapterLabel: z.string().max(120).optional(),
          sceneType: z.string().max(64).optional(),
          startSec: z.number().min(0).max(1200).optional(),
          endSec: z.number().min(0).max(1200).optional(),
          singleFocusConcept: z.string().max(320),
          shotAndCameraPath: z.string().max(360).optional(),
          chronologicalActionBeats: z.array(z.string().max(320)).max(6).optional(),
          physicsAndDirectionLocks: z.array(z.string().max(280)).max(5).optional(),
          visualPrompt: z.string().min(8).max(1400),
          negativePrompt: z.string().max(500).optional(),
          topPill: z.string().max(100).optional().nullable(),
          heroText: z.string().max(120).optional().nullable(),
          captionLine: z.string().max(280).optional().nullable(),
          voiceoverLine: z.string().max(700).optional(),
          brollOrUiCue: z.string().max(300).optional(),
          sfxCue: z.string().max(260).optional(),
          transitionOut: z.string().max(220).optional(),
        }),
      )
      .min(3)
      .max(12),
  }),
});

export type VideoDraftLlmRaw = z.infer<typeof videoDraftLlmSchema>;

export interface NormalizedVideoDraftOutput {
  postPayload: {
    title: string;
    abTitles: string[];
    mainBody: string;
    pinnedComment: string;
    hashtagsOrTags: string[];
  };
  videoBlueprint: {
    targetDurationSec: number;
    voiceProfile: string;
    visualStyleAnchor: string;
    protagonistOrMascotLock: string;
    fullVoiceoverScript: string;
    thumbnailBoldOverlay: string;
    thumbnailCoverRule: string;
    thumbnailPrompt: string;
    thumbnailOffsetMs: number | null;
    scenes: Array<{
      sceneId: string;
      chapterLabel: string;
      sceneType: VideoStoryboardScene["sceneType"];
      startSec: number;
      endSec: number;
      singleFocusConcept: string;
      shotAndCameraPath: string;
      chronologicalActionBeats: string[];
      physicsAndDirectionLocks: string[];
      visualPrompt: string;
      negativePrompt: string;
      topPill: string | null;
      heroText: string | null;
      captionLine: string | null;
      voiceoverLine: string;
      brollOrUiCue: string;
      sfxCue: string;
      transitionOut: string;
    }>;
  };
}

export function coerceVideoSceneType(
  rawType: string | undefined | null,
  index: number,
  totalScenes: number,
): VideoStoryboardScene["sceneType"] {
  const s = (rawType || "").trim().toLowerCase();
  if (
    s === "ai_video_clip" ||
    s === "3d_ui_walkthrough" ||
    s === "focused_ui_widget" ||
    s === "freeze_bridge" ||
    s === "3d_logo_outro"
  ) {
    return s;
  }
  if (/outro|logo|cta|end_card|endcard|closing/.test(s)) return "3d_logo_outro";
  if (/freeze|bridge|pause|interlude/.test(s)) return "freeze_bridge";
  if (/widget|zoom|callout|metric|closeup/.test(s)) return "focused_ui_widget";
  if (/ui|walkthrough|screen|dashboard|demo|app|3d_ui|product/.test(s)) {
    return "3d_ui_walkthrough";
  }
  if (index === totalScenes - 1 && totalScenes >= 4) {
    return "3d_logo_outro";
  }
  return "ai_video_clip";
}

function clampString(val: string | null | undefined, maxLen: number, fallback = ""): string {
  const clean = (val || "").trim();
  if (!clean) return fallback;
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).trim();
}

export function normalizeVideoDraftOutput(
  raw: VideoDraftLlmRaw,
  ctx: {
    topicTitle: string;
    brandName: string;
    domainLabel: string;
    brandHex: string;
    isLongForm: boolean;
    defaultHashtags: string[];
  },
): NormalizedVideoDraftOutput {
  const totalScenes = raw.videoBlueprint.scenes.length;
  let runningSec = 0;

  const normalizedScenes = raw.videoBlueprint.scenes.map((sc, idx) => {
    const startSec =
      typeof sc.startSec === "number" && Number.isFinite(sc.startSec) && sc.startSec >= runningSec
        ? Number(sc.startSec.toFixed(1))
        : Number(runningSec.toFixed(1));
    const defaultSpan = ctx.isLongForm ? 35 : idx === 0 ? 3.5 : 4.5;
    const rawEnd =
      typeof sc.endSec === "number" && Number.isFinite(sc.endSec) && sc.endSec > startSec
        ? sc.endSec
        : startSec + defaultSpan;
    const endSec = Number(Math.max(startSec + 0.5, rawEnd).toFixed(1));
    runningSec = endSec;

    const cleanSceneId = clampString(
      sc.sceneId,
      24,
      `S${String(idx + 1).padStart(2, "0")}`,
    );
    const cleanBeats = (sc.chronologicalActionBeats || [])
      .map((b) => clampString(b, 240))
      .filter(Boolean);
    const cleanLocks = (sc.physicsAndDirectionLocks || [])
      .map((l) => clampString(l, 220))
      .filter(Boolean);

    return {
      sceneId: cleanSceneId,
      chapterLabel: clampString(
        sc.chapterLabel,
        80,
        idx === 0
          ? "HOOK (0–3s)"
          : idx === totalScenes - 1
            ? "PAYOFF & CTA"
            : `SCENE ${idx + 1}`,
      ),
      sceneType: coerceVideoSceneType(sc.sceneType, idx, totalScenes),
      startSec,
      endSec,
      singleFocusConcept: clampString(sc.singleFocusConcept, 200, ctx.topicTitle.slice(0, 120)),
      shotAndCameraPath: clampString(
        sc.shotAndCameraPath,
        260,
        "Smooth medium dolly-in with natural depth of field",
      ),
      chronologicalActionBeats:
        cleanBeats.length > 0
          ? cleanBeats.slice(0, 4)
          : [`${startSec.toFixed(1)}–${endSec.toFixed(1)}s: ${clampString(sc.singleFocusConcept, 180)}`],
      physicsAndDirectionLocks:
        cleanLocks.length > 0
          ? cleanLocks.slice(0, 3)
          : ["Screens, tools, and subjects face naturally with zero inverted motion."],
      visualPrompt: clampString(
        sc.visualPrompt,
        1000,
        `High-craft editorial shot illustrating ${ctx.topicTitle} with ${ctx.brandHex} accent lighting. Text-free frame.`,
      ),
      negativePrompt: clampString(
        sc.negativePrompt,
        400,
        "garbled embedded text, reversed laptop screens, extra fingers, unrelated logos, clutter",
      ),
      topPill: sc.topPill ? clampString(sc.topPill, 60) : null,
      heroText: sc.heroText ? clampString(sc.heroText, 80) : null,
      captionLine: sc.captionLine ? clampString(sc.captionLine, 200) : null,
      voiceoverLine: clampString(sc.voiceoverLine, 600, ""),
      brollOrUiCue: clampString(
        sc.brollOrUiCue,
        240,
        `${ctx.brandName} real visual proof frame`,
      ),
      sfxCue: clampString(sc.sfxCue, 200, "Clean tactile click + crisp transition whoosh"),
      transitionOut: clampString(sc.transitionOut, 160, "Crisp beat-matched cut"),
    };
  });

  const computedDuration = Math.round(
    Math.max(
      10,
      Math.min(
        900,
        raw.videoBlueprint.targetDurationSec ?? (runningSec || (ctx.isLongForm ? 360 : 42)),
      ),
    ),
  );

  const tags = (raw.postPayload.hashtagsOrTags || [])
    .map((t) => clampString(t, 60))
    .filter(Boolean)
    .slice(0, 12);

  return {
    postPayload: {
      title: clampString(raw.postPayload.title, 140, ctx.topicTitle.slice(0, 100)),
      abTitles: (raw.postPayload.abTitles || [])
        .map((t) => clampString(t, 120))
        .filter(Boolean)
        .slice(0, 3),
      mainBody: clampString(raw.postPayload.mainBody, 4800),
      pinnedComment: clampString(
        raw.postPayload.pinnedComment,
        600,
        `Which part of ${ctx.topicTitle.slice(0, 80)} trips you up most? Full checklist at https://${ctx.domainLabel}`,
      ),
      hashtagsOrTags: tags.length > 0 ? tags : ctx.defaultHashtags,
    },
    videoBlueprint: {
      targetDurationSec: computedDuration,
      voiceProfile: clampString(
        raw.videoBlueprint.voiceProfile,
        220,
        "Clear, crisp specialist narrator with tight pacing and zero dead air >0.25s",
      ),
      visualStyleAnchor: clampString(
        raw.videoBlueprint.visualStyleAnchor,
        400,
        `Clean high-contrast studio visual language (#090E1C) accented with ${ctx.brandName}'s primary hex (${ctx.brandHex})`,
      ),
      protagonistOrMascotLock: clampString(
        raw.videoBlueprint.protagonistOrMascotLock,
        320,
        `Authentic specialist from ${ctx.brandName} in a clean modern workspace`,
      ),
      fullVoiceoverScript: clampString(raw.videoBlueprint.fullVoiceoverScript, 6500),
      thumbnailBoldOverlay: clampString(
        raw.videoBlueprint.thumbnailBoldOverlay,
        60,
        "CHECK THIS FIRST",
      ),
      thumbnailCoverRule: clampString(
        raw.videoBlueprint.thumbnailCoverRule,
        260,
        "Peak 0–3s visual tension frame centered inside 4:5/1:1 grid safe zone",
      ),
      thumbnailPrompt: clampString(
        raw.videoBlueprint.thumbnailPrompt,
        1200,
        `High-contrast ${ctx.isLongForm ? "16:9" : "9:16"} editorial frame illustrating ${ctx.topicTitle} with ${ctx.brandHex} accents and clean negative space for a 3-word bold overlay.`,
      ),
      thumbnailOffsetMs:
        typeof raw.videoBlueprint.thumbnailOffsetMs === "number" &&
        Number.isFinite(raw.videoBlueprint.thumbnailOffsetMs)
          ? Math.round(Math.max(0, Math.min(60000, raw.videoBlueprint.thumbnailOffsetMs)))
          : null,
      scenes: normalizedScenes,
    },
  };
}

// ────────────────────────────────────────────────────────────────────────────
// 3. RESILIENT STATIC VISUAL / CAROUSEL DRAFT SCHEMA + NORMALIZER
// ────────────────────────────────────────────────────────────────────────────

export const visualDraftLlmSchema = z.object({
  postPayload: z.object({
    title: z.string().min(2).max(260),
    mainBody: z.string().min(15).max(18000),
    followUpComment: z.string().max(1200).optional().nullable(),
    hashtagsOrTags: z.array(z.string().max(80)).max(16).optional(),
    altText: z.string().max(320).optional().nullable(),
    boardOrPublicationTargets: z.array(z.string().max(140)).max(8).optional(),
    seoTitle: z.string().max(160).optional().nullable(),
    seoDescription: z.string().max(320).optional().nullable(),
    founderRepostPrompt: z.string().max(1000).optional().nullable(),
    extraNotesBatch: z.array(z.string().max(1800)).max(12).optional().nullable(),
    disclosureOrPolicyNote: z.string().max(420).optional().nullable(),
  }),
  visualBlueprint: z.object({
    archetype: z.string().max(180).optional(),
    eyebrowText: z.string().max(120).optional().nullable(),
    hookOverlayText: z.string().max(180).optional(),
    externalAiImagePrompt: z.string().min(12).max(2600),
    negativePrompt: z.string().max(1000).optional(),
    vectorCarouselSlides: z
      .array(
        z.object({
          slideNumber: z.number().min(1).max(12).optional(),
          role: z.string().max(40).optional(),
          eyebrowPill: z.string().max(90).optional().nullable(),
          headline: z.string().min(2).max(180),
          statCallout: z.string().max(60).optional().nullable(),
          bodyLine: z.string().min(3).max(360),
          actionBar: z.string().max(260).optional().nullable(),
          sourceCitation: z.string().max(180).optional().nullable(),
          ctaPillText: z.string().max(100).optional().nullable(),
        }),
      )
      .max(10)
      .optional()
      .nullable(),
  }),
});

export type VisualDraftLlmRaw = z.infer<typeof visualDraftLlmSchema>;

function coerceSlideRole(
  rawRole: string | undefined | null,
  idx: number,
  total: number,
): VectorCarouselSlideSpec["role"] {
  const s = (rawRole || "").trim().toLowerCase();
  if (s === "hook" || s === "reframe" || s === "shift" || s === "proof" || s === "cta") {
    return s;
  }
  if (idx === 0 || /cover|intro|open/.test(s)) return "hook";
  if (idx === total - 1 || /close|outro|call|action/.test(s)) return "cta";
  if (/proof|data|case|result|evidence/.test(s)) return "proof";
  if (idx === 1 || /problem|context|myth/.test(s)) return "reframe";
  return "shift";
}

export function normalizeVisualDraftOutput(
  raw: VisualDraftLlmRaw,
  ctx: {
    topicTitle: string;
    defaultArchetype: string;
    defaultNegativePrompt: string;
    defaultHashtags: string[];
  },
) {
  const rawSlides = raw.visualBlueprint.vectorCarouselSlides || null;
  const normalizedSlides =
    rawSlides && rawSlides.length >= 4
      ? rawSlides.slice(0, 8).map((sl, idx) => ({
          slideNumber: Math.round(sl.slideNumber || idx + 1),
          role: coerceSlideRole(sl.role, idx, rawSlides.length),
          eyebrowPill: sl.eyebrowPill ? clampString(sl.eyebrowPill, 60) : null,
          headline: clampString(sl.headline, 140),
          statCallout: sl.statCallout ? clampString(sl.statCallout, 40) : null,
          bodyLine: clampString(sl.bodyLine, 280),
          actionBar: sl.actionBar ? clampString(sl.actionBar, 200) : null,
          sourceCitation: sl.sourceCitation ? clampString(sl.sourceCitation, 140) : null,
          ctaPillText: sl.ctaPillText ? clampString(sl.ctaPillText, 80) : null,
        }))
      : null;

  const tags = (raw.postPayload.hashtagsOrTags || [])
    .map((t) => clampString(t, 60))
    .filter(Boolean)
    .slice(0, 12);

  return {
    postPayload: {
      title: clampString(raw.postPayload.title, 240, ctx.topicTitle),
      mainBody: clampString(raw.postPayload.mainBody, 16000),
      followUpComment: raw.postPayload.followUpComment
        ? clampString(raw.postPayload.followUpComment, 1000)
        : null,
      hashtagsOrTags: tags.length > 0 ? tags : ctx.defaultHashtags,
      altText: raw.postPayload.altText ? clampString(raw.postPayload.altText, 240) : null,
      boardOrPublicationTargets: (raw.postPayload.boardOrPublicationTargets || [])
        .map((b) => clampString(b, 120))
        .filter(Boolean)
        .slice(0, 6),
      seoTitle: raw.postPayload.seoTitle ? clampString(raw.postPayload.seoTitle, 120) : null,
      seoDescription: raw.postPayload.seoDescription
        ? clampString(raw.postPayload.seoDescription, 240)
        : null,
      founderRepostPrompt: raw.postPayload.founderRepostPrompt
        ? clampString(raw.postPayload.founderRepostPrompt, 800)
        : null,
      extraNotesBatch: raw.postPayload.extraNotesBatch
        ? raw.postPayload.extraNotesBatch.map((n) => clampString(n, 1400)).slice(0, 10)
        : null,
      disclosureOrPolicyNote: raw.postPayload.disclosureOrPolicyNote
        ? clampString(raw.postPayload.disclosureOrPolicyNote, 320)
        : null,
    },
    visualBlueprint: {
      archetype: clampString(raw.visualBlueprint.archetype, 140, ctx.defaultArchetype),
      eyebrowText: raw.visualBlueprint.eyebrowText
        ? clampString(raw.visualBlueprint.eyebrowText, 80)
        : null,
      hookOverlayText: clampString(
        raw.visualBlueprint.hookOverlayText,
        120,
        ctx.topicTitle.split(/\s+/).slice(0, 7).join(" "),
      ),
      externalAiImagePrompt: clampString(raw.visualBlueprint.externalAiImagePrompt, 2200),
      negativePrompt: clampString(
        raw.visualBlueprint.negativePrompt,
        800,
        ctx.defaultNegativePrompt,
      ),
      vectorCarouselSlides: normalizedSlides,
    },
  };
}
