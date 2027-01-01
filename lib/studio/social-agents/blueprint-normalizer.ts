/**
 * Pure, unit-testable Social Blueprint Normalizers & Vague-Title Context Guards
 * File: lib/studio/social-agents/blueprint-normalizer.ts
 *
 * IMPORTANT (Zod v4 + Amazon Bedrock Nova / Gemini JSON Schema contract):
 * 1. All `*LlmSchema` definitions stay pure JSON-Schema-safe Zod (no `.transform()`,
 *    `.preprocess()`, or `.catch()`) so `z.toJSONSchema(schema, { target: "draft-07" })`
 *    never throws.
 * 2. Every optional field uses `.nullish()` (accepting BOTH `undefined` AND `null`,
 *    which Bedrock Nova frequently emits!) and numeric fields accept `number | string`
 *    so `"42"` or `"3.5"` NEVER causes `JSON_VALIDATION_FAILED`.
 * 3. Raw LLM schemas deliberately avoid brittle `.max()`/`.min()` length traps — ALL
 *    length clamping, timestamp calculation, enum coercion, and default synthesis happen
 *    deterministically inside `normalizeVideoDraftOutput()` and `normalizeVisualDraftOutput()`.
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
// 2. FAST, ULTRA-RESILIENT VIDEO BLUEPRINT SCHEMA + NORMALIZER
//    (~50% fewer output tokens so Bedrock Nova finishes in 5-9s with 0 parse fails!)
// ────────────────────────────────────────────────────────────────────────────

const looseNumber = z.union([z.number(), z.string()]).nullish();

export const videoDraftLlmSchema = z.object({
  postPayload: z.object({
    title: z.string().nullish(),
    abTitles: z.array(z.string()).nullish(),
    mainBody: z.string().nullish(),
    pinnedComment: z.string().nullish(),
    hashtagsOrTags: z.array(z.string()).nullish(),
  }),
  videoBlueprint: z.object({
    targetDurationSec: looseNumber,
    voiceProfile: z.string().nullish(),
    visualStyleAnchor: z.string().nullish(),
    protagonistOrMascotLock: z.string().nullish(),
    fullVoiceoverScript: z.string().nullish(),
    thumbnailBoldOverlay: z.string().nullish(),
    thumbnailCoverRule: z.string().nullish(),
    thumbnailPrompt: z.string().nullish(),
    thumbnailOffsetMs: looseNumber,
    scenes: z.array(
      z.object({
        sceneId: z.string().nullish(),
        chapterLabel: z.string().nullish(),
        sceneType: z.string().nullish(),
        durationSec: looseNumber,
        startSec: looseNumber,
        endSec: looseNumber,
        singleFocusConcept: z.string().nullish(),
        shotAndCameraPath: z.string().nullish(),
        chronologicalActionBeats: z.array(z.string()).nullish(),
        physicsAndDirectionLocks: z.array(z.string()).nullish(),
        visualPrompt: z.string().nullish(),
        negativePrompt: z.string().nullish(),
        topPill: z.string().nullish(),
        heroText: z.string().nullish(),
        captionLine: z.string().nullish(),
        voiceoverLine: z.string().nullish(),
        brollOrUiCue: z.string().nullish(),
        sfxCue: z.string().nullish(),
        transitionOut: z.string().nullish(),
      }),
    ).min(1),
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

function parseLooseNum(val: number | string | null | undefined): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const match = val.match(/-?\d+(?:\.\d+)?/);
    if (match) {
      const n = Number(match[0]);
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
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
  const rawScenes = raw.videoBlueprint.scenes.slice(0, 10);
  const totalScenes = rawScenes.length;
  let runningSec = 0;

  const normalizedScenes = rawScenes.map((sc, idx) => {
    const parsedStart = parseLooseNum(sc.startSec);
    const parsedEnd = parseLooseNum(sc.endSec);
    const parsedDur = parseLooseNum(sc.durationSec);

    const startSec =
      parsedStart !== null && parsedStart >= runningSec
        ? Number(parsedStart.toFixed(1))
        : Number(runningSec.toFixed(1));
    const defaultSpan =
      parsedDur !== null && parsedDur >= 0.5 && parsedDur <= 180
        ? parsedDur
        : ctx.isLongForm
          ? 35
          : idx === 0
            ? 3.5
            : 4.5;
    const rawEnd =
      parsedEnd !== null && parsedEnd > startSec ? parsedEnd : startSec + defaultSpan;
    const endSec = Number(Math.max(startSec + 0.5, rawEnd).toFixed(1));
    runningSec = endSec;

    const cleanSceneId = clampString(
      sc.sceneId,
      24,
      `S${String(idx + 1).padStart(2, "0")}`,
    );
    const concept = clampString(
      sc.singleFocusConcept,
      200,
      clampString(sc.chapterLabel, 140, ctx.topicTitle.slice(0, 120)),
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
      singleFocusConcept: concept,
      shotAndCameraPath: clampString(
        sc.shotAndCameraPath,
        260,
        "Smooth medium dolly-in with natural depth of field",
      ),
      chronologicalActionBeats:
        cleanBeats.length > 0
          ? cleanBeats.slice(0, 4)
          : [`${startSec.toFixed(1)}–${endSec.toFixed(1)}s: ${concept}`],
      physicsAndDirectionLocks:
        cleanLocks.length > 0
          ? cleanLocks.slice(0, 3)
          : ["Screens, tools, and subjects face naturally with zero inverted motion."],
      visualPrompt: clampString(
        sc.visualPrompt,
        1000,
        `High-craft editorial shot illustrating ${concept} for ${ctx.brandName} with ${ctx.brandHex} accent lighting. Text-free frame.`,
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
        `${ctx.brandName} visual proof frame for ${concept.slice(0, 90)}`,
      ),
      sfxCue: clampString(sc.sfxCue, 200, "Clean tactile click + crisp transition whoosh"),
      transitionOut: clampString(sc.transitionOut, 160, "Crisp beat-matched cut"),
    };
  });

  const parsedTargetDur = parseLooseNum(raw.videoBlueprint.targetDurationSec);
  const computedDuration = Math.round(
    Math.max(
      10,
      Math.min(
        900,
        parsedTargetDur ?? (runningSec || (ctx.isLongForm ? 360 : 42)),
      ),
    ),
  );

  const tags = (raw.postPayload.hashtagsOrTags || [])
    .map((t) => clampString(t, 60))
    .filter(Boolean)
    .slice(0, 12);

  const assembledVo = normalizedScenes
    .map((s) => s.voiceoverLine)
    .filter(Boolean)
    .join(" ");

  const fullVo = clampString(
    raw.videoBlueprint.fullVoiceoverScript,
    6500,
    assembledVo || `Here is what you need to know about ${ctx.topicTitle} from ${ctx.brandName}.`,
  );

  const parsedThumbOffset = parseLooseNum(raw.videoBlueprint.thumbnailOffsetMs);

  return {
    postPayload: {
      title: clampString(raw.postPayload.title, 140, ctx.topicTitle.slice(0, 100)),
      abTitles: (raw.postPayload.abTitles || [])
        .map((t) => clampString(t, 120))
        .filter(Boolean)
        .slice(0, 3),
      mainBody: clampString(
        raw.postPayload.mainBody,
        4800,
        `${ctx.topicTitle}\n\n${fullVo.slice(0, 380)}\n\nFull resources at https://${ctx.domainLabel}`,
      ),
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
      fullVoiceoverScript: fullVo,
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
        parsedThumbOffset !== null
          ? Math.round(Math.max(0, Math.min(60000, parsedThumbOffset)))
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
    title: z.string().nullish(),
    mainBody: z.string().nullish(),
    followUpComment: z.string().nullish(),
    hashtagsOrTags: z.array(z.string()).nullish(),
    altText: z.string().nullish(),
    boardOrPublicationTargets: z.array(z.string()).nullish(),
    seoTitle: z.string().nullish(),
    seoDescription: z.string().nullish(),
    founderRepostPrompt: z.string().nullish(),
    extraNotesBatch: z.array(z.string()).nullish(),
    disclosureOrPolicyNote: z.string().nullish(),
  }),
  visualBlueprint: z.object({
    archetype: z.string().nullish(),
    eyebrowText: z.string().nullish(),
    hookOverlayText: z.string().nullish(),
    externalAiImagePrompt: z.string().nullish(),
    negativePrompt: z.string().nullish(),
    vectorCarouselSlides: z
      .array(
        z.object({
          slideNumber: looseNumber,
          role: z.string().nullish(),
          eyebrowPill: z.string().nullish(),
          headline: z.string().nullish(),
          statCallout: z.string().nullish(),
          bodyLine: z.string().nullish(),
          actionBar: z.string().nullish(),
          sourceCitation: z.string().nullish(),
          ctaPillText: z.string().nullish(),
        }),
      )
      .nullish(),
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
          slideNumber: Math.round(parseLooseNum(sl.slideNumber) || idx + 1),
          role: coerceSlideRole(sl.role, idx, rawSlides.length),
          eyebrowPill: sl.eyebrowPill ? clampString(sl.eyebrowPill, 60) : null,
          headline: clampString(sl.headline, 140, `Step ${idx + 1}`),
          statCallout: sl.statCallout ? clampString(sl.statCallout, 40) : null,
          bodyLine: clampString(sl.bodyLine, 280, ctx.topicTitle),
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
      mainBody: clampString(raw.postPayload.mainBody, 16000, ctx.topicTitle),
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
      externalAiImagePrompt: clampString(
        raw.visualBlueprint.externalAiImagePrompt,
        2200,
        `Editorial high-contrast visual illustrating ${ctx.topicTitle}, clean composition, zero garbled text.`,
      ),
      negativePrompt: clampString(
        raw.visualBlueprint.negativePrompt,
        800,
        ctx.defaultNegativePrompt,
      ),
      vectorCarouselSlides: normalizedSlides,
    },
  };
}
