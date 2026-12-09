import { accountLocalStorage } from "@/lib/auth/session-isolation";
export interface BrandVoiceProfile {
  id: string;
  name: string;
  pov: "first-person" | "second-person" | "third-person";
  sentenceRhythm: "crisp-short" | "balanced" | "editorial-long";
  avgWordsPerSentence: number;
  usesContractions: boolean;
  toneDescriptors: string[];
  avoidCliches: string[];
  promptDirective: string;
  createdAt: string;
}

const DEFAULT_AVOID_CLICHES = [
  "in today's fast-paced digital landscape",
  "delve into",
  "game-changer",
  "unlock the power of",
  "leverage synergies",
];

const STORAGE_KEY = "doitwithai.writer.brand_voices.v1";

/**
 * Pure linguistic Brand Voice DNA extractor that analyzes 1-3 writing samples
 * into a reusable prompt directive (0 LLM tokens, instant client execution).
 */
export function analyzeBrandVoiceSample(
  sampleText: string,
  profileName = "Custom Brand Voice",
): BrandVoiceProfile {
  const clean = sampleText.replace(/\s+/g, " ").trim();
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const words = clean.split(/\s+/).filter(Boolean);
  const avgWordsPerSentence =
    sentences.length > 0 ? Math.round(words.length / sentences.length) : 16;

  const sentenceRhythm: BrandVoiceProfile["sentenceRhythm"] =
    avgWordsPerSentence <= 13
      ? "crisp-short"
      : avgWordsPerSentence >= 22
        ? "editorial-long"
        : "balanced";

  const firstPersonCount = (clean.match(/\b(i|we|our|us|my)\b/gi) ?? []).length;
  const secondPersonCount = (clean.match(/\b(you|your|yours)\b/gi) ?? []).length;

  const pov: BrandVoiceProfile["pov"] =
    secondPersonCount >= firstPersonCount && secondPersonCount >= 2
      ? "second-person"
      : firstPersonCount >= 2
        ? "first-person"
        : "third-person";

  const usesContractions = /\b(don't|won't|can't|it's|you're|we're|that's|here's|isn't)\b/i.test(
    clean,
  );

  const toneDescriptors: string[] = [];
  if (sentenceRhythm === "crisp-short") toneDescriptors.push("Direct & Punchy");
  else if (sentenceRhythm === "editorial-long") toneDescriptors.push("Analytical & In-Depth");
  else toneDescriptors.push("Clear & Balanced");

  toneDescriptors.push(usesContractions ? "Conversational Peer" : "Formal & Structured");

  if (/\d+%|\$\d+|\d+x/i.test(clean)) {
    toneDescriptors.push("Evidence-Driven");
  }
  if (/\?/g.test(clean)) {
    toneDescriptors.push("Engaging & Question-Led");
  }

  const povLabel =
    pov === "second-person"
      ? "second-person ('you/your')"
      : pov === "first-person"
        ? "first-person ('we/our')"
        : "objective third-person";

  const promptDirective = [
    `Write in the "${profileName.trim() || "Custom Brand Voice"}" voice:`,
    `use ${povLabel} perspective,`,
    `${sentenceRhythm.replace("-", " ")} sentence rhythm (~${avgWordsPerSentence} words/sentence),`,
    `${usesContractions ? "natural contractions" : "no contractions"},`,
    `tone: ${toneDescriptors.join(", ")}.`,
    `Strictly avoid AI clichés: ${DEFAULT_AVOID_CLICHES.join("; ")}.`,
  ].join(" ");

  return {
    id: `voice-${Date.now().toString(36)}`,
    name: profileName.trim().slice(0, 60) || "Custom Brand Voice",
    pov,
    sentenceRhythm,
    avgWordsPerSentence,
    usesContractions,
    toneDescriptors,
    avoidCliches: [...DEFAULT_AVOID_CLICHES],
    promptDirective,
    createdAt: new Date().toISOString(),
  };
}

export function loadSavedBrandVoices(): BrandVoiceProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = accountLocalStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BrandVoiceProfile[]) : [];
  } catch {
    return [];
  }
}

export function saveBrandVoiceProfile(
  profile: BrandVoiceProfile,
): BrandVoiceProfile[] {
  const existing = loadSavedBrandVoices().filter((v) => v.id !== profile.id);
  const next = [profile, ...existing].slice(0, 12);
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  }
  return next;
}

export function deleteBrandVoiceProfile(id: string): BrandVoiceProfile[] {
  const next = loadSavedBrandVoices().filter((v) => v.id !== id);
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
