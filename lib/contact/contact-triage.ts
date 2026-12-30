export type ContactCategory =
  | "support_billing"
  | "partnership"
  | "feedback"
  | "tool_pitch"
  | "general";

export type ContactPriority = "high" | "normal" | "low";

export interface ContactSubmissionInput {
  name: string;
  email: string;
  category?: string;
  subject?: string;
  message: string;
  sourcePage?: string;
  honeypot?: string;
  elapsedMs?: number;
}

export interface ContactTriageResult {
  valid: boolean;
  error?: string;
  silentDrop?: boolean;
  normalized: {
    name: string;
    email: string;
    category: ContactCategory;
    subject: string;
    message: string;
    sourcePage: string;
  };
  status: "new" | "spam";
  priority: ContactPriority;
  spamScore: number;
  spamReasons: string[];
}

const VALID_CATEGORIES = new Set<ContactCategory>([
  "support_billing",
  "partnership",
  "feedback",
  "tool_pitch",
  "general",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

const AUTOMATED_TOOL_PITCH_PATTERNS: Array<{ re: RegExp; weight: number; reason: string }> = [
  {
    re: /\b(?:please consider featuring|feature and review|consider listing|submit (?:our|my) (?:ai )?tool|list (?:our|my) (?:ai )?tool)\b/i,
    weight: 45,
    reason: "Automated AI directory tool pitch",
  },
  {
    re: /\btool url\s*:\s*https?:\/\//i,
    weight: 35,
    reason: "Directory submission template ('Tool URL:')",
  },
  {
    re: /\b(?:guest post|link insertion|niche edit|link exchange|backlink exchange|paid placement|sponsored post|dofollow link)\b/i,
    weight: 50,
    reason: "Cold link-building / guest-post pitch",
  },
  {
    re: /\b(?:guaranteed #?1|page 1 on google|cheap seo services|buy backlinks|telegram\s*@|whatsapp\s*\+?\d|crypto recovery|casino|gambling|viagra|cbd oil)\b/i,
    weight: 65,
    reason: "High-confidence spam phrase",
  },
  {
    re: /\b(?:dear (?:sir|madam|webmaster|doitwithai)|hi doitwithai\.tools team)\b/i,
    weight: 20,
    reason: "Generic mass-outreach salutation",
  },
];

const SUPPORT_HIGH_PRIORITY_RE =
  /\b(?:billing|refund|invoice|subscription|charge|charged|payment|creem|pro plan|agency plan|starter plan|bug|broken|error|cannot sign in|can't login|account|quota|wordpress|search console|studio)\b/i;

const PARTNERSHIP_RE =
  /\b(?:sponsor|sponsorship|affiliate|partnership|collaborat|interview|podcast|media|press|enterprise)\b/i;

export function normalizeCategory(raw: unknown): ContactCategory {
  const clean = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return VALID_CATEGORIES.has(clean as ContactCategory)
    ? (clean as ContactCategory)
    : "general";
}

export function classifyContactSubmission(
  input: ContactSubmissionInput,
): ContactTriageResult {
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 140) : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase().slice(0, 254) : "";
  const subject = typeof input.subject === "string" ? input.subject.trim().slice(0, 200) : "";
  const message = typeof input.message === "string" ? input.message.trim().slice(0, 5000) : "";
  const sourcePage =
    typeof input.sourcePage === "string" && input.sourcePage.startsWith("/")
      ? input.sourcePage.trim().slice(0, 200)
      : "/contact";
  let category = normalizeCategory(input.category);

  const emptyNormalized = { name, email, category, subject, message, sourcePage };

  // 1) Silent drop for headless bots filling hidden honeypot
  if (typeof input.honeypot === "string" && input.honeypot.trim().length > 0) {
    return {
      valid: true,
      silentDrop: true,
      normalized: emptyNormalized,
      status: "spam",
      priority: "low",
      spamScore: 100,
      spamReasons: ["Honeypot triggered"],
    };
  }

  // 2) Basic validation
  if (name.length < 2) {
    return {
      valid: false,
      error: "Please enter your name (at least 2 characters).",
      normalized: emptyNormalized,
      status: "new",
      priority: "normal",
      spamScore: 0,
      spamReasons: [],
    };
  }

  if (!EMAIL_RE.test(email)) {
    return {
      valid: false,
      error: "Please enter a valid email address.",
      normalized: emptyNormalized,
      status: "new",
      priority: "normal",
      spamScore: 0,
      spamReasons: [],
    };
  }

  if (message.length < 10) {
    return {
      valid: false,
      error: "Please write a message of at least 10 characters.",
      normalized: emptyNormalized,
      status: "new",
      priority: "normal",
      spamScore: 0,
      spamReasons: [],
    };
  }

  // 3) Impossible human fill speed (< 1.2s) -> silent drop
  if (typeof input.elapsedMs === "number" && Number.isFinite(input.elapsedMs) && input.elapsedMs >= 0 && input.elapsedMs < 1200) {
    return {
      valid: true,
      silentDrop: true,
      normalized: emptyNormalized,
      status: "spam",
      priority: "low",
      spamScore: 95,
      spamReasons: ["Submitted faster than humanly possible"],
    };
  }

  // 4) Deterministic spam & pitch classifier
  const combined = `${subject}\n${message}`;
  let spamScore = 0;
  const spamReasons: string[] = [];

  for (const rule of AUTOMATED_TOOL_PITCH_PATTERNS) {
    if (rule.re.test(combined)) {
      spamScore += rule.weight;
      spamReasons.push(rule.reason);
    }
  }

  const urls = combined.match(/https?:\/\/[^\s)]+/gi) ?? [];
  if (urls.length >= 3) {
    spamScore += 25;
    spamReasons.push(`Contains ${urls.length} external URLs`);
  }

  if (
    typeof input.elapsedMs === "number" &&
    Number.isFinite(input.elapsedMs) &&
    input.elapsedMs >= 1200 &&
    input.elapsedMs < 3000
  ) {
    spamScore += 20;
    spamReasons.push("Rapid automated submission (< 3s)");
  }

  spamScore = Math.min(100, spamScore);

  // 5) Smart category auto-refinement when sender left default "general"
  const isToolPitch =
    category === "tool_pitch" ||
    spamReasons.some((r) => r.includes("tool pitch") || r.includes("Directory submission"));

  if (isToolPitch) {
    category = "tool_pitch";
  } else if (category === "general") {
    if (SUPPORT_HIGH_PRIORITY_RE.test(combined)) {
      category = "support_billing";
    } else if (PARTNERSHIP_RE.test(combined)) {
      category = "partnership";
    }
  }

  // 6) Route high-confidence spam / automated directory pitches cleanly to Spam bucket
  const status: "new" | "spam" = spamScore >= 55 ? "spam" : "new";
  const priority: ContactPriority =
    status === "spam" || category === "tool_pitch"
      ? "low"
      : category === "support_billing" || SUPPORT_HIGH_PRIORITY_RE.test(combined)
        ? "high"
        : "normal";

  return {
    valid: true,
    normalized: {
      name,
      email,
      category,
      subject,
      message,
      sourcePage,
    },
    status,
    priority,
    spamScore,
    spamReasons,
  };
}
