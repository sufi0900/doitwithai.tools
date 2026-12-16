import { stripTrackingParams } from "@/lib/studio/url-hygiene";
import type { ArticleFactLedger, ResearchLinkItem } from "./types";

/**
 * Universal YMYL (Your Money or Your Life) compliance detector.
 * Zero niche hardcoding to any single country or vendor — detects universal
 * regulated domains (legal/migration, medical/health, finance/tax, safety/compliance)
 * and produces a clean, non-intrusive disclaimer rule.
 */
export function detectYmylCompliance(text: string): {
  isYmylRegulated: boolean;
  ymylCategory: ArticleFactLedger["ymylCategory"];
  ymylDisclaimerRule?: string;
} {
  const sample = (text || "").toLowerCase();

  if (
    /\b(visa|immigration|migration|citizenship|asylum|deportation|work permit|residency|subclass|sponsor(?:ship)?|legal advice|statute|litigation|contract law|court|attorney|solicitor|tribunal|patent|trademark|gdpr|ccpa|compliance law)\b/i.test(
      sample,
    )
  ) {
    return {
      isYmylRegulated: true,
      ymylCategory: "legal-migration",
      ymylDisclaimerRule:
        "Include a brief, non-intrusive editorial note clarifying that rules, eligibility thresholds, and processing timelines change frequently and readers should verify current requirements with the official government authority or a licensed legal/migration professional.",
    };
  }

  if (
    /\b(medical|clinical|diagnosis|symptom|treatment|dosage|medication|prescription|surgery|therapy|mental health|disease|vaccine|nutrition disorder|pregnancy|pediatric|cardiology|oncology|fda|tga|who guidelines)\b/i.test(
      sample,
    )
  ) {
    return {
      isYmylRegulated: true,
      ymylCategory: "medical-health",
      ymylDisclaimerRule:
        "Include a brief, non-intrusive editorial note clarifying that this content is for educational purposes only and is not a substitute for personalized medical advice, diagnosis, or treatment from a qualified healthcare professional.",
    };
  }

  if (
    /\b(tax(?:ation)?|income tax|capital gains|irs|ato|hmrc|mortgage|loan|refinanc|investing|investment|stock market|retirement|pension|superannuation|401k|insurance|bankruptcy|credit score|estate planning|fiduciary|financial advice|accounting audit)\b/i.test(
      sample,
    )
  ) {
    return {
      isYmylRegulated: true,
      ymylCategory: "finance-tax",
      ymylDisclaimerRule:
        "Include a brief, non-intrusive editorial note clarifying that figures, rates, and tax rules vary by jurisdiction and individual circumstances, and readers should consult a licensed financial advisor or tax professional before acting.",
    };
  }

  if (
    /\b(electrical wiring|structural engineering|hazardous material|osha|fire safety|food safety|cybersecurity incident|data breach response|aviation safety)\b/i.test(
      sample,
    )
  ) {
    return {
      isYmylRegulated: true,
      ymylCategory: "safety-compliance",
      ymylDisclaimerRule:
        "Include a brief, non-intrusive note reminding readers to follow applicable local safety codes, manufacturer instructions, and certified professional standards.",
    };
  }

  return {
    isYmylRegulated: false,
    ymylCategory: "none",
  };
}

export function buildCanonicalSlug(raw: string): string {
  return (raw || "article")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}

const GENERIC_ACRONYM_EXCLUSIONS = new Set([
  "THE", "AND", "FOR", "WITH", "FROM", "THIS", "THAT", "YOUR", "INTO",
  "HTML", "HTTP", "HTTPS", "URL", "WWW", "PDF", "CSV", "JSON", "FAQ", "FAQS",
  "H1", "H2", "H3", "CTA", "SEO", "AEO", "GEO", "DIY", "USA", "UK",
]);

/**
 * Extracts a compact, deterministic Shared Article Fact & Entity Ledger from
 * live research sources and brief context (0 extra LLM tokens).
 * Injected into outline, every section draft, FAQ enrichment, visual briefs,
 * and social packs so facts, numbers, and entity names stay 100% consistent.
 */
