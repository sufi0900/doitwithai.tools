export type GlossaryCategoryId =
  | "strategy-business"
  | "seo-fundamentals"
  | "ai-search-aeo-geo"
  | "content-ux-cro"
  | "social-video-email"
  | "paid-economics"
  | "analytics-measurement"
  | "ai-llm-foundations"
  | "chatbots-rag-agents"
  | "apis-web-builder"
  | "privacy-governance";

export type CompetencyLevel =
  | "essential"
  | "working"
  | "advanced"
  | "watchlist";

export type TermOrigin = "official" | "practitioner" | "standard" | "legacy";

export interface GlossaryInternalLink {
  label: string;
  href: string;
  kind: "tool" | "guide" | "hub" | "study" | "prompt" | "studio";
}

export interface GlossaryTerm {
  slug: string;
  term: string;
  fullForm: string;
  category: GlossaryCategoryId;
  level: CompetencyLevel;
  termOrigin?: TermOrigin;
  meaning: string;
  whyItMatters: string;
  practicalStep?: string;
  relatedSlugs?: string[];
  internalLink?: GlossaryInternalLink;
  isTop20?: boolean;
  is2027Highlight?: boolean;
}

export interface GlossaryCategoryMeta {
  id: GlossaryCategoryId;
  order: number;
  shortTitle: string;
  title: string;
  pillarGroup: "marketing-search" | "growth-analytics" | "ai-builder";
  summary: string;
  coreQuestion: string;
  editorialNote?: string;
}

export interface WorkSystemStage {
  stage: string;
  coreQuestions: string;
  keyAreas: string;
}

export interface ModelFamilySnapshot {
  provider: string;
  family: string;
  models: string;
  marketerTakeaway: string;
  statusNote: string;
  deployment: "Hosted API" | "Hosted + Open-Weight" | "Open-Weight + Cloud";
}

export interface ModelSelectionFactor {
  factor: string;
  question: string;
}

export interface AiStackLayer {
  step: number;
  layer: string;
  explanation: string;
  example: string;
}

export interface ComparisonRow {
  concept: string;
  mentalModel: string;
  role: string;
  status?: string;
}

export interface SkillLadderRow {
  area: string;
  beginner: string;
  workingAdvanced: string;
}

export interface RoadmapMilestone {
  period: string;
  title: string;
  priority: string;
  deliverable: string;
}

export interface Trend2027Item {
  trend: string;
  confidence: "High" | "Medium-High" | "Medium" | "Watchlist";
  whyItMatters: string;
  practicalResponse: string;
}

export interface GlossaryFaq {
  question: string;
  answer: string;
}

export interface GlossarySourceRef {
  id: string;
  publisher: string;
  title: string;
  url: string;
  note: string;
}

export interface GlossaryChangelogItem {
  version: string;
  date: string;
  summary: string;
}
