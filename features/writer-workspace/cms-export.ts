import { escapeHtml, nodeMarkdown, projectDocument, safeUrl, workspace } from "./model";
import type { Project, RichNode } from "./types";
import { writerLanguageTag } from "./writer-languages";

export function cmsMetadata(project: Project) {
  return {
    title: project.metaPack.h1Title || project.projectTitle,
    metaTitle: project.metaPack.metaTitle,
    description: project.metaPack.metaDescription,
    slug: project.metaPack.urlSlug,
    canonicalUrl: safeUrl(project.metaPack.canonicalUrl),
    language: writerLanguageTag(workspace(project).language) || "en",
  };
}

/** Omit browser-local assets and keep images with portable web URLs. */
export function cmsDocument(project: Project): RichNode {
  const customImages = workspace(project).customImages;
  function portable(node: RichNode): RichNode[] {
    if (node.type === "sectionVisual") return [];
    if (node.type === "articleImage") {
      const image = customImages?.[String(node.attrs?.imageId || "")];
      const src = safeUrl(image?.src || node.attrs?.src);
      if (!src) return [];
      return [{ ...node, attrs: { src, alt: image?.alt || node.attrs?.alt, caption: image?.caption || node.attrs?.caption } }];
    }
    return [node.content ? { ...node, content: node.content.flatMap(portable) } : node];
  }
  return portable(projectDocument(project))[0];
}

export function cmsFaqs(project: Project) {
  return (project.faqs || []).flatMap(({ question, answer }) =>
    question?.trim() && answer?.trim() ? [{ question: question.trim(), answer: answer.trim() }] : [],
  );
}

export function cmsArticleMarkdown(project: Project) {
  const frontmatter = Object.entries(cmsMetadata(project))
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${JSON.stringify(value).replace(/[\u0085\u2028\u2029]/g, (character) =>
      "\\u" + character.charCodeAt(0).toString(16).padStart(4, "0"),
    )}`);
  const body = (cmsDocument(project).content || []).map(nodeMarkdown).filter(Boolean);
  const faqs = cmsFaqs(project);
  if (faqs.length) {
    body.push("## Frequently asked questions");
    for (const { question, answer } of faqs) {
      body.push(`### ${escapeHtml(question.replace(/\s+/g, " "))}`, escapeHtml(answer));
    }
  }
  return ["---", ...frontmatter, "---", "", body.join("\n\n"), ""].join("\n");
}
