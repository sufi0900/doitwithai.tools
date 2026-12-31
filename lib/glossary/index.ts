import {
  AI_STACK_LAYERS,
  CAMPAIGN_WALKTHROUGH_STEPS,
  COMPETENCY_LEVEL_META,
  DO_NOT_OVERCLAIM_RULES,
  GLOSSARY_CANONICAL_PATH,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_CHANGELOG,
  GLOSSARY_FAQS,
  GLOSSARY_LAST_VERIFIED_ISO,
  GLOSSARY_LAST_VERIFIED_LABEL,
  GLOSSARY_PDF_FILENAME,
  GLOSSARY_PDF_PATH,
  GLOSSARY_PDF_PUBLIC_FILE,
  MODEL_FAMILIES_SNAPSHOT,
  MODEL_SELECTION_FACTORS,
  MODEL_VS_AGENT_DISTINCTIONS,
  OUTLOOK_2027_TRENDS,
  PRIMARY_SOURCES,
  PROTOCOL_DISTINCTIONS,
  ROADMAP_12_WEEKS,
  SEARCH_DISCIPLINE_DISTINCTIONS,
  SKILLS_MATRIX_2027,
  WORK_SYSTEM_STAGES,
} from "./glossary-categories";
import { AI_TECH_GLOSSARY_TERMS } from "./glossary-terms-ai-tech";
import { MARKETING_GLOSSARY_TERMS } from "./glossary-terms-marketing";
import type {
  CompetencyLevel,
  GlossaryCategoryId,
  GlossaryTerm,
} from "./glossary-types";

export * from "./glossary-types";
export {
  AI_STACK_LAYERS,
  CAMPAIGN_WALKTHROUGH_STEPS,
  COMPETENCY_LEVEL_META,
  DO_NOT_OVERCLAIM_RULES,
  GLOSSARY_CANONICAL_PATH,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_CHANGELOG,
  GLOSSARY_FAQS,
  GLOSSARY_LAST_VERIFIED_ISO,
  GLOSSARY_LAST_VERIFIED_LABEL,
  GLOSSARY_PDF_FILENAME,
  GLOSSARY_PDF_PATH,
  GLOSSARY_PDF_PUBLIC_FILE,
  MODEL_FAMILIES_SNAPSHOT,
  MODEL_SELECTION_FACTORS,
  MODEL_VS_AGENT_DISTINCTIONS,
  OUTLOOK_2027_TRENDS,
  PRIMARY_SOURCES,
  PROTOCOL_DISTINCTIONS,
  ROADMAP_12_WEEKS,
  SEARCH_DISCIPLINE_DISTINCTIONS,
  SKILLS_MATRIX_2027,
  WORK_SYSTEM_STAGES,
};

export const ALL_GLOSSARY_TERMS: GlossaryTerm[] = [
  ...MARKETING_GLOSSARY_TERMS,
  ...AI_TECH_GLOSSARY_TERMS,
];

export const GLOSSARY_TERM_MAP: Record<string, GlossaryTerm> = Object.fromEntries(
  ALL_GLOSSARY_TERMS.map((item) => [item.slug, item]),
);

export const TOP_20_BEGINNER_TERMS: GlossaryTerm[] = ALL_GLOSSARY_TERMS.filter(
  (item) => item.isTop20,
);

export const GLOSSARY_BY_CATEGORY: Record<GlossaryCategoryId, GlossaryTerm[]> =
  GLOSSARY_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = ALL_GLOSSARY_TERMS.filter(
        (term) => term.category === category.id,
      );
      return acc;
    },
    {} as Record<GlossaryCategoryId, GlossaryTerm[]>,
  );

export function getGlossaryLetterKey(termLabel: string): string {
  const cleaned = termLabel.trim();
  const firstChar = cleaned.charAt(0).toUpperCase();
  if (firstChar >= "A" && firstChar <= "Z") return firstChar;
  return "#";
}

export const GLOSSARY_ALPHABET: string[] = [
  "#",
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
];

export const GLOSSARY_BY_LETTER: Record<string, GlossaryTerm[]> =
  GLOSSARY_ALPHABET.reduce(
    (acc, letter) => {
      acc[letter] = ALL_GLOSSARY_TERMS.filter(
        (item) => getGlossaryLetterKey(item.term) === letter,
      ).sort((a, b) => a.term.localeCompare(b.term));
      return acc;
    },
    {} as Record<string, GlossaryTerm[]>,
  );

export const GLOSSARY_LEVEL_COUNTS: Record<CompetencyLevel, number> = {
  essential: ALL_GLOSSARY_TERMS.filter((t) => t.level === "essential").length,
  working: ALL_GLOSSARY_TERMS.filter((t) => t.level === "working").length,
  advanced: ALL_GLOSSARY_TERMS.filter((t) => t.level === "advanced").length,
  watchlist: ALL_GLOSSARY_TERMS.filter((t) => t.level === "watchlist").length,
};

export const GLOSSARY_STATS = {
  totalTerms: ALL_GLOSSARY_TERMS.length,
  totalCategories: GLOSSARY_CATEGORIES.length,
  topBeginnerCount: TOP_20_BEGINNER_TERMS.length,
  linkedToolAndGuideCount: ALL_GLOSSARY_TERMS.filter((t) =>
    Boolean(t.internalLink),
  ).length,
  highlights2027Count: ALL_GLOSSARY_TERMS.filter((t) =>
    Boolean(t.is2027Highlight),
  ).length,
  modelFamiliesCount: MODEL_FAMILIES_SNAPSHOT.length,
};
