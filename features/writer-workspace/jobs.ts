import type { BlogSectionNode } from "@/lib/blog-writer/canonical-state";
import type { Project } from "./types";
import {
  articleRevision,
  bodyOf,
  hash,
  inputRevision,
  patchWorkspace,
  refreshVisual,
  setSectionBody,
  stripDuplicateIntroParagraph,
  wordCount,
  workspace,
} from "./model";
export type SectionResponse = {
  data: { bodyMarkdown: string };
  provider?: string;
};
export const MIN_WRITTEN_SECTION_WORDS = 40;
/**
 * Counts ONLY written prose words inside a section (bodyMarkdown + subHeading bodyMarkdown),
 * excluding planned H3 heading titles (`h3Text`) so an undrafted section with 3 long H3 titles
 * (>= 40 heading words, 0 prose words) is NEVER falsely treated as already written.
 */
export function writtenSectionProseWordCount(section: BlogSectionNode): number {
  const proseParts = [
    section.bodyMarkdown || "",
    ...(section.subHeadings || []).map((h) => h.bodyMarkdown || ""),
  ];
  return wordCount(proseParts.join("\n\n"));
}
export function isSectionWritten(section: BlogSectionNode): boolean {
  return writtenSectionProseWordCount(section) > MIN_WRITTEN_SECTION_WORDS;
}
export function pendingSections(p: Project) {
  return p.sections.filter((s) => !isSectionWritten(s));
}
export function canApplyResponse(
  current: Project,
  projectId: string,
  inputHash: string,
  revision: string,
) {
  return (
    current.projectId === projectId &&
    inputRevision(current) === inputHash &&
    articleRevision(current) === revision
  );
}
/** A checkpoint is committed only after a current, validated response. Kept independent of React for interruption tests. */
export async function draftPendingSections(options: {
  limit?: number;
  get: () => Project;
  commit: (patch: (p: Project) => Project) => Project;
  save: (p: Project) => Promise<unknown>;
  request: (
    p: Project,
    section: BlogSectionNode,
    previousEnding: string,
  ) => Promise<SectionResponse>;
  signal: AbortSignal;
  active: () => boolean;
}) {
  const { get, commit, save, request, signal, active } = options,
    pid = get().projectId,
    fingerprint = inputRevision(get()),
    ids = pendingSections(get()).slice(0, options.limit).map((s) => s.id);
  for (let i = 0; i < ids.length; i++) {
    const sid = ids[i]!;
    signal.throwIfAborted();
    if (!active()) return;
    if (i > 0) {
      await new Promise((r) => setTimeout(r, 350));
      signal.throwIfAborted();
      if (!active()) return;
    }
    const p = get(),
      section = p.sections.find((s) => s.id === sid);
    if (!section || p.projectId !== pid || inputRevision(p) !== fingerprint)
      throw new Error(
        "Your brief or outline changed. Review it, then resume the remaining sections.",
      );
    if (!pendingSections(p).some((s) => s.id === sid)) continue;
    commit((now) =>
      patchWorkspace(now, { run: { ...workspace(now).run, current: sid } }),
    );
    const revision = articleRevision(get()),
      index = p.sections.findIndex((s) => s.id === sid);
    const res = await request(
      p,
      section,
      index
        ? bodyOf(p.sections[index - 1]).slice(-1000)
        : p.metaPack.aeoDirectAnswer50Words.slice(-1000),
    );
    signal.throwIfAborted();
    if (!active()) return;
    if (!canApplyResponse(get(), pid, fingerprint, revision))
      throw new Error(
        "Your draft changed while a section was being written. The response was left unapplied; resume after reviewing your edits.",
      );
    const next = commit((now) => {
      const targetSec = now.sections.find((s) => s.id === sid)!;
      const cleanBody =
        index === 0
          ? stripDuplicateIntroParagraph(
              res.data.bodyMarkdown,
              now.metaPack.aeoDirectAnswer50Words || workspace(now).quickAnswerBox || "",
            )
          : res.data.bodyMarkdown;
      let updated = setSectionBody(
        targetSec,
        cleanBody,
      );
      try {
        updated = refreshVisual(updated, now);
      } catch {
        updated = {
          ...updated,
          infographicConfig: { ...updated.infographicConfig, nodes: [] },
        };
      }
      const w = workspace(now);
      return {
        ...now,
        sections: now.sections.map((s) => (s.id === sid ? updated : s)),
        writerWorkspace: {
          ...w,
          document: undefined,
          visualRevisions: {
            ...w.visualRevisions,
            [sid]: hash(bodyOf(updated)),
          },
          run: {
            ...w.run,
            completed: [...new Set([...w.run.completed, sid])],
            provider: res.provider,
          },
        },
      };
    });
    await save(next);
  }
}
