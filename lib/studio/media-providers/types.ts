/**
 * Provider-Agnostic Visual & Video Production Spec Contracts (2027.1)
 * File: lib/studio/media-providers/types.ts
 *
 * Today (V1): Renders structured VisualProductionSpec / VideoProductionSpec into
 * high-precision external AI image/video prompts, deterministic Vector HTML/CSS/SVG
 * PDF Carousels, downloadable Markdown AI Video Briefs, and BYO R2 asset upload.
 *
 * Tomorrow (V2): Plugging a native frontier AI Image/Video API behind
 * `StudioMediaProvider` feeds the exact same JSON spec into a "Generate in Studio"
 * button with zero cartridge, prompt, or UI rewrite.
 */

export type SocialStrategistPlatformKey =
  | "linkedin_personal"
  | "linkedin_company"
  | "pinterest"
  | "substack"
  | "medium"
  | "youtube"
  | "tiktok"
  | "instagram"
  | "x"
  | "threads"
  | "facebook"
  | "reddit"
  | "quora"
  | "bluesky";

export type PlatformMediaGate =
  | "text_optional_visual"
  | "visual_mandatory"
  | "video_mandatory";

export type VideoStyleMode =
  | "story_hook_freeze_bridge"
  | "dark_glass_3d_ui_walkthrough"
  | "silent_pinterest_motion";

export interface VectorCarouselSlideSpec {
  slideNumber: number;
  role: "hook" | "reframe" | "shift" | "proof" | "cta";
  eyebrowPill?: string;
  headline: string;
  statCallout?: string;
  bodyLine: string;
  actionBar?: string;
  sourceCitation?: string;
  ctaPillText?: string;
}

export interface VisualProductionSpec {
  schemaVersion: "2027.1";
  kind: "static_image" | "vector_pdf_carousel" | "multi_slide_carousel";
  platform: SocialStrategistPlatformKey;
  aspectRatio: "4:5" | "2:3" | "1:1" | "16:9";
  dimensionsPx: { width: number; height: number };
  archetype: string;
  brandDnaLock: {
    primaryHex: string;
    anchorBackdropHex: string;
    secondarySurfaceRule: string;
    accentHex?: string;
    domainWatermark?: string;
    hardVisualConstraints: string[];
  };
  safeZones: {
    marginPx: number;
    dangerZones: string[];
  };
  externalAiImagePrompt: string;
  negativePrompt: string;
  vectorCarouselSlides?: VectorCarouselSlideSpec[];
  qualityGateChecklist: string[];
  nativeGenerationReady: {
    supportedFutureProvider: "imagen" | "flux" | "vector_pdf";
    status: "external_prompt_v1" | "native_studio_v2";
  };
}

export interface VideoStoryboardScene {
  sceneId: string;
  chapterLabel: string;
  sceneType:
    | "ai_video_clip"
    | "3d_ui_walkthrough"
    | "focused_ui_widget"
    | "freeze_bridge"
    | "3d_logo_outro";
  startSec: number;
  endSec: number;
  durationSec: number;
  singleFocusConcept: string;
  shotAndCameraPath: string;
  chronologicalActionBeats: string[];
  physicsAndDirectionLocks: string[];
  visualPrompt: string;
  negativePrompt: string;
  onScreenTextOverlay: {
    topPill?: string;
    heroText?: string;
    captionLine?: string;
  };
  voiceoverLine: string;
  brollOrUiCue: string;
  sfxCue: string;
  transitionOut: string;
}

export interface VideoProductionSpec {
  schemaVersion: "2027.1";
  kind: "short_form_video" | "long_form_video" | "silent_micro_motion";
  videoStyleMode: VideoStyleMode;
  platform: SocialStrategistPlatformKey;
  aspectRatio: "9:16" | "16:9" | "2:3";
  resolution: string;
  fps: 30 | 60;
  targetDurationSec: number;
  audioPolicy: {
    mode: "vo_plus_sfx_no_music" | "vo_sfx_subtle_bed" | "silent_visual_first";
    voiceProfile: string;
    deadAirMaxSec: number;
    loudnessLufs?: number;
  };
  safeZones: {
    topPx: number;
    bottomPx: number;
    leftPx: number;
    rightPx: number;
    captionBandY: string;
  };
  consistencyBible: {
    visualStyleAnchor: string;
    protagonistOrMascotLock: string;
    brandPalette: string[];
    demoWorkspaceBrand: string;
    hardExclusions: string[];
  };
  fullVoiceoverScript: string;
  thumbnailSpec: {
    coverFrameRule: string;
    boldTextOverlay: string;
    externalThumbnailPrompt: string;
    thumbnailOffsetMs?: number;
  };
  scenes: VideoStoryboardScene[];
  compiledMarkdownBrief: string;
  qualityGateChecklist: string[];
  nativeGenerationReady: {
    supportedFutureProvider: "veo" | "kling" | "runway" | "sora";
    status: "external_blueprint_v1" | "native_studio_v2";
  };
}

export type StudioProductionSpec = VisualProductionSpec | VideoProductionSpec;

export function isVideoProductionSpec(
  spec: StudioProductionSpec | null | undefined,
): spec is VideoProductionSpec {
  return Boolean(spec && "scenes" in spec && Array.isArray(spec.scenes));
}

/**
 * Future Native Media Provider Interface (V2 Drop-In Contract).
 * Implement this interface when connecting Nano Banana / Imagen / Flux / Veo / Kling / Runway.
 */
export interface StudioMediaProvider {
  id: string;
  capabilities: Array<"image" | "carousel" | "video">;
  generateImage?: (spec: VisualProductionSpec) => Promise<{
    url: string;
    mimeType: string;
    providerModel: string;
  }>;
  generateVideo?: (spec: VideoProductionSpec) => Promise<{
    jobId: string;
    status: "queued" | "processing" | "completed" | "failed";
    videoUrl?: string;
    providerModel: string;
  }>;
}
