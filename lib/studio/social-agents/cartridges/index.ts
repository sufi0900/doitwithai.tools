/**
 * 14-Platform Social Strategist Cartridge Registry, Post Sanitizer & Markdown Video Compiler
 * File: lib/studio/social-agents/cartridges/index.ts
 */

import type {
  PlatformMediaGate,
  SocialStrategistPlatformKey,
  VideoProductionSpec,
} from "@/lib/studio/media-providers/types";
import { TIER1_DEEP_CARTRIDGES } from "./tier1-deep";
import { TIER2_V86_CARTRIDGES } from "./tier2-v86";
import type { PlatformStrategyCartridge, PlatformSubFormatOption } from "./types";

export * from "./types";

export const SOCIAL_STRATEGIST_CARTRIDGES: Record<
  SocialStrategistPlatformKey,
  PlatformStrategyCartridge
> = {
  ...TIER1_DEEP_CARTRIDGES,
  ...TIER2_V86_CARTRIDGES,
};

export const SOCIAL_STRATEGIST_PLATFORM_ORDER: SocialStrategistPlatformKey[] = [
  "linkedin_personal",
  "linkedin_company",
  "pinterest",
  "substack",
  "medium",
  "youtube",
  "tiktok",
  "instagram",
  "x",
  "threads",
  "facebook",
  "reddit",
  "quora",
  "bluesky",
];

export const ALL_SOCIAL_STRATEGIST_CARTRIDGES: PlatformStrategyCartridge[] =
  SOCIAL_STRATEGIST_PLATFORM_ORDER.map((k) => SOCIAL_STRATEGIST_CARTRIDGES[k]);

export function getPlatformCartridge(
  rawKey: string | null | undefined,
): PlatformStrategyCartridge {
  const k = (rawKey || "").trim().toLowerCase();
  if (k in SOCIAL_STRATEGIST_CARTRIDGES) {
    return SOCIAL_STRATEGIST_CARTRIDGES[k as SocialStrategistPlatformKey];
  }
  // Map legacy Studio UI channel names cleanly
  switch (k) {
    case "linkedin":
    case "linkedin personal":
      return SOCIAL_STRATEGIST_CARTRIDGES.linkedin_personal;
    case "linkedin company":
    case "linkedin_page":
      return SOCIAL_STRATEGIST_CARTRIDGES.linkedin_company;
    case "twitter":
    case "x (twitter)":
      return SOCIAL_STRATEGIST_CARTRIDGES.x;
    case "youtube & video":
    case "youtube shorts":
      return SOCIAL_STRATEGIST_CARTRIDGES.youtube;
    case "facebook page":
      return SOCIAL_STRATEGIST_CARTRIDGES.facebook;
    default:
      return SOCIAL_STRATEGIST_CARTRIDGES.linkedin_personal;
  }
}

export function getSubFormatOption(
  platformKey: SocialStrategistPlatformKey,
  subFormatId?: string | null,
): PlatformSubFormatOption {
  const cartridge = SOCIAL_STRATEGIST_CARTRIDGES[platformKey];
  if (subFormatId) {
    const found = cartridge.subFormats.find((f) => f.id === subFormatId);
    if (found) return found;
  }
  return cartridge.subFormats[0]!;
}

export function resolveEffectiveMediaGate(
  platformKey: SocialStrategistPlatformKey,
  subFormatId?: string | null,
): PlatformMediaGate {
  return getSubFormatOption(platformKey, subFormatId).mediaGate;
}

/**
 * Deterministic Post Sanitizer ($0):
 * - Strips raw `**bold**` / `__bold__` markdown on plain-text platforms (LinkedIn, Substack Notes, Pinterest, etc.)
 * - Strips Markdown pipe tables on Medium (replaces cleanly with readable bullet rows)
 * - Enforces hard character limits (Pinterest <=500 description, Bluesky <=300, Threads <=500)
 * - Reports exact deterministic format checks passed/fixed!
 */
