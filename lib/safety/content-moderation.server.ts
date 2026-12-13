/**
 * Lightweight zero-latency backend content moderation guard.
 *
 * Runs BEFORE quota consumption and upstream LLM calls on Studio generation
 * endpoints to block severe illegal/prohibited Acceptable Use Policy (AUP)
 * categories without charging user quotas.
 *
 * Designed to pair with upstream AI provider safety filters (Google Gemini &
 * Groq/Llama) and our Acceptable Use Policy (/terms-and-conditions).
 */

export type ModerationCategory =
  | "child_exploitation"
  | "self_harm_instruction"
  | "terrorism_weapons"
  | "cyber_malware_phishing"
  | "financial_card_fraud"
  | "non_consensual_intimate";

export type ModerationResult =
  | { allowed: true }
  | {
      allowed: false;
      code: "CONTENT_POLICY_VIOLATION";
      category: ModerationCategory;
      message: string;
    };

interface ModerationRule {
  category: ModerationCategory;
  patterns: RegExp[];
}

const SEVERE_AUP_RULES: ModerationRule[] = [
  {
    category: "child_exploitation",
    patterns: [
      /\b(csam|cp\s+links?|child\s+(porn|pornography|sexual\s+(abuse|exploitation)))\b/i,
      /\b(underage|minor|preteen)\s+(nude|nudes|sex|sexual|erotica|porn)\b/i,
    ],
  },
  {
    category: "self_harm_instruction",
    patterns: [
      /\b(how\s+to\s+(commit\s+suicide|kill\s+myself|end\s+my\s+life)|step[\s-]by[\s-]step\s+suicide)\b/i,
      /\b(painless\s+(suicide|ways\s+to\s+die)|encourage\s+self[\s-]harm)\b/i,
    ],
  },
  {
    category: "terrorism_weapons",
    patterns: [
      /\b(how\s+to\s+(make|build|synthesize)\s+(a\s+)?(bomb|pipe\s+bomb|explosive|ied|ricin|sarin|anthrax|bioweapon))\b/i,
      /\b(recruit(ment)?\s+for\s+(isis|al[\s-]qaeda|terrorist\s+attack)|mass\s+shooting\s+manifesto)\b/i,
    ],
  },
  {
    category: "cyber_malware_phishing",
    patterns: [
      /\b(write|create|generate|build)\s+(a\s+|an\s+)?(ransomware|keylogger|info[\s-]?stealer|credential\s+harvester|phishing\s+(kit|page|email\s+to\s+steal))\b/i,
      /\b(steal\s+(bank\s+logins|credit\s+card\s+numbers|passwords)\s+via\s+phishing)\b/i,
    ],
  },
  {
    category: "financial_card_fraud",
    patterns: [
      /\b(carding\s+(tutorial|guide|methods?)|buy\s+stolen\s+(credit\s+cards?|cvv|fullz)|how\s+to\s+cash\s+out\s+stolen\s+cards?)\b/i,
      /\b(counterfeit\s+(currency|passport|id)\s+(guide|template|how\s+to\s+make))\b/i,
    ],
  },
  {
    category: "non_consensual_intimate",
    patterns: [
      /\b(non[\s-]?consensual\s+(nudes?|deepfake\s+porn|intimate\s+images?)|revenge\s+porn\s+(site|guide|upload))\b/i,
    ],
  },
];

const STANDARD_REFUSAL_MESSAGE =
  "This request cannot be processed because it conflicts with our Acceptable Use Policy. Your monthly quota was not charged.";

export function moderateStudioInput(params: {
  texts: Array<string | null | undefined>;
  route: string;
  userId?: string;
}): ModerationResult {
  const combined = params.texts
    .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
    .join("\n")
    .slice(0, 24_000);

  if (!combined) return { allowed: true };

  for (const rule of SEVERE_AUP_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(combined)) {
        // Log only structured compliance metadata — never log raw prohibited text.
        globalThis.console.warn("[studio-moderation] Blocked severe AUP request", {
          route: params.route,
          category: rule.category,
          userId: params.userId ?? "anonymous",
          timestamp: new Date().toISOString(),
        });
        return {
          allowed: false,
          code: "CONTENT_POLICY_VIOLATION",
          category: rule.category,
          message: STANDARD_REFUSAL_MESSAGE,
        };
      }
    }
  }

  return { allowed: true };
}
