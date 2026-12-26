import type { AuthorAuthorityProfile } from "@/lib/studio/types";
import { draftLinkUrls, projectDocument, workspace } from "./model";
import type { Project, WriterHumanEdge } from "./types";

export interface AuthoritySignalCheck {
  id: "experience" | "expertise" | "authoritativeness" | "trustworthiness";
  pillar: "Experience" | "Expertise" | "Authoritativeness" | "Trustworthiness";
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  detail: string;
}

/**
 * Extracts explicit competitor domains mentioned in a natural-language Author Prompt
 * (e.g. "analyze ahrefs.com as a competitor" or "compare against https://semrush.com").
 */
export function extractCompetitorDomainsFromPrompt(text: string): string[] {
  if (!text?.trim()) return [];
  const matches = text.match(
    /(?:https?:\/\/)?(?:www\.)?([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|io|ai|org|net|co|dev|app|tools|uk|ca|au|de|in))\b/gi,
  );
  if (!matches) return [];
  const blocked = new Set([
    "example.com",
    "yourdomain.com",
    "yoursite.com",
    "google.com",
    "chatgpt.com",
  ]);
  const out: string[] = [];
  for (const raw of matches) {
    const clean = raw
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split(/[/?#]/)[0]
      .trim();
    if (clean && !blocked.has(clean) && !out.includes(clean)) {
      out.push(clean);
    }
    if (out.length >= 5) break;
  }
  return out;
}

export function estimatePreFlightAuthorityScore(params: {
  authorProfile?: AuthorAuthorityProfile;
  authorName?: string;
  humanEdge?: WriterHumanEdge;
}): { score: number; humanBacked: boolean } {
  const hasAuthor = Boolean(
    params.authorName?.trim() ||
      params.authorProfile?.authorName?.trim() ||
      params.authorProfile?.experienceAngle?.trim(),
  );
  const hasTake = Boolean((params.humanEdge?.personalTake || "").trim().length >= 8);
  const hasProof = Boolean((params.humanEdge?.realProofNote || "").trim().length >= 5);
  const answeredInterviewCount = (params.humanEdge?.interviewQuestions || []).filter(
    (q) => (q.answer || "").trim().length >= 8,
  ).length;
  const attachmentCount = (params.humanEdge?.articleAttachments || []).length;
  const matchedVaultCount = Math.max(0, params.humanEdge?.matchedVaultCount || 0);

  let score = 55;
  if (hasAuthor) score += 9;
  if (hasTake) score += 14;
  if (hasProof) score += 7;
  if (answeredInterviewCount > 0) score += Math.min(18, answeredInterviewCount * 7);
  if (attachmentCount > 0) score += 6;
  if (matchedVaultCount > 0) score += 6;

  return {
    score: Math.min(98, score),
    humanBacked:
      hasAuthor ||
      hasTake ||
      hasProof ||
      answeredInterviewCount > 0 ||
      attachmentCount > 0 ||
      matchedVaultCount > 0,
  };
}

export function buildHumanEdgeBriefAddendum(params: {
  authorProfile?: AuthorAuthorityProfile;
  humanEdge?: WriterHumanEdge;
}): string {
  const lines: string[] = [];
  const ap = params.authorProfile;
  if (params.humanEdge?.personalTake?.trim()) {
    lines.push(
      `[USER PRIORITY DIRECTIVES — READ & OBEY FIRST (may be written in user's native language; apply all structural, hook, competitor, and content instructions while writing the final article in the requested output language)]: ${params.humanEdge.personalTake.trim()}`,
    );
  }
  const answeredInterview = (params.humanEdge?.interviewQuestions || []).filter(
    (q) => (q.answer || "").trim().length >= 5,
  );
  if (answeredInterview.length > 0) {
    lines.push(
      `[EXPERT 60-SECOND INTERVIEW INSIGHTS — WEAVE THESE AUTHENTIC FIRST-HAND EXPERIENCES & NUMBERS NATURALLY INTO RELEVANT SECTIONS WITHOUT INVENTING EXTRA METRICS]:`,
    );
    for (const q of answeredInterview.slice(0, 5)) {
      lines.push(`- ${q.label} (${q.question}): ${(q.answer || "").trim().slice(0, 420)}`);
    }
  }
  if (params.humanEdge?.realProofNote?.trim()) {
    lines.push(
      `Original Proof / Real Data / Example (cite authentically without inventing extra stats): ${params.humanEdge.realProofNote.trim()}`,
    );
  }
  const attachments = (params.humanEdge?.articleAttachments || []).slice(0, 5);
  if (attachments.length > 0) {
    lines.push(`[PER-ARTICLE ATTACHED PROOF & CONTEXT]:`);
    for (const att of attachments) {
      if (att.kind === "instruction" && att.textContent?.trim()) {
        lines.push(`- Article Rule (${att.title}): ${att.textContent.trim().slice(0, 500)}`);
      } else if (att.kind === "image" && (att.imageUrl || att.imageCaption || att.textContent)) {
        const placementNote =
          att.allowImagePlacement && att.imageUrl
            ? ` [Place inline when relevant using exact markdown: ![${att.imageAltText || att.title}](${att.imageUrl})]`
            : "";
        lines.push(
          `- Visual Proof (${att.title}): ${(att.imageCaption || att.textContent || att.imageAltText || "").slice(0, 320)}${placementNote}`,
        );
      } else if (att.textContent?.trim()) {
        lines.push(
          `- ${att.kind.toUpperCase()} (${att.title}): ${att.textContent.trim().slice(0, 850)}`,
        );
      } else if (att.sourceUrl?.trim()) {
        lines.push(
          `- Reference ${att.kind.toUpperCase()} (${att.title}): ${att.sourceUrl.trim()}${att.allowUrlCitation ? " [citation approved by user]" : " [background reference only, do not link]"}`,
        );
      }
    }
  }
  if (ap?.authorName || ap?.authorRole) {
    lines.push(
      `Author Byline & Role: ${[ap.authorName, ap.authorRole].filter(Boolean).join(" — ")}`,
    );
  }
  if (ap?.experienceAngle) {
    lines.push(`Author First-Hand Experience Angle: ${ap.experienceAngle}`);
  }
  if (ap?.voiceStance) {
    lines.push(`Preferred Editorial Stance: ${ap.voiceStance}`);
  }
  return lines.join("\n");
}

/**
 * Universal 4-Pillar Google E-E-A-T & Human Polish Engine (10 points max).
 * - Fits every article niche & format (never requires screenshots).
 * - Uses flat, anti-gaming post-draft review detection (zero LLM cost).
 */
export function writerAuthoritySignals(project: Project): {
  checks: AuthoritySignalCheck[];
  passed: number;
  total: number;
  eeatScore: number;
  maxEeatScore: number;
  humanReviewed: boolean;
  activitySummary: string;
} {
  const w = workspace(project);
  const ap = w.studioWebsite?.authorAuthorityProfile;
  const doc = projectDocument(project);
  const usedLinks = [...draftLinkUrls(doc)];

  // 1. Experience (+3 pts): Author Directives / 60-Sec Interview / Knowledge Vault / Human Edge
  const hasPersonalTake = Boolean((w.humanEdge?.personalTake || "").trim().length >= 8);
  const hasRealProof = Boolean((w.humanEdge?.realProofNote || "").trim().length >= 5);
  const hasInterviewAnswers = (w.humanEdge?.interviewQuestions || []).some(
    (q) => (q.answer || "").trim().length >= 8,
  );
  const hasVaultOrAttachment =
    (w.humanEdge?.articleAttachments?.length || 0) > 0 ||
    (w.research?.vaultEvidenceChunks?.length || 0) > 0;
  const experienceMet = Boolean(
    hasPersonalTake ||
      hasRealProof ||
      hasInterviewAnswers ||
      hasVaultOrAttachment ||
      w.research?.briefContract?.firstHandExperienceProvided,
  );

  // 2. Expertise (+2 pts): Author Authority Profile attached (Onboarding / Brand DNA / byline)
  const expertiseMet = Boolean(
    project.authorName?.trim() ||
      ap?.authorName?.trim() ||
      ap?.experienceAngle?.trim(),
  );

  // 3. Authoritativeness (+2 pts): Live SERP / Competitor benchmarking OR contextual internal/external links
  const liveResearched =
    w.research?.researchMode === "live-google-grounding" ||
    w.research?.researchMode === "live-serp-api" ||
    Boolean(w.research?.competitorBenchmarks?.analyzedPages?.length);
  const hasAuthoritativeLinks =
    usedLinks.length > 0 ||
    (w.research?.externalLinks?.length || 0) > 0 ||
    (project.internalLinks?.length || 0) > 0;
  const authoritativenessMet = Boolean(liveResearched || hasAuthoritativeLinks);

  // 4. Trustworthiness (+3 pts): Grounded citations/verification + Flat Human-Reviewed Checkmark
  const activities: string[] = [];
  if ((w.humanEdge?.humanEditCount || 0) >= 2 || (w.humanEdge?.humanEditWordsDelta || 0) >= 10) {
    activities.push("Edited draft");
  }
  const postGenRefined = Boolean(
    project.updatedAtIso &&
      w.research?.fetchedAt &&
      Date.parse(project.updatedAtIso) - Date.parse(w.research.fetchedAt) >= 75_000,
  );
  if (postGenRefined && activities.length === 0) {
    activities.push("Refined after drafting");
  }
  if (Boolean(w.research?.competitorBenchmarks?.analyzedPages?.length)) {
    activities.push("Benchmarked competitors");
  }
  if (Boolean(project.metaPack?.metaTitle?.trim() && project.metaPack?.metaDescription?.trim())) {
    activities.push("Verified SEO metadata");
  }
  if ((project.faqs?.length || 0) > 0) {
    activities.push("Reviewed FAQs");
  }
  const hasCustomVisual =
    Object.keys(w.customImages || {}).length > 0 ||
    Object.keys(w.sectionVisualOverrides || {}).length > 0 ||
    Object.keys(w.sectionAiImages || {}).length > 0 ||
    Boolean(w.featuredAiImage);
  if (hasCustomVisual) {
    activities.push("Customized visuals");
  }

  const humanReviewed = Boolean(
    (w.humanEdge?.humanEditCount || 0) >= 2 ||
      (w.humanEdge?.humanEditWordsDelta || 0) >= 10 ||
      postGenRefined ||
      hasCustomVisual,
  );
  const verificationPassed =
    w.verificationLog?.verificationStatus === "passed" ||
    w.verificationLog?.verificationStatus === "passed-with-repairs";
  const trustworthinessMet = Boolean(humanReviewed || verificationPassed);
  const trustPoints =
    humanReviewed && (verificationPassed || usedLinks.length > 0)
      ? 3
      : humanReviewed || verificationPassed
        ? 2
        : 0;

  const checks: AuthoritySignalCheck[] = [
    {
      id: "experience",
      pillar: "Experience",
      label: "Experience · First-hand input",
      passed: experienceMet,
      points: experienceMet ? 3 : 0,
      maxPoints: 3,
      detail: experienceMet
        ? "Author directives, real insights, or original proof grounded in brief."
        : "Add your own take, examples, or instructions in Author Prompt.",
    },
    {
      id: "expertise",
      pillar: "Expertise",
      label: "Expertise · Author identity",
      passed: expertiseMet,
      points: expertiseMet ? 2 : 0,
      maxPoints: 2,
      detail: expertiseMet
        ? [project.authorName?.trim() || ap?.authorName, ap?.authorRole]
            .filter(Boolean)
            .join(" · ") || "Author Authority Profile connected."
        : "Add your Author Profile in Onboarding or Overview Brand DNA.",
    },
    {
      id: "authoritativeness",
      pillar: "Authoritativeness",
      label: "Authoritativeness · Links & SERP",
      passed: authoritativenessMet,
      points: authoritativenessMet ? 2 : 0,
      maxPoints: 2,
      detail: authoritativenessMet
        ? liveResearched
          ? "Backed by live SERP research & contextual internal/external links."
          : "Contextual internal & authoritative external links linked."
        : "Connect sitemap links or run live competitor benchmarking.",
    },
    {
      id: "trustworthiness",
      pillar: "Trustworthiness",
      label: "Trustworthiness · Human-reviewed",
      passed: trustworthinessMet,
      points: trustPoints,
      maxPoints: 3,
      detail: humanReviewed
        ? `Human-Reviewed ✓ (${activities.slice(0, 3).join(" · ") || "Active editorial review"})`
        : verificationPassed
          ? "Citations verified · make a quick human polish pass to earn full trust points."
          : "Refine text, meta, FAQs, or visuals so it isn't 1-click AI output.",
    },
  ];

  const eeatScore = checks.reduce((sum, item) => sum + item.points, 0);

  return {
    checks,
    passed: checks.filter((c) => c.passed).length,
    total: checks.length,
    eeatScore,
    maxEeatScore: 10,
    humanReviewed,
    activitySummary: activities.slice(0, 3).join(" · "),
  };
}