export function sanitizePlatformDraftText(params: {
  platformKey: SocialStrategistPlatformKey;
  subFormatId?: string;
  text: string;
}): { cleaned: string; appliedFixes: string[] } {
  const cartridge = SOCIAL_STRATEGIST_CARTRIDGES[params.platformKey];
  const appliedFixes: string[] = [];
  let text = (params.text || "").replace(/\r\n/g, "\n").trim();

  const shouldStripBold =
    cartridge.formattingGuards.stripRawBoldMarkdown &&
    !(params.platformKey === "substack" && params.subFormatId === "substack_newsletter_issue");

  if (shouldStripBold && /\*\*[^*]+\*\*|__[^_]+__/.test(text)) {
    text = text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1");
    appliedFixes.push("Stripped raw **bold** markdown for clean native/Buffer rendering.");
  }

  if (cartridge.formattingGuards.banMarkdownTables && /^\|.+\|$/m.test(text)) {
    const lines = text.split("\n");
    const out: string[] = [];
    for (const line of lines) {
      if (/^\|\s*[-:]+/.test(line.trim())) continue;
      if (/^\|.+\|$/.test(line.trim())) {
        const cells = line
          .trim()
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim())
          .filter(Boolean);
        if (cells.length >= 2) {
          out.push(`- ${cells[0]}: ${cells.slice(1).join(" — ")}`);
        } else if (cells.length === 1) {
          out.push(`- ${cells[0]}`);
        }
      } else {
        out.push(line);
      }
    }
    text = out.join("\n");
    appliedFixes.push("Converted Markdown pipe table into clean Medium-safe bullets.");
  }

  // Pinterest hard API cap: 500 chars on pin description
  if (params.platformKey === "pinterest" && text.length > 500) {
    text = text.slice(0, 497).replace(/\s+\S*$/, "").trim() + "...";
    appliedFixes.push("Trimmed Pinterest description cleanly under hard 500-character limit.");
  }

  // Threads hard cap: 500 chars
  if (params.platformKey === "threads" && text.length > 500) {
    text = text.slice(0, 497).replace(/\s+\S*$/, "").trim() + "...";
    appliedFixes.push("Trimmed Threads opener under 500-character limit.");
  }

  // Bluesky hard cap: 300 chars
  if (params.platformKey === "bluesky" && text.length > 300) {
    text = text.slice(0, 297).replace(/\s+\S*$/, "").trim() + "...";
    appliedFixes.push("Trimmed Bluesky post under 300-character limit.");
  }

  return { cleaned: text, appliedFixes };
}

/**
 * Compiles a typed VideoProductionSpec into a ready-to-paste Markdown
 * "Send to AI Video Generator" Production Document (Veo, Sora, Kling, Runway, HeyGen, InVideo, CapCut).
 */
