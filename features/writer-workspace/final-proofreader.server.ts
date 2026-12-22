import { z } from "zod";
import { generateStudioStructured } from "@/lib/studio/studio-llm-gateway.server";
import { lintSectionMarkdown } from "./markdown-linter";

export const MAX_PROOFREADER_EDITS = 3;
export const MAX_SECTION_WORD_DELTA_RATIO = 0.15;

export const proofreaderEditSchema = z.object({
  sectionIndex: z.number().int().min(0).max(20),
  find: z.string().min(4).max(800),
  replace: z.string().min(0).max(900),
  reason: z.string().min(3).max(240),
});

export const finalProofreaderResponseSchema = z.object({
  status: z.enum(["clean", "patched"]),
  edits: z.array(proofreaderEditSchema).max(MAX_PROOFREADER_EDITS).default([]),
});

export type FinalProofreaderEdit = z.infer<typeof proofreaderEditSchema>;
export type FinalProofreaderResponse = z.infer<typeof finalProofreaderResponseSchema>;

export interface ProofreaderSectionInput {
  heading: string;
  bodyMarkdown: string;
}

export interface ProofreaderPatchReport {
  status: "clean" | "patched";
  sections: ProofreaderSectionInput[];
  appliedEdits: Array<FinalProofreaderEdit>;
  rejectedEdits: Array<{ edit: FinalProofreaderEdit; rejectionReason: string }>;
  failOpen?: boolean;
  errorMessage?: string;
}