export function buildArticleFactLedger(params: {
  topic: string;
  primaryKeyword: string;
  brief?: string;
  groundedSummary?: string;
  authoritySources?: ResearchLinkItem[];
  webResearchSources?: ResearchLinkItem[];
  lsiEntities?: string[];
  currentYear?: number;
}): ArticleFactLedger {
  const currentYear = params.currentYear ?? new Date().getUTCFullYear();
  const canonicalSlug = buildCanonicalSlug(params.primaryKeyword || params.topic);
  const combinedContext = [
    params.topic,
    params.primaryKeyword,
    (params.brief || "").slice(0, 1200),
    (params.groundedSummary || "").slice(0, 1800),
  ]
    .filter(Boolean)
    .join(" ");

  const ymyl = detectYmylCompliance(combinedContext);

  const verifiedFacts: ArticleFactLedger["verifiedFacts"] = [];
  const seenFacts = new Set<string>();

  const addFact = (fact: string, sourceTitle?: string, sourceUrl?: string) => {
    const clean = fact.replace(/\s+/g, " ").trim();
    if (clean.length < 28 || clean.length > 260) return;
    const key = clean.toLowerCase().slice(0, 75);
    if (seenFacts.has(key)) return;
    seenFacts.add(key);
    const numMatch = clean.match(
      /(?:\$|€|£|AUD|USD|CAD|GBP)?\s?\d[\d,.]*(?:\s?(?:%|days?|weeks?|months?|years?|points?|hours?|mg|km|ms|px|words?|score|band))?/i,
    );
    verifiedFacts.push({
      fact: clean,
      ...(numMatch?.[0] ? { value: numMatch[0].trim() } : {}),
      ...(sourceTitle ? { sourceTitle: sourceTitle.slice(0, 120) } : {}),
      ...(sourceUrl ? { sourceUrl: stripTrackingParams(sourceUrl) } : {}),
    });
  };

  // Harvest factual/numeric sentences from authority & web research snippets first
  const allSources = [
    ...(params.authoritySources || []),
    ...(params.webResearchSources || []),
  ];
  for (const src of allSources) {
    if (verifiedFacts.length >= 8) break;
    const snippet = (src.snippet || "").trim();
    if (!snippet || snippet.startsWith("Live grounded search reference")) continue;
    const sentences = snippet
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 30);
    for (const sentence of sentences) {
      if (verifiedFacts.length >= 8) break;
      if (/\d|must|require|official|threshold|minimum|maximum|policy|standard/i.test(sentence)) {
        addFact(sentence, src.title, src.url);
      }
    }
  }

  // Supplement from groundedSummary bullet/fact lines
  if (params.groundedSummary && verifiedFacts.length < 10) {
    const lines = params.groundedSummary
      .split(/\n+/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
      .filter((l) => l.length >= 32 && l.length <= 240);
    for (const line of lines) {
      if (verifiedFacts.length >= 10) break;
      if (/^(Direct SERP Highlight|People Also Ask|Search Synthesis):/i.test(line)) continue;
      if (/\d|official|require|standard|guideline|benchmark|update/i.test(line)) {
        addFact(line, "Live Web Grounding");
      }
    }
  }

  // Extract official acronyms & proper entities universally (e.g. "Full Name (ACRONYM)")
  const officialEntities: ArticleFactLedger["officialEntities"] = [];
  const seenEntities = new Set<string>();
  const addEntity = (name: string, acronym?: string) => {
    const cleanName = name.replace(/\s+/g, " ").trim();
    const cleanAcronym = acronym?.trim().toUpperCase();
    const key = (cleanAcronym || cleanName).toLowerCase();
    if (!key || seenEntities.has(key)) return;
    if (cleanAcronym && GENERIC_ACRONYM_EXCLUSIONS.has(cleanAcronym)) return;
    seenEntities.add(key);
    officialEntities.push({
      name: cleanName.slice(0, 90),
      ...(cleanAcronym ? { acronym: cleanAcronym } : {}),
    });
  };

  // Pattern 1: "Official Entity Name (ACRONYM)"
  const parenRegex = /\b([A-Z][A-Za-z0-9&'-]+(?:\s+[A-Z][A-Za-z0-9&'-]+){1,5})\s*\(([A-Z][A-Z0-9]{1,9})\)/g;
  for (const m of combinedContext.matchAll(parenRegex)) {
    if (officialEntities.length >= 10) break;
    addEntity(m[1]!, m[2]!);
  }

  // Pattern 2: Standalone uppercase acronyms (2-8 chars) observed in brief/topic
  const acronymRegex = /\b([A-Z]{2,8}(?:-\d+)?)\b/g;
  for (const m of `${params.topic} ${params.primaryKeyword} ${(params.brief || "").slice(0, 500)}`.matchAll(
    acronymRegex,
  )) {
    if (officialEntities.length >= 12) break;
    const acr = m[1]!;
    if (!GENERIC_ACRONYM_EXCLUSIONS.has(acr) && !/^\d+$/.test(acr)) {
      addEntity(acr, acr);
    }
  }

  // Pattern 3: Key LSI entities from research
  for (const ent of (params.lsiEntities || []).slice(0, 5)) {
    if (officialEntities.length >= 14) break;
    if (ent.trim().length >= 3) addEntity(ent.trim());
  }

  return {
    currentYear,
    canonicalSlug,
    verifiedFacts: verifiedFacts.slice(0, 10),
    officialEntities: officialEntities.slice(0, 12),
    isYmylRegulated: ymyl.isYmylRegulated,
    ymylCategory: ymyl.ymylCategory,
    ...(ymyl.ymylDisclaimerRule ? { ymylDisclaimerRule: ymyl.ymylDisclaimerRule } : {}),
    extractedAt: new Date().toISOString(),
  };
}

