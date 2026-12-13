import { DEFAULT_FLAGSHIP_BLOG_PROJECT, createEmptyBlogProjectState, type CanonicalBlogProjectState } from "./canonical-state";
import { runFullDeterministicSeoScorecard } from "./deterministic-analyzers";

/** The three keyword-tailored flagship routes that mount the same Studio (Phase 10). */
export type BlogStudioVariant = "blog-writer" | "content-writer" | "article-writer";


export interface CreateNewBlogProjectOptions {
  /** "blank" (default) starts with an empty outline; "flagship-demo" clones DEFAULT_FLAGSHIP_BLOG_PROJECT. */
  template?: "blank" | "flagship-demo";
  variant?: BlogStudioVariant;
  partial?: Partial<CanonicalBlogProjectState>;
}


const VARIANT_PRIMARY_KEYWORD: Record<BlogStudioVariant, string> = {
  "blog-writer": "ai blog writer",
  "content-writer": "ai content writer",
  "article-writer": "ai article writer",
};


export function deepClone<T>(value: T): T {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(value);
    } catch {
      /* fall through to JSON clone */
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function generateBlogProjectId(): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `proj-${Date.now()}-${rand}`;
}


/** Recomputes the deterministic Phase 1 scorecard and stamps updatedAtIso (0 tokens, <10ms). */
export function withFreshScorecard(
  project: CanonicalBlogProjectState,
  touchTimestamp = true
): CanonicalBlogProjectState {
  const next: CanonicalBlogProjectState = {
    ...project,
    updatedAtIso: touchTimestamp ? new Date().toISOString() : project.updatedAtIso,
  };
  next.scorecard = runFullDeterministicSeoScorecard(next);
  return next;
}

/** Creates a brand-new project: either a blank outline or a clone of the flagship demo. */
export function createNewBlogProjectState(
  options: CreateNewBlogProjectOptions = {}
): CanonicalBlogProjectState {
  const { template = "blank", variant, partial } = options;
  const base = createEmptyBlogProjectState({ projectId: generateBlogProjectId() });
  const variantKeyword = variant ? VARIANT_PRIMARY_KEYWORD[variant] : undefined;

  if (template === "flagship-demo") {
    const demo = deepClone(base);
    if (variantKeyword) {
      demo.keywordCluster = {
        ...demo.keywordCluster,
        primaryKeyword: variantKeyword,
        secondaryKeywords: [
          ...Object.values(VARIANT_PRIMARY_KEYWORD).filter((k) => k !== variantKeyword),
          ...demo.keywordCluster.secondaryKeywords.filter(
            (k) => !Object.values(VARIANT_PRIMARY_KEYWORD).includes(k)
          ),
        ],
      };
    }
    return withFreshScorecard({ ...demo, ...partial, projectId: partial?.projectId ?? demo.projectId });
  }

  const blank: CanonicalBlogProjectState = {
    ...base,
    projectTitle: "Untitled Blog Project",
    activeStage: 1,
    rawUserBriefOrSourceText: "",
    customUserInstructions: "",
    keywordCluster: {
      ...base.keywordCluster,
      primaryKeyword: variantKeyword ?? "",
      secondaryKeywords: [],
      lsiEntities: [],
      questionKeywords: [],
    },
    metaPack: {
      ...base.metaPack,
      h1Title: "",
      metaTitle: "",
      metaTitlePixelWidth: 0,
      metaDescription: "",
      metaDescriptionPixelWidth: 0,
      urlSlug: "",
      canonicalUrl: "",
      aeoDirectAnswer50Words: "",
      tldrBullets: [],
      titleVariations: [],
    },
    sections: [],
    faqs: [],
    quizQuestions: [],
    internalLinks: [],
    eeatCitations: [],
    distributionPack: {
      linkedinCarouselOutline: "",
      linkedinLongFormPost: "",
      twitterThreadPosts: [],
      redditValuePost: "",
      quoraAuthorityAnswer: "",
      emailNewsletterDigest: "",
      shortVideoScript60s: "",
      utmCampaignLinks: [],
    },
    scorecard: undefined,
    signedByArchitect: base.signedByArchitect,
  };
  return withFreshScorecard({ ...blank, ...partial, projectId: partial?.projectId ?? blank.projectId });
}

/**
 * Validates & normalizes an unknown value into a CanonicalBlogProjectState.
 * Missing nested fields are back-filled from DEFAULT_FLAGSHIP_BLOG_PROJECT so older backups keep working.
 */
export function normalizeBlogProjectState(raw: unknown): CanonicalBlogProjectState {
  if (!isPlainObject(raw)) {
    throw new Error("Invalid blog project: expected a JSON object.");
  }
  if (!isPlainObject(raw.metaPack) || !isPlainObject(raw.keywordCluster) || !Array.isArray(raw.sections)) {
    throw new Error(
      "Invalid blog project: missing metaPack, keywordCluster, or sections. Is this a .blogproject.json file?"
    );
  }

  const d = DEFAULT_FLAGSHIP_BLOG_PROJECT;
  const r = raw as Partial<CanonicalBlogProjectState> & Record<string, unknown>;
  const now = new Date().toISOString();
  const stage = Number(r.activeStage);

  return {
    ...d,
    ...r,
    projectId: typeof r.projectId === "string" && r.projectId.trim() ? r.projectId : generateBlogProjectId(),
    projectTitle: typeof r.projectTitle === "string" ? r.projectTitle : "Imported Blog Project",
    createdAtIso: typeof r.createdAtIso === "string" ? r.createdAtIso : now,
    updatedAtIso: typeof r.updatedAtIso === "string" ? r.updatedAtIso : now,
    activeStage: (stage >= 1 && stage <= 6 ? stage : 1) as CanonicalBlogProjectState["activeStage"],
    keywordCluster: { ...d.keywordCluster, ...(r.keywordCluster as object) },
    metaPack: { ...d.metaPack, ...(r.metaPack as object) },
    distributionPack: isPlainObject(r.distributionPack)
      ? { ...d.distributionPack, ...(r.distributionPack as object) }
      : deepClone(d.distributionPack),
    sections: r.sections as CanonicalBlogProjectState["sections"],
    faqs: Array.isArray(r.faqs) ? r.faqs : [],
    quizQuestions: Array.isArray(r.quizQuestions) ? r.quizQuestions : [],
    internalLinks: Array.isArray(r.internalLinks) ? r.internalLinks : [],
    eeatCitations: Array.isArray(r.eeatCitations) ? r.eeatCitations : [],
  };
}
