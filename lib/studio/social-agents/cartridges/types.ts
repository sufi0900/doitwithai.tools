/**
 * 14-Platform Social Strategist Cartridge Type Definitions
 * File: lib/studio/social-agents/cartridges/types.ts
 */

import type {
  PlatformMediaGate,
  SocialStrategistPlatformKey,
  VideoStyleMode,
} from "@/lib/studio/media-providers/types";

export interface PlatformSubFormatOption {
  id: string;
  label: string;
  description: string;
  mediaGate: PlatformMediaGate;
  tokenTier: "short" | "blueprint" | "long_editorial";
  isVideo?: boolean;
  defaultVideoStyle?: VideoStyleMode;
  aspectRatio?: "4:5" | "2:3" | "1:1" | "16:9" | "9:16";
}

export interface PlatformCaRubricProfile {
  /** Pillar weights always sum to 100 */
  weights: {
    evidence: number;
    media: number;
    originality: number;
    process: number;
    author: number;
  };
  pcaFormatWeight: number;
  humanWordFloor: number;
  humanWordSat: number;
  humanWordHalf: number;
  turnsSat: number;
  activeMinFloor: number;
  activeMinOpt: number;
  activeMinScale: number;
  minPublishedWords: number;
  proofSharingMode:
    | "first_comment"
    | "carousel_footer_qr"
    | "colophon_footer"
    | "bio_link_only"
    | "pinned_comment"
    | "description_link"
    | "no_inline_badge";
  proofSnippetTemplate: string;
}

export interface PlatformStrategyCartridge {
  key: SocialStrategistPlatformKey;
  /** Billing channel slot in studio_user_entitlements (LinkedIn Personal + Company share 1 slot!) */
  channelSlot: string;
  /** Display name in UI */
  displayName: string;
  /** Short badge label */
  shortLabel: string;
  /** Brand icon key for SocialBrandIcon */
  brandIconKey: string;
  /** Direct publish provider key if OAuth write publishing is supported */
  directPublishProvider:
    | "instagram"
    | "facebook"
    | "threads"
    | "youtube"
    | "tiktok"
    | "bluesky"
    | "linkedin"
    | "pinterest"
    | null;
  tier: "tier1_deep" | "tier2_v86";
  defaultMediaGate: PlatformMediaGate;
  subFormats: PlatformSubFormatOption[];
  /** 2027 Algorithm & Distribution Reality */
  algorithm2027Summary: string;
  algorithm2027Rules: string[];
  /** Topic Altitude Translator rules & examples */
  topicAltitudePrinciple: string;
  topicAltitudeExamples: Array<{ microTopic: string; elevatedAngle: string }>;
  /** Hard formatting, character, link, & anti-shadowban rules */
  formattingGuards: {
    stripRawBoldMarkdown: boolean;
    maxBodyChars: number;
    idealBodyCharsRange: [number, number];
    linksInBodyAllowed: boolean;
    linkPlacementRule: string;
    cooldownDaysPerUrl?: number;
    banMarkdownTables?: boolean;
    extraRules: string[];
  };
  /** Visual & Video Production Rules (2027) */
  visualAndVideoRules: {
    primaryAspectRatio: "4:5" | "2:3" | "1:1" | "16:9" | "9:16";
    dimensionsPx: { width: number; height: number };
    safeZonesSummary: string;
    winningArchetypes: string[];
    hardAntiPatterns: string[];
    externalPromptFormula: string;
    negativeConstraints: string[];
    qualityGateChecks: string[];
    supportsVectorCarousel?: boolean;
    supportsVideoBlueprint?: boolean;
  };
  /** 3 Platform-Specific Pre-Draft Authority Proof Questions */
  authorityInterviewQuestions: [
    { id: string; label: string; placeholder: string; whyItMatters: string },
    { id: string; label: string; placeholder: string; whyItMatters: string },
    { id: string; label: string; placeholder: string; whyItMatters: string },
  ];
  /** Profile / Feed Optimization checklist fields */
  profileOptimizationFields: string[];
  /** V8.6 Content Authority (CA/PCA) Calibration */
  caRubric: PlatformCaRubricProfile;
}
