import type { AuthorAuthorityProfile } from "@/lib/studio/types";
import { projectDocument, workspace } from "./model";
import type { Project, RichNode, WriterHumanEdge } from "./types";

export interface AuthoritySignalCheck {
  id: "author" | "insight" | "visual" | "human_edit";
  label: string;
  passed: boolean;
  detail: string;
}

function docHasImageNode(node: RichNode): boolean {
  if (node.type === "image" || node.type === "figure") return true;
  return (node.content || []).some(docHasImageNode);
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
  const hasTake = Boolean((params.humanEdge?.personalTake || "").trim().length >= 12);
  const hasProof = Boolean((params.humanEdge?.realProofNote || "").trim().length >= 6);

  let score = 55;
  if (hasAuthor) score += 10;
  if (hasTake) score += 15;
  if (hasProof) score += 8;
  return {
    score: Math.min(92, score),
    humanBacked: hasAuthor || hasTake || hasProof,
  };
}

export function buildHumanEdgeBriefAddendum(params: {
  authorProfile?: AuthorAuthorityProfile;
  humanEdge?: WriterHumanEdge;
}): string {
  const lines: string[] = [];
  const ap = params.authorProfile;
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
  if (params.humanEdge?.personalTake?.trim()) {
    lines.push(
      `First-Hand Insight & Real Take (ground the article in this): ${params.humanEdge.personalTake.trim()}`,
    );
  }
  if (params.humanEdge?.realProofNote?.trim()) {
    lines.push(
      `Original Proof / Real Data / Example (cite authentically): ${params.humanEdge.realProofNote.trim()}`,
    );
  }
  return lines.join("\n");
}

export function writerAuthoritySignals(project: Project): {
  checks: AuthoritySignalCheck[];
  passed: number;
  total: number;
} {
  const w = workspace(project);
  const ap = w.studioWebsite?.authorAuthorityProfile;
  const authorAttached = Boolean(
    project.authorName?.trim() ||
      ap?.authorName?.trim() ||
      ap?.experienceAngle?.trim(),
  );

  const hasPersonalTake = Boolean((w.humanEdge?.personalTake || "").trim().length >= 12);
  const hasRealProof = Boolean((w.humanEdge?.realProofNote || "").trim().length >= 6);
  const insightInjected = Boolean(
    hasPersonalTake ||
      hasRealProof ||
      w.research?.briefContract?.firstHandExperienceProvided,
  );

  const customVisualCount =
    Object.keys(w.customImages || {}).length +
    Object.keys(w.sectionVisualOverrides || {}).length +
    Object.keys(w.sectionAiImages || {}).length +
    (w.featuredAiImage ? 1 : 0);
  const visualAdded = customVisualCount > 0 || docHasImageNode(projectDocument(project));

  const editCount = w.humanEdge?.humanEditCount || 0;
  const editDelta = w.humanEdge?.humanEditWordsDelta || 0;
  const postGenRefined = Boolean(
    project.updatedAtIso &&
      w.research?.fetchedAt &&
      Date.parse(project.updatedAtIso) - Date.parse(w.research.fetchedAt) >= 90_000,
  );
  const humanEdited = editCount >= 3 || editDelta >= 15 || postGenRefined;

  const checks: AuthoritySignalCheck[] = [
    {
      id: "author",
      label: "Author identity attached",
      passed: authorAttached,
      detail: authorAttached
        ? [project.authorName?.trim() || ap?.authorName, ap?.authorRole]
            .filter(Boolean)
            .join(" · ") || "Author profile connected to this draft."
        : "Add your Author Authority Profile in Overview or Onboarding.",
    },
    {
      id: "insight",
      label: "First-hand insight injected",
      passed: insightInjected,
      detail: insightInjected
        ? "Personal experience or original proof grounded in the brief."
        : "Add a real takeaway or example in Human Edge before drafting.",
    },
    {
      id: "visual",
      label: "Original visual or proof added",
      passed: visualAdded,
      detail: visualAdded
        ? "Custom visual, screenshot, or section infographic present."
        : "Add a real screenshot or Infographic Studio visual to back claims.",
    },
    {
      id: "human_edit",
      label: "Human edit & voice pass",
      passed: humanEdited,
      detail: humanEdited
        ? editCount > 0
          ? `Refined directly in editor (${editCount} edit passes).`
          : "Draft refined after generation inside the editor."
        : "Refine a few sentences in your own voice inside the editor.",
    },
  ];

  return {
    checks,
    passed: checks.filter((c) => c.passed).length,
    total: checks.length,
  };
}