/**
 * Formats the Shared Article Fact Ledger into a compact prompt block (< 1,400 chars)
 * for injection into outline, section drafts, FAQ enrichment, visuals, and social packs.
 */
export function formatFactLedgerForPrompt(ledger?: ArticleFactLedger | null): string {
  if (!ledger) return "";
  const lines: string[] = [
    `SHARED ARTICLE FACT & ENTITY LEDGER (Canonical Year: ${ledger.currentYear} | Slug: ${ledger.canonicalSlug}):`,
  ];
  if (ledger.officialEntities.length > 0) {
    const entList = ledger.officialEntities
      .slice(0, 10)
      .map((e) => (e.acronym && e.acronym !== e.name ? `${e.name} (${e.acronym})` : e.name))
      .join(", ");
    lines.push(`- Canonical Entities & Acronyms (use consistently across all sections, FAQs & visuals): ${entList}`);
  }
  if (ledger.verifiedFacts.length > 0) {
    lines.push("- Verified Facts & Thresholds (do NOT contradict or revert to older years):");
    for (const item of ledger.verifiedFacts.slice(0, 6)) {
      const srcTag = item.sourceTitle ? ` [${item.sourceTitle}]` : "";
      lines.push(`  * ${item.fact}${srcTag}`);
    }
  }
  if (ledger.isYmylRegulated && ledger.ymylDisclaimerRule) {
    lines.push(`- YMYL Compliance (${ledger.ymylCategory}): ${ledger.ymylDisclaimerRule}`);
  }
  return lines.join("\n").slice(0, 1600);
}

/**
 * Returns a clean, non-intrusive YMYL qualifier note suitable for automatic inclusion
 * at the end of regulated articles when the draft does not already contain one.
 */
export function buildYmylQualifierNote(ledger?: ArticleFactLedger | null): string {
  if (!ledger?.isYmylRegulated) return "";
  switch (ledger.ymylCategory) {
    case "legal-migration":
      return `> **Editorial Note (${ledger.currentYear}):** Eligibility criteria, fees, and processing standards can change without notice. Always verify current requirements directly with the relevant official government authority or a licensed legal/migration professional before submitting an application.`;
    case "medical-health":
      return `> **Editorial Note (${ledger.currentYear}):** This guide is for general educational purposes and does not constitute medical advice, diagnosis, or treatment. Consult a qualified healthcare professional for guidance tailored to your health needs.`;
    case "finance-tax":
      return `> **Editorial Note (${ledger.currentYear}):** Financial regulations, tax thresholds, and rates vary by jurisdiction and individual circumstances. Consult a licensed financial advisor or qualified tax professional before making financial decisions.`;
    case "safety-compliance":
      return `> **Editorial Note (${ledger.currentYear}):** Always follow applicable local safety codes, manufacturer specifications, and certified professional standards when implementing these procedures.`;
    default:
      return "";
  }
}
