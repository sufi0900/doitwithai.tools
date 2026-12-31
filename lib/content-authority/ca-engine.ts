/**
 * Neutral Content Authority (CA 0-100) & Bayesian Personal CA (PCA 0-100) Engine (V8.6)
 * File: lib/content-authority/ca-engine.ts
 *
 * Edge-safe, zero-LLM-cost Layer 1 deterministic core (NO `server-only` import so it
 * executes cleanly in both Cloudflare Workers and Node `tsx --test` calibration suites).
 *
 * Architectural Laws:
 *  1. Zero Self-Dealing: Unedited 1-click drafts from our own Studio cap strictly <=52/100.
 *  2. Setup vs. Per-Post Effort: Brand DNA + OAuth earns S_author (max 12-14 pts), NEVER free S_process.
 *  3. Stanford HAI ESL Fairness Guard: Zero perplexity/grammar penalties against non-native writers.
 *  4. Transparent Provenance: Honest AI visuals/polish never get falsely accused; real proof wins.
 */

import {
  getPlatformCartridge,
  type PlatformCaRubricProfile,
} from "@/lib/studio/social-agents/cartridges";

export type CaVerificationMode = "mode_a" | "mode_b1" | "mode_b2" | "mode_c";

export type CaMediaProvenanceKind =
  | "none"
  | "c2pa_hardware_verified"
  | "original_screenshot_or_chart"
  | "original_video_walkthrough"
  | "brand_vector_carousel"
  | "c2pa_ai_disclosed"
  | "unverified_or_stock";

export interface CaRubricWeights {
  evidence: number;
  media: number;
  originality: number;
  process: number;
  author: number;
}

export interface GritPreAnalysisResult {
  humanWordCount: number;
  substantiveTurns: number;
  totalTurnsParsed: number;
  strippedCodeBlocks: number;
  passesGritGate: boolean;
  rejectionReason?: string;
  extractedHumanExcerpts: string[];
}

export interface Layer2SemanticSignals {
  /** 0.0 to 1.0 calibrated by LLM judge (or deterministic fallback) */
  evidenceRatio: number;
  originalityRatio: number;
  frictionSignalCount: number; // 0..4 (failure, exact metric, UI path, visual artifact)
  claimsFirstPersonExperience: boolean;
  fabricatedMetricDetected?: boolean;
  aiPolishedGrammarRatio?: number; // 0..1 honest AI clarity polish
  proofBullets?: string[];
}

export interface CaScoringInput {
  platform: string; // 'blog' | any of 14 SocialStrategistPlatformKey
  contentFormat?: string;
  publishedText: string;
  initialAiDraft?: string;
  sourceOrigin:
    | "studio_writer"
    | "studio_social"
    | "external_grit_miner"
    | "external_paste"
    | "hybrid_studio_and_external";
  /** Human effort signals (merged across Studio interview + external Grit Miner) */
  humanWordCount?: number;
  substantiveTurns?: number;
  activeResearchMins?: number;
  activeWritingMins?: number;
  explicitEditDelta?: number; // 0..1 override when already measured
  hasSignedProvenanceToken?: boolean;
  hasVisionScreenshotProof?: boolean;
  visionScreenshotTopicMatched?: boolean;
  hasLiveTelemetrySession?: boolean;
  /** Author & Setup verification (S_author only!) */
  authorOAuthConnected?: boolean;
  authorIdentityVerified?: boolean;
  brandDnaAligned?: boolean;
  topicProfileCosine?: number; // 0..1
  /** Media proof */
  mediaProvenance?: CaMediaProvenanceKind;
  mediaCount?: number;
  carouselSlideCount?: number;
  carouselMedianWordsPerSlide?: number;
  /** Citation & Anti-gaming checks */
  brokenCitationUrlsCount?: number;
  workingPrimaryCitationsCount?: number;
  isNearDuplicateOfPriorWork?: boolean;
  macroKeystrokeAnomaly?: boolean;
  /** Optional Layer 2 semantic judge output */
  layer2?: Layer2SemanticSignals;
}

export interface CaScoreBreakdown {
  evidence: number;
  evidenceMax: number;
  media: number;
  mediaMax: number;
  originality: number;
  originalityMax: number;
  process: number;
  processMax: number;
  author: number;
  authorMax: number;
  polishDeduction: number;
  gamingPenalty: number;
  rawTotal: number;
  modeCap: number;
  finalScore: number;
}

export interface CaEvaluationResult {
  caScore: number;
  band:
    | "Thin / Commodity AI Slop"
    | "Partial Craft — Needs Concrete Proof"
    | "Strong Human Authority"
    | "Elite Expert Craft"
    | "Benchmark Masterpiece";
  verificationMode: CaVerificationMode;
  verificationTier: string;
  breakdown: CaScoreBreakdown;
  editDelta: number;
  simhash64: string;
  publishedWordCount: number;
  eslFairnessGuardApplied: boolean;
  antiSlopFlags: string[];
  antiGamingFlags: string[];
  proofBullets: string[];
  improvementTips: string[];
  proofSnippet: string;
}