function extractHeadings(markdown: string): string[] {
  return (markdown || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^#{1,3}\s+\S/.test(line));
}

function countWords(text: string): number {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Deterministic backend safety gate for Final Proofreader micro-patches.
 * Enforces:
 *  1. Hard cap of MAX_PROOFREADER_EDITS (3)
 *  2. Verbatim `find` match in the target section
 *  3. Strict preservation of all H1/H2/H3 Markdown headings
 *  4. < 15% word-count alteration guard per section
 *  5. Single deterministic `lintSectionMarkdown` pass on any patched section (0 LLM credits)
 */
export function applyProofreaderPatchesSafely(params: {
  sections: ProofreaderSectionInput[];
  response: FinalProofreaderResponse;
  niche?: string;
  topic?: string;
  siteHasDownloadables?: boolean;
}): ProofreaderPatchReport {
  const nextSections = params.sections.map((s) => ({ ...s }));
  const appliedEdits: FinalProofreaderEdit[] = [];
  const rejectedEdits: Array<{ edit: FinalProofreaderEdit; rejectionReason: string }> = [];

  if (params.response.status === "clean" || !params.response.edits.length) {
    return {
      status: "clean",
      sections: nextSections,
      appliedEdits,
      rejectedEdits,
    };
  }

  const touchedIndices = new Set<number>();
  const cappedEdits = params.response.edits.slice(0, MAX_PROOFREADER_EDITS);

  for (const edit of cappedEdits) {
    const target = nextSections[edit.sectionIndex];
    if (!target) {
      rejectedEdits.push({ edit, rejectionReason: "invalid_section_index" });
      continue;
    }
    if (!edit.find || edit.find === edit.replace) {
      rejectedEdits.push({ edit, rejectionReason: "noop_patch" });
      continue;
    }
    const matchIdx = target.bodyMarkdown.indexOf(edit.find);
    if (matchIdx === -1) {
      rejectedEdits.push({ edit, rejectionReason: "find_not_verbatim" });
      continue;
    }

    // Guard 0: Word-boundary splice protection — never allow a patch to slice mid-word
    // (e.g. leaving broken fragments like `deployment.ta validation tool`).
    const charBefore = matchIdx > 0 ? target.bodyMarkdown[matchIdx - 1]! : "";
    const charAfter =
      matchIdx + edit.find.length < target.bodyMarkdown.length
        ? target.bodyMarkdown[matchIdx + edit.find.length]!
        : "";
    const findStartsWord = /^[A-Za-z0-9]/.test(edit.find);
    const findEndsWord = /[A-Za-z0-9]$/.test(edit.find);
    if (
      (findStartsWord && /[A-Za-z0-9]/.test(charBefore)) ||
      (findEndsWord && /[A-Za-z0-9]/.test(charAfter))
    ) {
      rejectedEdits.push({ edit, rejectionReason: "mid_word_splice" });
      continue;
    }

    const beforeHeadings = extractHeadings(target.bodyMarkdown);
    const beforeWords = Math.max(1, countWords(target.bodyMarkdown));
    const candidateBody =
      target.bodyMarkdown.slice(0, matchIdx) +
      edit.replace +
      target.bodyMarkdown.slice(matchIdx + edit.find.length);
    const afterHeadings = extractHeadings(candidateBody);

    // Guard 1: Preserve all H1/H2/H3 headings verbatim
    if (
      beforeHeadings.length !== afterHeadings.length ||
      beforeHeadings.some((h, idx) => h !== afterHeadings[idx])
    ) {
      rejectedEdits.push({ edit, rejectionReason: "heading_modified" });
      continue;
    }

    // Guard 1b: Never allow a proofreader patch to break a Markdown table separator or unclose a code fence
    const tableSepRe = /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/gm;
    const beforeTableSeps = (target.bodyMarkdown.match(tableSepRe) || []).length;
    const afterTableSeps = (candidateBody.match(tableSepRe) || []).length;
    const afterFenceCount = (candidateBody.match(/^\s*```/gm) || []).length;
    if (afterTableSeps < beforeTableSeps || afterFenceCount % 2 === 1) {
      rejectedEdits.push({ edit, rejectionReason: "structure_broken" });
      continue;
    }

    // Guard 2: Patch must alter < 15% of the section's word count
    const afterWords = countWords(candidateBody);
    const netDeltaRatio = Math.abs(afterWords - beforeWords) / beforeWords;
    const spanDeltaRatio =
      Math.max(countWords(edit.find), countWords(edit.replace)) / beforeWords;
    if (
      netDeltaRatio >= MAX_SECTION_WORD_DELTA_RATIO ||
      spanDeltaRatio >= MAX_SECTION_WORD_DELTA_RATIO
    ) {
      rejectedEdits.push({ edit, rejectionReason: "exceeds_15pct_word_delta" });
      continue;
    }

    target.bodyMarkdown = candidateBody;
    appliedEdits.push(edit);
    touchedIndices.add(edit.sectionIndex);
  }

  // Run 0-LLM-credit deterministic linter once on each patched section,
  // explicitly protecting all existing headings from ever being unwrapped!
  for (const idx of touchedIndices) {
    const sec = nextSections[idx]!;
    const preservedHeadings = extractHeadings(sec.bodyMarkdown);
    sec.bodyMarkdown = lintSectionMarkdown(sec.bodyMarkdown, {
      niche: params.niche,
      topic: params.topic,
      isLastSection: nextSections.length >= 2 && idx === nextSections.length - 1,
      siteHasDownloadables: params.siteHasDownloadables,
      plannedSubheadings: preservedHeadings,
    }).markdown;
  }

  return {
    status: appliedEdits.length > 0 ? "patched" : "clean",
    sections: nextSections,
    appliedEdits,
    rejectedEdits,
  };
}

export interface RunFinalProofreaderParams {
  title: string;
  keyword: string;
  sections: ProofreaderSectionInput[];
  factLedgerSummary?: string;
  primaryCtaUrl?: string;
  primaryCtaLabel?: string;
  niche?: string;
  siteHasDownloadables?: boolean;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Optional injectable model runner for deterministic unit testing */
  runModel?: (args: {
    systemPrompt: string;
    userPrompt: string;
  }) => Promise<FinalProofreaderResponse>;
}

/**
 * Single-Pass Lightweight Final Proofreader (zero retry loops, fail-open).
 * Defaults to CLEAN and only emits up to 3 surgical verbatim micro-patches
 * for objective defects (factual contradictions, AI slop/broken fragments,
 * off-topic/tracking links, or unlinked closing CTA when primaryCtaUrl exists).
 */
export async function runSinglePassFinalProofreader(
  params: RunFinalProofreaderParams,
): Promise<ProofreaderPatchReport> {
  if (!params.sections.length) {
    return {
      status: "clean",
      sections: [],
      appliedEdits: [],
      rejectedEdits: [],
    };
  }

  const systemPrompt = `You are a strict, single-pass Final Proofreader auditing a completed article.
DEFAULT TO CLEAN: Returning {"status":"clean","edits":[]} is the PREFERRED outcome whenever no objective defect exists.
STRICTLY FORBIDDEN: Do NOT suggest subjective style, tone, voice, or phrasing rewrites. Do NOT alter any Markdown headings (#, ##, ###).

Emit at most ${MAX_PROOFREADER_EDITS} surgical {"sectionIndex","find","replace","reason"} patches ONLY for these objective defects:
1. Factual/entity contradiction against the supplied Fact Ledger, unresolved foreign-jurisdiction drift, or fabricated unnamed-company percentage case studies (e.g. "an e-commerce brand saw a 25% increase") not supported by the Fact Ledger.
2. Obvious AI slop ("let's delve", "it is important to note"), leaked snake_case enum tokens (e.g. "official_authority"), broken mid-sentence fragments, malformed Markdown link punctuation (e.g. stray extra ")" in "[text](url))"), or identical link lead-in phrases ("For example, you can use...") repeated 3+ times across sections.
3. Clearly off-topic internal/external link, generic SEO-hostile anchor text ("[here](...)", "[click here](...)", "[Get started today](...)"), detached standalone bare CTA link lines, or unstripped tracking URL (?utm_*, ?gclid=*).
4. Unlinked closing CTA in the final section when a verified primaryCtaUrl is provided.

Every "find" string MUST be an exact verbatim substring from that section and must alter LESS than 15% of the section's words.`;

  const userPrompt = JSON.stringify({
    title: params.title,
    keyword: params.keyword,
    ...(params.factLedgerSummary ? { factLedger: params.factLedgerSummary.slice(0, 1400) } : {}),
    ...(params.primaryCtaUrl
      ? {
          primaryCtaUrl: params.primaryCtaUrl,
          primaryCtaLabel: params.primaryCtaLabel || "Contact our team",
        }
      : {}),
    sections: params.sections.map((s, idx) => ({
      sectionIndex: idx,
      heading: s.heading,
      bodyMarkdown: s.bodyMarkdown.slice(0, 4500),
    })),
  });

  try {
    const response = params.runModel
      ? await params.runModel({ systemPrompt, userPrompt })
      : (
          await generateStudioStructured({
            schema: finalProofreaderResponseSchema,
            schemaName: "writer_final_proofreader",
            systemPrompt,
            userPrompt,
            maxOutputTokens: 1100,
            temperature: 0.1,
            timeoutMs: params.timeoutMs ?? 11_000,
            deadline: params.signal
              ? AbortSignal.any([
                  params.signal,
                  AbortSignal.timeout(params.timeoutMs ?? 12_000),
                ])
              : AbortSignal.timeout(params.timeoutMs ?? 12_000),
          })
        ).data;

    return applyProofreaderPatchesSafely({
      sections: params.sections,
      response,
      niche: params.niche,
      topic: params.keyword || params.title,
      siteHasDownloadables: params.siteHasDownloadables,
    });
  } catch (err) {
    // Fail-open cleanly: never block or delay article completion on proofreader error/timeout
    return {
      status: "clean",
      sections: params.sections.map((s) => ({ ...s })),
      appliedEdits: [],
      rejectedEdits: [],
      failOpen: true,
      errorMessage: err instanceof Error ? err.message : "proofreader_fail_open",
    };
  }
}
