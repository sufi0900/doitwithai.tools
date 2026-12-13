import { draftLinkUrls, projectDocument, safeUrl, textOf, wordCount, workspace } from "./model";
import type { Project, RichNode } from "./types";

function linkKey(raw: string) {
  const url = safeUrl(raw);
  if (!url) return "";
  const parsed = new URL(url);
  parsed.hash = "";
  parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  return parsed.href;
}

function hasStructuredFormat(node: RichNode): boolean {
  const items = node.content || [];
  if (node.type === "orderedList" && items.filter((item) => textOf(item).trim()).length >= 2) return true;
  if (node.type === "table" && items.filter((row) =>
    (row.content || []).filter((cell) => textOf(cell).trim()).length >= 2,
  ).length >= 2) return true;
  return items.some(hasStructuredFormat);
}

export function writerCitationReadiness(project: Project) {
  const doc = projectDocument(project);
  const blocks = doc.content || [];
  const sectionStart = blocks.findIndex((node) => node.type === "heading" && Number(node.attrs?.level) > 1);
  const intro = sectionStart < 0 ? blocks : blocks.slice(0, sectionStart);
  const opening = intro.find((node) => ["paragraph", "blockquote"].includes(node.type) && textOf(node).trim());
  const openingWords = opening ? wordCount(textOf(opening)) : 0;
  const structured = hasStructuredFormat(doc);
  const research = workspace(project).research;
  const used = new Set([...draftLinkUrls(doc)].map(linkKey).filter(Boolean));
  const countUsed = (links: string[]) => new Set(links.map(linkKey).filter((link) => link && used.has(link))).size;
  const external = countUsed([
    ...(research?.externalLinks || []).map((item) => item.url),
    ...(research?.evidencePassages || []).map((item) => item.sourceUrl),
  ]);
  const internal = countUsed((research?.internalLinks || []).map((item) => item.url));
  const faqs = project.faqs || [];
  const readyFaqs = faqs.filter(({ question, answer }) => {
    const count = wordCount(answer || "");
    return question?.trim() && count >= 40 && count <= 80;
  }).length;
  const checks = [
    {
      id: "opening",
      label: "Direct answer near the top",
      passed: openingWords >= 35 && openingWords <= 65,
      detail: openingWords ? `${openingWords} words in the opening passage · target 35–65` : "Add a direct answer before the first section.",
    },
    {
      id: "structure",
      label: "Table or numbered steps",
      passed: structured,
      detail: structured ? "A table or numbered list is in the draft." : "Use a table or numbered steps where they help readers.",
    },
    {
      id: "sources",
      label: "Links matched to research",
      passed: external > 0 && (!research?.internalLinks?.length || internal > 0),
      detail: `${external} external · ${internal} internal research links used in the draft.`,
    },
    {
      id: "faq",
      label: "FAQ answers ready for markup",
      passed: faqs.length > 0 && readyFaqs === faqs.length,
      detail: faqs.length ? `${readyFaqs} of ${faqs.length} FAQ answers have 40–80 words.` : "Add FAQ entries with 40–80 word answers.",
    },
  ];
  return { checks, passed: checks.filter((check) => check.passed).length };
}