export const BLOG_CA_RUBRIC: PlatformCaRubricProfile = {
  weights: { evidence: 25, media: 20, originality: 20, process: 20, author: 15 },
  pcaFormatWeight: 1.5,
  humanWordFloor: 120,
  humanWordSat: 2500,
  humanWordHalf: 600,
  turnsSat: 16,
  activeMinFloor: 12,
  activeMinOpt: 60,
  activeMinScale: 15,
  minPublishedWords: 400,
  proofSharingMode: "colophon_footer",
  proofSnippetTemplate:
    "Verified Human-Directed Research & Content Authority (CA {{CA_SCORE}}/100): {{RECEIPT_URL}}",
};

export function getCaRubricProfile(platform: string): PlatformCaRubricProfile {
  const norm = (platform || "").trim().toLowerCase();
  if (norm === "blog" || norm === "article" || norm === "website_blog") {
    return BLOG_CA_RUBRIC;
  }
  return getPlatformCartridge(norm).caRubric;
}

export function countWords(text: string): number {
  const cleaned = (text || "").replace(/https?:\/\/\S+/g, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Normalizes text for deterministic hashing and tamper detection.
 */
export function normalizeTextForHash(text: string): string {
  return (text || "")
    .normalize("NFKC")
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Pure-JS 64-bit SimHash (word 2-gram shingles) for near-duplicate repost detection ($0).
 * Returns a 16-character lowercase hex string.
 */
export function computeSimHash64(text: string): string {
  const tokens = normalizeTextForHash(text)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  if (tokens.length === 0) return "0000000000000000";

  const shingles: string[] = [];
  if (tokens.length === 1) {
    shingles.push(tokens[0]!);
  } else {
    for (let i = 0; i < tokens.length - 1; i += 1) {
      shingles.push(`${tokens[i]} ${tokens[i + 1]}`);
    }
  }

  const v = new Int32Array(64);
  const FNV_OFFSET = BigInt("0xcbf29ce484222325");
  const FNV_PRIME = BigInt("0x100000001b3");
  const MASK_64 = BigInt("0xffffffffffffffff");

  for (const s of shingles) {
    let hash = FNV_OFFSET;
    for (let i = 0; i < s.length; i += 1) {
      hash ^= BigInt(s.charCodeAt(i));
      hash = (hash * FNV_PRIME) & MASK_64;
    }
    for (let bit = 0; bit < 64; bit += 1) {
      const isSet = ((hash >> BigInt(bit)) & BigInt(1)) === BigInt(1);
      v[bit] = v[bit]! + (isSet ? 1 : -1);
    }
  }

  let fp = BigInt(0);
  for (let bit = 0; bit < 64; bit += 1) {
    if (v[bit]! >= 0) {
      fp |= BigInt(1) << BigInt(bit);
    }
  }
  return fp.toString(16).padStart(16, "0");
}

export function hammingDistance64(hexA: string, hexB: string): number {
  try {
    let x = BigInt(`0x${hexA}`) ^ BigInt(`0x${hexB}`);
    let dist = 0;
    while (x > BigInt(0)) {
      dist += Number(x & BigInt(1));
      x >>= BigInt(1);
    }
    return dist;
  } catch {
    return 64;
  }
}

/**
 * Computes normalized token edit delta (0.0 = identical copy-paste, 1.0 = completely rewritten).
 */
export function computeEditDelta(
  initialDraft: string | undefined | null,
  finalText: string,
): number {
  const init = normalizeTextForHash(initialDraft || "");
  const fin = normalizeTextForHash(finalText || "");
  if (!init) return 0.5; // No initial AI baseline -> neutral default unless native composition
  if (!fin) return 0;
  if (init === fin) return 0;

  const initTokens = init.split(/\s+/).filter(Boolean);
  const finTokens = fin.split(/\s+/).filter(Boolean);
  if (initTokens.length === 0 || finTokens.length === 0) return 1;

  // Multiset bag-of-words + bigram diff (fast, O(n), Worker-safe even on 5,000-word blogs)
  const makeCounts = (arr: string[]) => {
    const map = new Map<string, number>();
    for (let i = 0; i < arr.length; i += 1) {
      const u = arr[i]!;
      map.set(u, (map.get(u) || 0) + 1);
      if (i + 1 < arr.length) {
        const bg = `${u}_${arr[i + 1]}`;
        map.set(bg, (map.get(bg) || 0) + 1);
      }
    }
    return map;
  };

  const a = makeCounts(initTokens);
  const b = makeCounts(finTokens);
  let overlap = 0;
  let totalA = 0;
  let totalB = 0;
  a.forEach((count, key) => {
    totalA += count;
    const bCount = b.get(key) || 0;
    overlap += Math.min(count, bCount);
  });
  b.forEach((count) => {
    totalB += count;
  });

  const denom = Math.max(1, totalA + totalB - overlap);
  const similarity = overlap / denom;
  return Number(Math.max(0, Math.min(1, 1 - similarity)).toFixed(4));
}

const LOW_EFFORT_TURN_REGEX =
  /^(?:continue|go on|more|next|make it better|rewrite|rewrite this|polish|fix it|shorter|longer|try again|ok|okay|yes|sounds good|do it|generate)[\s.!?]*$/i;

/**
 * $0 Grit Pre-Analyzer (V8.4 + V8.6):
 * Strips bloated code dumps (>150 lines), parses human turns, rejects 1-turn prompts,
 * and measures authentic human prompt depth before any LLM call runs.
 */
export function preAnalyzeGritTranscript(
  rawTranscript: string,
  platform = "linkedin_personal",
): GritPreAnalysisResult {
  const rubric = getCaRubricProfile(platform);
  let strippedCodeBlocks = 0;

  // Strip fenced code blocks > 15 lines (or massive > 150-line dumps)
  const cleanedRaw = (rawTranscript || "").replace(
    /```[\s\S]*?```/g,
    (block) => {
      const lineCount = block.split("\n").length;
      if (lineCount >= 12) {
        strippedCodeBlocks += 1;
        return "\n[code block omitted]\n";
      }
      return block;
    },
  );

  // Parse structured User / Assistant turns if markers exist
  const turnMarkerRegex =
    /(?:^|\n)\s*(?:\*\*)?(User|You|Human|Me|Prompt|Q\d*|Assistant|ChatGPT|Claude|Gemini|AI|Model)(?:\*\*)?\s*:\s*/gi;

  const matches = Array.from(cleanedRaw.matchAll(turnMarkerRegex));
  const humanTurns: string[] = [];

  if (matches.length >= 2) {
    for (let i = 0; i < matches.length; i += 1) {
      const match = matches[i]!;
      const speaker = (match[1] || "").toLowerCase();
      const start = (match.index ?? 0) + match[0].length;
      const end = i + 1 < matches.length ? (matches[i + 1]!.index ?? cleanedRaw.length) : cleanedRaw.length;
      const body = cleanedRaw.slice(start, end).trim();
      const isHuman = /^(user|you|human|me|prompt|q\d*)$/i.test(speaker);
      if (isHuman && body.length > 0) {
        humanTurns.push(body);
      }
    }
  } else {
    // Fallback: paragraph-delimited human notes or interview answers
    const blocks = cleanedRaw
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter((b) => b.length > 0);
    humanTurns.push(...blocks);
  }

  let humanWordCount = 0;
  let substantiveTurns = 0;
  const extractedHumanExcerpts: string[] = [];

  for (const turn of humanTurns) {
    const noUrls = turn.replace(/https?:\/\/\S+/g, " ").trim();
    const words = countWords(noUrls);
    humanWordCount += words;
    if (words >= 15 && !LOW_EFFORT_TURN_REGEX.test(noUrls)) {
      substantiveTurns += 1;
      if (extractedHumanExcerpts.length < 6) {
        extractedHumanExcerpts.push(noUrls.slice(0, 260));
      }
    }
  }

  if (substantiveTurns <= 1) {
    return {
      humanWordCount,
      substantiveTurns,
      totalTurnsParsed: humanTurns.length,
      strippedCodeBlocks,
      passesGritGate: false,
      rejectionReason:
        "Hard 1-Turn Gate: At least 2 substantive human turns (>=15 words each) are required for Mode B1 verified effort.",
      extractedHumanExcerpts,
    };
  }

  if (humanWordCount < rubric.humanWordFloor) {
    return {
      humanWordCount,
      substantiveTurns,
      totalTurnsParsed: humanTurns.length,
      strippedCodeBlocks,
      passesGritGate: false,
      rejectionReason: `Minimum human input floor not met (${humanWordCount}/${rubric.humanWordFloor} human words required for ${platform}).`,
      extractedHumanExcerpts,
    };
  }

  return {
    humanWordCount,
    substantiveTurns,
    totalTurnsParsed: humanTurns.length,
    strippedCodeBlocks,
    passesGritGate: true,
    extractedHumanExcerpts,
  };
}

const BROETRY_OPENERS = [
  /\bunpopular opinion\s*:/i,
  /\blet that sink in\b/i,
  /\bread that again\b/i,
  /\bhere(?:'s| is) the brutal truth\b/i,
  /\bhere(?:'s| is) what it taught me about\b/i,
  /\bstop scrolling\b/i,
];

const CORPORATE_AI_FILLERS = [
  /\bin today(?:'s|’s) fast[- ]paced (?:digital )?landscape\b/i,
  /\bgame[- ]changer\b/i,
  /\bdelve into\b/i,
  /\bunlock the (?:full )?power of\b/i,
  /\bit(?:'s| is) not just [a-z\s]+,\s*it(?:'s| is)\b/i,
  /\bin the ever[- ]evolving world of\b/i,
  /\belevate your\b/i,
  /\bseamlessly integrate\b/i,
  /\bcutting[- ]edge solution\b/i,
];

const ENGAGEMENT_BAIT_PATTERNS = [
  /\bcomment\s+["']?[A-Z]{3,}["']?\s+and\s+i(?:'ll| will)\s+dm\b/i,
  /\btag\s+\d+\s+(?:friends|founders|marketers|people)\b/i,
  /\bagree\?\s*repost\b/i,
  /\bunder\s+1,?000\s+subscribers.*connect\b/i,
];

const CONCRETE_METRIC_REGEX =
  /(?:\b\d+(?:\.\d+)?\s*(?:%|x|×|ms|s|sec|mins?|hours?|hrs?|days?|weeks?|months?|k|m|mb|kb|px|sites?|pages?|posts?|urls?|clients?|users?|clicks?|impressions?)\b|\$\d[\d,.]*)/gi;

const FAILURE_OR_FRICTION_REGEX =
  /\b(broke|failed|crashed|dropped|mistake|trade[- ]?off|limitation|bug|flatlined|rejected|penalty|throttled|zero clicks|0 clicks|didn't work|did not work|caveat|downside)\b/gi;

const FIRST_PERSON_CLAIM_REGEX =
  /\b(i tested|i tried|we audited|we tested|in my experience|i built|we built|i spent|we analyzed|i ran)\b/i;

/**
 * Deterministic Layer 1 text forensics ($0) — strictly honors Stanford HAI ESL fairness guard!
 */
export function runDeterministicForensics(
  publishedText: string,
  platform: string,
): {
  publishedWordCount: number;
  concreteMetricCount: number;
  frictionWordCount: number;
  claimsFirstPerson: boolean;
  polishDeduction: number;
  antiSlopFlags: string[];
  eslFairnessGuardApplied: boolean;
} {
  const text = publishedText || "";
  const publishedWordCount = countWords(text);
  const concreteMetricCount = (text.match(CONCRETE_METRIC_REGEX) || []).length;
  const frictionWordCount = (text.match(FAILURE_OR_FRICTION_REGEX) || []).length;
  const claimsFirstPerson = FIRST_PERSON_CLAIM_REGEX.test(text);

  const antiSlopFlags: string[] = [];
  let polishDeduction = 0;

  let broetryHits = 0;
  for (const rx of BROETRY_OPENERS) {
    if (rx.test(text)) broetryHits += 1;
  }
  if (broetryHits >= 2) {
    polishDeduction += 4;
    antiSlopFlags.push(`Broetry hook cliché stack detected (${broetryHits} triggers, -4 pts).`);
  }

  let fillerHits = 0;
  for (const rx of CORPORATE_AI_FILLERS) {
    const matches = text.match(new RegExp(rx.source, "gi"));
    if (matches) fillerHits += matches.length;
  }
  const fillersPer200Words =
    publishedWordCount > 0 ? (fillerHits / publishedWordCount) * 200 : 0;
  if (fillerHits >= 3 && fillersPer200Words >= 2.0 && concreteMetricCount === 0) {
    polishDeduction += 5;
    antiSlopFlags.push(
      `Hollow AI corporate filler density (${fillerHits} cliché phrases with zero concrete metrics, -5 pts).`,
    );
  }

  for (const rx of ENGAGEMENT_BAIT_PATTERNS) {
    if (rx.test(text)) {
      polishDeduction += 4;
      antiSlopFlags.push("Engagement-bait / pod CTA detected (-4 pts).");
      break;
    }
  }

  // One-sentence-per-line LinkedIn broetry padding check
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (
    (platform.includes("linkedin") || platform === "threads") &&
    lines.length > 12 &&
    concreteMetricCount === 0
  ) {
    const shortLines = lines.filter((l) => countWords(l) < 8).length;
    if (shortLines / lines.length > 0.8) {
      polishDeduction += 2;
      antiSlopFlags.push("Artificial one-line-per-sentence padding without data (-2 pts).");
    }
  }

  polishDeduction = Math.min(15, polishDeduction);

  return {
    publishedWordCount,
    concreteMetricCount,
    frictionWordCount,
    claimsFirstPerson,
    polishDeduction,
    antiSlopFlags,
    // Always true: Layer 1 NEVER uses perplexity or grammar-perfection AI detectors
    eslFairnessGuardApplied: true,
  };
}

function logRatio(value: number, floor: number, half: number, sat: number): number {
  if (value < floor) return 0;
  const num = Math.log(1 + value / Math.max(1, half));
  const den = Math.log(1 + sat / Math.max(1, half));
  return Math.max(0, Math.min(1, den > 0 ? num / den : 0));
}

function computeEditSubScore(editDelta: number): number {
  if (editDelta < 0.08) return 0;
  if (editDelta < 0.2) {
    return 0.25 + ((editDelta - 0.08) / 0.12) * 0.35;
  }
  if (editDelta < 0.45) {
    return 0.6 + ((editDelta - 0.2) / 0.25) * 0.35;
  }
  return 1.0;
}

function classifyCaBand(score: number): CaEvaluationResult["band"] {
  if (score >= 93) return "Benchmark Masterpiece";
  if (score >= 85) return "Elite Expert Craft";
  if (score >= 70) return "Strong Human Authority";
  if (score >= 50) return "Partial Craft — Needs Concrete Proof";
  return "Thin / Commodity AI Slop";
}

/**
 * Master Neutral Content Authority (CA 0-100) Evaluator.
 * Runs identically for Studio Writer, Social Strategist, Hybrid, and External Grit Miner.
 */
export function computeContentAuthorityScore(
  input: CaScoringInput,
): CaEvaluationResult {
  const rubric = getCaRubricProfile(input.platform);
  const w = rubric.weights;
  const forensics = runDeterministicForensics(input.publishedText, input.platform);
  const simhash64 = computeSimHash64(input.publishedText);

  const editDelta =
    typeof input.explicitEditDelta === "number"
      ? Math.max(0, Math.min(1, input.explicitEditDelta))
      : input.initialAiDraft
        ? computeEditDelta(input.initialAiDraft, input.publishedText)
        : input.sourceOrigin === "external_paste"
          ? 0.5
          : 0;

  const humanWords = Math.max(0, Math.floor(input.humanWordCount || 0));
  const turns = Math.max(0, Math.floor(input.substantiveTurns || 0));
  const activeMins =
    Math.max(0, Number(input.activeResearchMins || 0)) +
    Math.max(0, Number(input.activeWritingMins || 0));

  const antiGamingFlags: string[] = [];
  const proofBullets: string[] = [...(input.layer2?.proofBullets || [])];
  const improvementTips: string[] = [];

  // 1. Determine Verification Mode & Fair Mode Cap (STRICT ZERO SELF-DEALING!)
  const isUneditedStudioOneClick =
    (input.sourceOrigin === "studio_social" || input.sourceOrigin === "studio_writer") &&
    humanWords < rubric.humanWordFloor &&
    turns <= 1 &&
    editDelta < 0.08 &&
    !input.hasSignedProvenanceToken &&
    !input.hasVisionScreenshotProof;

  let verificationMode: CaVerificationMode;
  let verificationTier: string;
  let modeCap: number;

  if (isUneditedStudioOneClick) {
    verificationMode = "mode_c";
    verificationTier = "Unverified Quick Draft";
    modeCap = 52;
  } else if (input.hasLiveTelemetrySession && turns >= 2 && humanWords >= rubric.humanWordFloor) {
    verificationMode = "mode_b2";
    verificationTier = "Process + Evidence Verified";
    modeCap = 100;
  } else if (
    (turns >= 2 && humanWords >= rubric.humanWordFloor) ||
    (input.hasSignedProvenanceToken && humanWords >= rubric.humanWordFloor)
  ) {
    verificationMode = "mode_b1";
    verificationTier =
      input.sourceOrigin === "hybrid_studio_and_external"
        ? "Human-Directed & Edited (Hybrid Verified)"
        : input.sourceOrigin === "external_grit_miner"
          ? "Human-Directed & Edited (External Grit Miner)"
          : "Human-Directed & Edited (Studio Verified)";
    modeCap = 94; // Can elevate to 100 below if backed by real original media proof
  } else if (input.hasVisionScreenshotProof && input.visionScreenshotTopicMatched) {
    verificationMode = "mode_b2";
    verificationTier = "Screenshot-Backed Effort";
    modeCap = 86;
  } else {
    verificationMode = "mode_a";
    verificationTier = "Evidence-Verified";
    modeCap = 88;
  }

  // 2. Effective pillar weights (Mode A re-normalizes unused 67% of S_process proportionally across evidence/media/originality per V8.6 Section 3.1)
  const modeARedistribute =
    verificationMode === "mode_a" ? Math.round(w.process * 0.67) : 0;
  const baseContentSum = Math.max(1, w.evidence + w.media + w.originality);
  const effW = {
    evidence:
      w.evidence +
      Math.round(modeARedistribute * (w.evidence / baseContentSum)),
    media:
      w.media + Math.round(modeARedistribute * (w.media / baseContentSum)),
    originality:
      w.originality +
      Math.round(modeARedistribute * (w.originality / baseContentSum)),
    process: verificationMode === "mode_a" ? w.process - modeARedistribute : w.process,
    author: w.author,
  };

  // Pillar 1 — S_evidence
  let evidenceRatio = input.layer2?.evidenceRatio;
  if (typeof evidenceRatio !== "number") {
    const metricScore = Math.min(1, forensics.concreteMetricCount / 3);
    const frictionScore = Math.min(1, forensics.frictionWordCount / 2);
    const citationScore = Math.min(
      1,
      (input.workingPrimaryCitationsCount || 0) / 3,
    );
    const lengthFactor =
      forensics.publishedWordCount >= rubric.minPublishedWords ? 1 : 0.65;
    evidenceRatio = Math.min(
      1,
      (0.45 * metricScore + 0.3 * frictionScore + 0.25 * citationScore + 0.18) *
        lengthFactor,
    );
  }
  const sEvidence = Math.round(effW.evidence * Math.max(0, Math.min(1, evidenceRatio)));

  // 3. Pillar 2 — S_media (Strict Provenance Differentiation)
  const prov: CaMediaProvenanceKind = input.mediaProvenance || "none";
  let sMedia = 0;
  if (prov === "c2pa_hardware_verified") {
    sMedia = Math.min(effW.media, Math.round(effW.media * 0.85) + 3);
    proofBullets.push("C2PA hardware-signed original media proof verified.");
  } else if (
    prov === "original_screenshot_or_chart" ||
    prov === "original_video_walkthrough"
  ) {
    const multiBoost = (input.mediaCount || 1) >= 2 ? 0.92 : 0.82;
    sMedia = Math.round(effW.media * multiBoost);
    proofBullets.push(
      prov === "original_video_walkthrough"
        ? "Original product/walkthrough video attached as primary visual proof."
        : "Original product screenshot or benchmark chart attached.",
    );
  } else if (prov === "brand_vector_carousel") {
    const slides = input.carouselSlideCount || 6;
    const densityOk =
      (input.carouselMedianWordsPerSlide || 32) >= 12 &&
      (input.carouselMedianWordsPerSlide || 32) <= 65;
    const craftRatio = slides >= 5 && slides <= 15 && densityOk ? 0.82 : 0.62;
    sMedia = Math.round(effW.media * craftRatio);
    proofBullets.push(`Deterministic ${slides}-slide Brand Vector Carousel verified.`);
  } else if (prov === "c2pa_ai_disclosed") {
    // Honest AI visual/video: ZERO penalty, transparently capped at editorial craft credit
    sMedia = Math.min(6, Math.round(effW.media * 0.36));
    proofBullets.push(
      "AI-assisted visual/video transparently disclosed (editorial craft credit; zero penalty).",
    );
  } else if (prov === "unverified_or_stock") {
    sMedia = Math.min(2, Math.round(effW.media * 0.14));
  } else {
    sMedia = 0;
    improvementTips.push(
      "Attach an original product screenshot, benchmark chart, or vector carousel to unlock S_media points.",
    );
  }

  // Mode B1 elevates ceiling from 94 -> 100 ONLY when paired with verified original media proof!
  if (
    verificationMode === "mode_b1" &&
    (prov === "c2pa_hardware_verified" ||
      prov === "original_screenshot_or_chart" ||
      prov === "original_video_walkthrough" ||
      prov === "brand_vector_carousel")
  ) {
    modeCap = 100;
  }

  // 4. Pillar 3 — S_originality
  let originalityRatio = input.layer2?.originalityRatio;
  if (typeof originalityRatio !== "number") {
    const frictionBoost = Math.min(0.45, forensics.frictionWordCount * 0.18);
    const metricBoost = Math.min(0.3, forensics.concreteMetricCount * 0.1);
    const editBoost = editDelta >= 0.25 ? 0.25 : editDelta * 0.6;
    originalityRatio = Math.min(1, 0.22 + frictionBoost + metricBoost + editBoost);
  }
  const sOriginality = Math.round(
    effW.originality * Math.max(0, Math.min(1, originalityRatio)),
  );

  // 5. Pillar 4 — S_process (Exact V8.6 Logarithmic Formula, $0 Cost)
  let sProcess = 0;
  if (input.macroKeystrokeAnomaly) {
    sProcess = 0;
    antiGamingFlags.push("Synthetic/macro keystroke cadence anomaly — S_process invalidated (0 pts).");
  } else if (verificationMode === "mode_c") {
    sProcess = 0;
    improvementTips.push(
      "Answer the pre-draft Authority Interview with concrete facts and edit at least 20% in your own voice to earn full S_process credit.",
    );
  } else if (verificationMode === "mode_a") {
    // Mode A (no session attached): conservative cap on remaining 33% of S_process
    const inferredRatio = Math.min(
      1,
      0.35 +
        (forensics.concreteMetricCount >= 2 ? 0.35 : 0) +
        (forensics.frictionWordCount >= 1 ? 0.3 : 0),
    );
    sProcess = Math.round(effW.process * inferredRatio);
  } else if (verificationMode === "mode_b2" && !input.hasLiveTelemetrySession) {
    // Screenshot-backed external proof (Vision topic-matched)
    const fEdit = computeEditSubScore(Math.max(editDelta, 0.25));
    sProcess = Math.round(effW.process * (0.62 + 0.18 * fEdit));
    proofBullets.push("External AI research screenshots verified for topic relevance via Vision audit.");
  } else {
    const fWords = logRatio(
      humanWords,
      rubric.humanWordFloor,
      rubric.humanWordHalf,
      rubric.humanWordSat,
    );
    const fTurns =
      turns <= 1
        ? 0
        : Math.min(1, Math.log(turns) / Math.log(Math.max(2, rubric.turnsSat)));
    const fEdit = computeEditSubScore(editDelta);
    const hasTimer = activeMins >= rubric.activeMinFloor;
    const fTime = hasTimer
      ? Math.min(
          1,
          Math.log(1 + (activeMins - rubric.activeMinFloor) / rubric.activeMinScale) /
            Math.log(
              1 +
                (rubric.activeMinOpt - rubric.activeMinFloor) /
                  rubric.activeMinScale,
            ),
        )
      : 0;

    const combined = hasTimer
      ? 0.3 * fWords + 0.25 * fTurns + 0.25 * fTime + 0.2 * fEdit
      : 0.4 * fWords + 0.35 * fTurns + 0.25 * fEdit;

    sProcess = Math.round(effW.process * Math.max(0, Math.min(1, combined)));
    if (humanWords > 0 || turns > 0) {
      proofBullets.push(
        `Verified human input: ${humanWords.toLocaleString()} words across ${turns} substantive turns (${Math.round(editDelta * 100)}% voice edit delta).`,
      );
    }
  }

  // 6. Pillar 5 — S_author (One-Time Setup Credit: OAuth + Identity + Domain-Profile Fit ONLY!)
  let authorRatio = 0;
  if (input.authorOAuthConnected) authorRatio += 0.38;
  if (input.authorIdentityVerified) authorRatio += 0.24;
  if (input.brandDnaAligned) {
    const cosine =
      typeof input.topicProfileCosine === "number"
        ? Math.max(0, Math.min(1, input.topicProfileCosine))
        : 0.78;
    authorRatio += 0.38 * (cosine >= 0.45 ? 1 : cosine / 0.45);
  }
  const sAuthor = Math.round(w.author * Math.max(0, Math.min(1, authorRatio)));

  // 7. Fair AI-Polish Deduction (Stanford HAI ESL Guard: ONLY minor transparent deduction when AI-polished)
  let polishDeduction = forensics.polishDeduction;
  const aiPolishRatio = input.layer2?.aiPolishedGrammarRatio || 0;
  if (aiPolishRatio > 0.35 && verificationMode === "mode_b1") {
    // Minor transparent 3-6 pt polish deduction so non-native experts reliably score 80-88!
    const minorPolish = Math.min(6, Math.max(3, Math.round(aiPolishRatio * 6)));
    polishDeduction = Math.min(15, polishDeduction + minorPolish);
    proofBullets.push(
      `AI clarity/grammar polish transparently noted (-${minorPolish} pts; zero non-native English penalty).`,
    );
  }

  // 8. Anti-Gaming Penalty Pool (P_gaming, up to -35 pts)
  let gamingPenalty = 0;

  // 8a. Unedited AI copy-paste (<8% edit delta on an AI draft)
  if (input.initialAiDraft && editDelta < 0.08) {
    gamingPenalty += 10;
    antiGamingFlags.push(
      `Unedited AI draft paste detected (${Math.round(editDelta * 100)}% edit delta, -10 pts).`,
    );
  }

  // 8b. Hollow First-Person Spam ("I tested..." with <2 of 4 friction signals)
  const claimsI = input.layer2?.claimsFirstPersonExperience ?? forensics.claimsFirstPerson;
  const frictionSignals =
    input.layer2?.frictionSignalCount ??
    (forensics.frictionWordCount > 0 ? 1 : 0) +
      (forensics.concreteMetricCount > 0 ? 1 : 0) +
      (prov === "original_screenshot_or_chart" ||
      prov === "c2pa_hardware_verified" ||
      prov === "original_video_walkthrough"
        ? 1
        : 0);
  if (claimsI && frictionSignals < 2) {
    gamingPenalty += 10;
    antiGamingFlags.push(
      `Hollow first-person claim ("I tested...") backed by only ${frictionSignals}/4 concrete friction signals (-10 pts).`,
    );
  }

  // 8c. Hallucinated / Broken 404 Citations
  const brokenUrls = Math.max(0, Math.floor(input.brokenCitationUrlsCount || 0));
  if (brokenUrls > 0) {
    const urlPen = Math.min(10, brokenUrls === 1 ? 10 : brokenUrls * 3 + 7);
    gamingPenalty += urlPen;
    antiGamingFlags.push(
      `Broken / hallucinated citation URL detected (${brokenUrls} dead 404 link(s), -${urlPen} pts).`,
    );
  }

  // 8d. Fabricated Metric Contradiction
  if (input.layer2?.fabricatedMetricDetected) {
    gamingPenalty += 15;
    antiGamingFlags.push(
      "Metric contradiction detected vs. linked research session (-15 pts).",
    );
  }

  // 8e. Near-duplicate repost farming
  if (input.isNearDuplicateOfPriorWork) {
    gamingPenalty += 12;
    antiGamingFlags.push(
      "Near-duplicate SimHash match with an earlier verified receipt (-12 pts; 0 PCA weight).",
    );
  }

  gamingPenalty = Math.min(35, gamingPenalty);

  // 9. Final Clamped Score
  const rawTotal =
    sEvidence + sMedia + sOriginality + sProcess + sAuthor - polishDeduction - gamingPenalty;
  const finalScore = Math.max(0, Math.min(modeCap, Math.round(rawTotal)));

  if (finalScore < 80 && improvementTips.length === 0) {
    if (sEvidence < w.evidence * 0.7) {
      improvementTips.push("Add 1–2 concrete numbers, dates, or specific failure/trade-off details.");
    }
    if (editDelta < 0.25) {
      improvementTips.push("Rewrite key hooks and examples in your own voice (target >=25% edit delta).");
    }
  }

  const proofSnippet = rubric.proofSnippetTemplate
    .replace("{{CA_SCORE}}", String(finalScore))
    .replace("{{RECEIPT_URL}}", "https://doitwithai.tools/ca/r/[receipt]");

  return {
    caScore: finalScore,
    band: classifyCaBand(finalScore),
    verificationMode,
    verificationTier,
    breakdown: {
      evidence: sEvidence,
      evidenceMax: effW.evidence,
      media: sMedia,
      mediaMax: effW.media,
      originality: sOriginality,
      originalityMax: effW.originality,
      process: sProcess,
      processMax: effW.process,
      author: sAuthor,
      authorMax: effW.author,
      polishDeduction,
      gamingPenalty,
      rawTotal,
      modeCap,
      finalScore,
    },
    editDelta,
    simhash64,
    publishedWordCount: forensics.publishedWordCount,
    eslFairnessGuardApplied: forensics.eslFairnessGuardApplied,
    antiSlopFlags: forensics.antiSlopFlags,
    antiGamingFlags,
    proofBullets,
    improvementTips,
    proofSnippet,
  };
}

export interface CaReceiptSummaryItem {
  platform: string;
  caScore: number;
  createdAt: string;
  effortMinutes: number;
  humanWords: number;
  isDuplicate?: boolean;
}

export interface PlatformPcaSummary {
  platform: string;
  pcaScore: number;
  isProvisional: boolean;
  worksCount: number;
  avgCa: number;
  hoursTotal: number;
  humanWordsTotal: number;
  lastVerifiedAt: string;
}

export interface DailyEffortBucket {
  date: string; // YYYY-MM-DD
  works: number;
  avgCa: number;
  effortMins: number;
  humanWords: number;
  platforms: string[];
}

export interface BayesianPcaRollup {
  pcaScore: number;
  isProvisional: boolean;
  verifiedWorksCount: number;
  verifiedHoursTotal: number;
  verifiedHumanWordsTotal: number;
  effortStreakDays: number;
  platformBreakdown: Record<string, PlatformPcaSummary>;
  dailyEffort: Record<string, DailyEffortBucket>;
}

/**
 * Computes Bayesian Confidence-Weighted PCA (0-100), Per-Platform PCA, and the
 * 2027-2028 Daily Creative Effort Rollup + Active Streak Days.
 */
export function computeBayesianPcaRollup(
  receipts: CaReceiptSummaryItem[],
  nowMs = Date.now(),
): BayesianPcaRollup {
  const C0 = 62;
  const M_GLOBAL = 5;
  const M_PLATFORM = 3;

  const eligible = receipts.filter((r) => !r.isDuplicate);
  let weightedSum = 0;
  let weightTotal = 0;
  let totalMins = 0;
  let totalHumanWords = 0;

  const perPlatformBuckets = new Map<
    string,
    {
      weightedSum: number;
      weightTotal: number;
      caSum: number;
      count: number;
      mins: number;
      words: number;
      lastAt: string;
    }
  >();

  const dailyBuckets = new Map<
    string,
    { works: number; caSum: number; effortMins: number; humanWords: number; platforms: Set<string> }
  >();

  for (const r of eligible) {
    const rubric = getCaRubricProfile(r.platform);
    const createdMs = Date.parse(r.createdAt) || nowMs;
    const ageDays = Math.max(0, (nowMs - createdMs) / 86_400_000);
    const recencyWeight =
      ageDays <= 180 ? 1.0 : ageDays >= 365 ? 0.6 : 1.0 - ((ageDays - 180) / 185) * 0.4;
    const wi = rubric.pcaFormatWeight * recencyWeight;

    weightedSum += wi * r.caScore;
    weightTotal += wi;
    totalMins += Math.max(0, r.effortMinutes || 0);
    totalHumanWords += Math.max(0, r.humanWords || 0);

    // Per-platform rollup
    const pKey = (r.platform || "blog").toLowerCase();
    const pb = perPlatformBuckets.get(pKey) || {
      weightedSum: 0,
      weightTotal: 0,
      caSum: 0,
      count: 0,
      mins: 0,
      words: 0,
      lastAt: r.createdAt,
    };
    pb.weightedSum += wi * r.caScore;
    pb.weightTotal += wi;
    pb.caSum += r.caScore;
    pb.count += 1;
    pb.mins += Math.max(0, r.effortMinutes || 0);
    pb.words += Math.max(0, r.humanWords || 0);
    if (r.createdAt > pb.lastAt) pb.lastAt = r.createdAt;
    perPlatformBuckets.set(pKey, pb);

    // Daily effort rollup (YYYY-MM-DD UTC)
    const dayKey = new Date(createdMs).toISOString().slice(0, 10);
    const db = dailyBuckets.get(dayKey) || {
      works: 0,
      caSum: 0,
      effortMins: 0,
      humanWords: 0,
      platforms: new Set<string>(),
    };
    db.works += 1;
    db.caSum += r.caScore;
    db.effortMins += Math.max(0, r.effortMinutes || 0);
    db.humanWords += Math.max(0, r.humanWords || 0);
    db.platforms.add(pKey);
    dailyBuckets.set(dayKey, db);
  }

  const pcaScore =
    eligible.length === 0
      ? C0
      : Math.round((M_GLOBAL * C0 + weightedSum) / (M_GLOBAL + weightTotal));

  const platformBreakdown: Record<string, PlatformPcaSummary> = {};
  perPlatformBuckets.forEach((pb, pKey) => {
    platformBreakdown[pKey] = {
      platform: pKey,
      pcaScore: Math.round((M_PLATFORM * C0 + pb.weightedSum) / (M_PLATFORM + pb.weightTotal)),
      isProvisional: pb.count < 3,
      worksCount: pb.count,
      avgCa: Math.round(pb.caSum / Math.max(1, pb.count)),
      hoursTotal: Number((pb.mins / 60).toFixed(2)),
      humanWordsTotal: pb.words,
      lastVerifiedAt: pb.lastAt,
    };
  });

  const dailyEffort: Record<string, DailyEffortBucket> = {};
  dailyBuckets.forEach((db, dayKey) => {
    dailyEffort[dayKey] = {
      date: dayKey,
      works: db.works,
      avgCa: Math.round(db.caSum / Math.max(1, db.works)),
      effortMins: Number(db.effortMins.toFixed(1)),
      humanWords: db.humanWords,
      platforms: Array.from(db.platforms),
    };
  });

  // Compute consecutive-day effort streak ending today or yesterday
  let effortStreakDays = 0;
  const todayUtc = new Date(nowMs);
  todayUtc.setUTCHours(0, 0, 0, 0);
  const todayKey = todayUtc.toISOString().slice(0, 10);
  const yesterdayKey = new Date(todayUtc.getTime() - 86_400_000).toISOString().slice(0, 10);
  let cursorMs = dailyBuckets.has(todayKey)
    ? todayUtc.getTime()
    : dailyBuckets.has(yesterdayKey)
      ? todayUtc.getTime() - 86_400_000
      : 0;

  while (cursorMs > 0) {
    const key = new Date(cursorMs).toISOString().slice(0, 10);
    if (!dailyBuckets.has(key)) break;
    effortStreakDays += 1;
    cursorMs -= 86_400_000;
  }

  return {
    pcaScore,
    isProvisional: eligible.length < 5,
    verifiedWorksCount: eligible.length,
    verifiedHoursTotal: Number((totalMins / 60).toFixed(2)),
    verifiedHumanWordsTotal: totalHumanWords,
    effortStreakDays,
    platformBreakdown,
    dailyEffort,
  };
}