export function compileVideoBlueprintMarkdown(
  spec: Omit<VideoProductionSpec, "compiledMarkdownBrief">,
  title: string,
  targetKeyword?: string,
): string {
  const lines: string[] = [
    `# AI VIDEO PRODUCTION BLUEPRINT: ${title}`,
    `> **Platform:** ${spec.platform} | **Style Mode:** ${spec.videoStyleMode} | **Format:** ${spec.aspectRatio} (${spec.resolution}, ${spec.fps}fps) | **Target Length:** ${spec.targetDurationSec}s${targetKeyword ? ` | **Keyword:** ${targetKeyword}` : ""}`,
    "",
    "---",
    "",
    "## 1. GLOBAL CONSISTENCY BIBLE (APPLY TO EVERY SCENE)",
    `- **Visual Style Anchor:** ${spec.consistencyBible.visualStyleAnchor}`,
    `- **Protagonist / Brand Mascot Lock:** ${spec.consistencyBible.protagonistOrMascotLock}`,
    `- **Brand Palette:** ${spec.consistencyBible.brandPalette.join(" · ")}`,
    `- **Demo Workspace Brand:** ${spec.consistencyBible.demoWorkspaceBrand} (never show third-party competitor domains)`,
    `- **Audio Direction:** ${spec.audioPolicy.mode} | Voice: ${spec.audioPolicy.voiceProfile} | Max Dead Air: ${spec.audioPolicy.deadAirMaxSec}s`,
    `- **Safe Zones:** Top ${spec.safeZones.topPx}px · Bottom ${spec.safeZones.bottomPx}px · Left ${spec.safeZones.leftPx}px · Right ${spec.safeZones.rightPx}px | Captions: ${spec.safeZones.captionBandY}`,
    "",
    "### STRICT NEGATIVE CONSTRAINTS (NEVER GENERATE)",
    ...spec.consistencyBible.hardExclusions.map((rule) => `- ${rule}`),
    "",
    "---",
    "",
    "## 2. FULL VOICEOVER MASTER SCRIPT (TTS-READY)",
    "",
    spec.fullVoiceoverScript || "(Sound-off visual-first production — rely on on-screen labels & tactile SFX.)",
    "",
    "---",
    "",
    "## 3. SCENE-BY-SCENE PRODUCTION STORYBOARD",
    "*(Generate each AI video clip individually at 3–5s, then assemble in order.)*",
    "",
  ];

  for (const scene of spec.scenes) {
    lines.push(
      `### ${scene.sceneId} — ${scene.chapterLabel} (${scene.startSec.toFixed(1)}s–${scene.endSec.toFixed(1)}s | ${scene.durationSec.toFixed(1)}s) | Mode: \`${scene.sceneType}\``,
      `- **Single Focus Concept:** ${scene.singleFocusConcept}`,
      `- **Shot & Camera Path:** ${scene.shotAndCameraPath}`,
    );
    if (scene.chronologicalActionBeats.length > 0) {
      lines.push("- **Chronological Action Order:**");
      for (const beat of scene.chronologicalActionBeats) {
        lines.push(`  - ${beat}`);
      }
    }
    if (scene.physicsAndDirectionLocks.length > 0) {
      lines.push(`- **Physics & Direction Locks:** ${scene.physicsAndDirectionLocks.join(" | ")}`);
    }
    lines.push(
      `- **AI Video Generator Prompt (Paste Directly):**`,
      `  > ${scene.visualPrompt}`,
      `- **Negative Prompt:** ${scene.negativePrompt}`,
      `- **On-Screen Overlay:** Top Pill: \`${scene.onScreenTextOverlay.topPill || "None"}\` | Hero: \`${scene.onScreenTextOverlay.heroText || "None"}\` | Caption: "${scene.onScreenTextOverlay.captionLine || ""}"`,
      `- **Voiceover Line:** "${scene.voiceoverLine || "(Visual beat / SFX only)"}"`,
      `- **B-Roll / UI Cue:** ${scene.brollOrUiCue}`,
      `- **SFX / Audio Cue:** ${scene.sfxCue}`,
      `- **Transition Out:** ${scene.transitionOut}`,
      "",
    );
  }

  lines.push(
    "---",
    "",
    "## 4. THUMBNAIL / COVER FRAME PAIRING (0–3s ALIGNMENT)",
    `- **Cover Frame Rule:** ${spec.thumbnailSpec.coverFrameRule}`,
    `- **Bold Text Overlay (<=5 words):** \`${spec.thumbnailSpec.boldTextOverlay}\``,
    ...(spec.thumbnailSpec.thumbnailOffsetMs
      ? [`- **Pinterest Climax Cover Timestamp:** \`${spec.thumbnailSpec.thumbnailOffsetMs} ms\``]
      : []),
    `- **External Thumbnail Prompt:**`,
    `  > ${spec.thumbnailSpec.externalThumbnailPrompt}`,
    "",
    "---",
    "",
    "## 5. PRE-EXPORT QUALITY AUDIT CHECKLIST",
    ...spec.qualityGateChecklist.map((check) => `- [ ] ${check}`),
  );

  return lines.join("\n");
}
