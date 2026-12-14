import { generateBlogInfographicSvg } from "@/lib/blog-infographic-studio/canvas-renderer";
import { cmsFaqs } from "./cms-export";
import {
  defaultFeaturedBanner,
  escapeHtml,
  projectDocument,
  safeImageSrc,
  safeUrl,
  textOf,
  workspace,
} from "./model";
import type { Project, RichNode } from "./types";

export interface WordPressUploadedMedia {
  mediaId?: number;
  sourceUrl: string;
  alt: string;
  caption?: string;
}

export interface WordPressVisualUploadTask {
  key: string;
  kind: "featured" | "section" | "articleImage";
  filename: string;
  altText: string;
  caption?: string;
  svg?: string;
  dataUrl?: string;
  imageUrl?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Generates a clean 1200x630 editorial SVG hero banner ready to rasterize to PNG
 * and upload to WordPress /wp-json/wp/v2/media as featured_media.
 */
export function buildWordPressFeaturedBannerSvg(project: Project): string {
  const w = workspace(project);
  const banner = w.featuredBanner?.headline
    ? w.featuredBanner
    : defaultFeaturedBanner(project);
  const accent = /^#[0-9a-f]{3,8}$/i.test(w.brand?.color || "")
    ? w.brand.color
    : "#2563eb";
  const brandLabel = (w.studioWebsite?.brandName || w.brand?.name || "Editorial Guide").slice(0, 42);
  const badge = (banner.badge || "GUIDE").toUpperCase().slice(0, 28);
  const titleLines = wrapLines(banner.headline || project.metaPack.h1Title || project.projectTitle || "Complete Guide", 34, 3);
  const subLines = wrapLines(banner.subheadline || project.metaPack.metaDescription || "", 62, 2);

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="84" y="${250 + idx * 66}" fill="#f8fafc" font-family="Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="52" font-weight="800" letter-spacing="-0.02em">${escapeXml(line)}</text>`,
    )
    .join("");
  const subStartY = 250 + titleLines.length * 66 + 22;
  const subSvg = subLines
    .map(
      (line, idx) =>
        `<text x="84" y="${subStartY + idx * 34}" fill="#cbd5e1" font-family="Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="24" font-weight="400">${escapeXml(line)}</text>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="60%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0b1120"/>
    </linearGradient>
    <radialGradient id="glow" cx="85%" cy="18%" r="55%">
      <stop offset="0%" stop-color="${escapeXml(accent)}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${escapeXml(accent)}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="8" fill="${escapeXml(accent)}"/>
  <rect x="84" y="108" width="${Math.max(120, badge.length * 13 + 38)}" height="40" rx="20" fill="${escapeXml(accent)}" fill-opacity="0.22" stroke="${escapeXml(accent)}" stroke-opacity="0.7"/>
  <text x="104" y="134" fill="#e2e8f0" font-family="Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="0.08em">${escapeXml(badge)}</text>
  ${titleSvg}
  ${subSvg}
  <line x1="84" y1="540" x2="1116" y2="540" stroke="#334155" stroke-width="1.5"/>
  <text x="84" y="580" fill="#94a3b8" font-family="Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="20" font-weight="600">${escapeXml(brandLabel)}</text>
</svg>`;
}

/**
 * Collects all visuals in the project (featured banner + section infographics / overrides / custom images)
 * so the client can rasterize SVGs to PNG and upload them directly to WordPress Media Library.
 */
export function collectWordPressVisualTasks(project: Project): WordPressVisualUploadTask[] {
  const w = workspace(project);
  const tasks: WordPressVisualUploadTask[] = [];
  const slugBase = (project.metaPack.urlSlug || project.projectTitle || "article")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "article";

  // 1. Featured Image (AI featured image or 1200x630 editorial banner SVG)
  const featuredAi = w.featuredAiImage;
  const featuredAiSrc = featuredAi?.imageDataUrl
    ? safeImageSrc(featuredAi.imageDataUrl)
    : "";
  const banner = w.featuredBanner?.headline ? w.featuredBanner : defaultFeaturedBanner(project);
  const featuredAlt =
    featuredAi?.overlay?.altText ||
    banner.altText ||
    project.metaPack.h1Title ||
    project.projectTitle;
  if (
    featuredAiSrc &&
    featuredAiSrc.startsWith("data:image/") &&
    !featuredAiSrc.startsWith("data:image/svg")
  ) {
    tasks.push({
      key: "featured",
      kind: "featured",
      filename: `${slugBase}-featured.png`,
      altText: featuredAlt,
      dataUrl: featuredAiSrc,
    });
  } else if (featuredAiSrc && /^https?:\/\//i.test(featuredAiSrc)) {
    tasks.push({
      key: "featured",
      kind: "featured",
      filename: `${slugBase}-featured.png`,
      altText: featuredAlt,
      imageUrl: featuredAiSrc,
    });
  } else {
    tasks.push({
      key: "featured",
      kind: "featured",
      filename: `${slugBase}-featured.png`,
      altText: featuredAlt,
      svg: buildWordPressFeaturedBannerSvg(project),
    });
  }

  // 2. Walk document nodes for sectionVisual & articleImage
  const doc = projectDocument(project);
  const seenKeys = new Set<string>();
  const walk = (node: RichNode) => {
    if (node.type === "sectionVisual") {
      const sectionId = String(node.attrs?.sectionId || "");
      const key = `section:${sectionId}`;
      if (sectionId && !seenKeys.has(key)) {
        seenKeys.add(key);
        const sec = project.sections.find((s) => s.id === sectionId);
        if (sec) {
          const override = w.sectionVisualOverrides?.[sec.id];
          const overrideSrc = override?.dataUrl ? safeImageSrc(override.dataUrl) : "";
          const aiImg = w.sectionAiImages?.[sec.id];
          const aiSrc = aiImg?.imageDataUrl ? safeImageSrc(aiImg.imageDataUrl) : "";
          const altText =
            override?.altText ||
            aiImg?.overlay?.altText ||
            w.sectionAltTexts?.[sec.id]?.altText ||
            sec.infographicConfig?.altText ||
            `Visual diagram for ${sec.h2Text}`;
          if (overrideSrc && overrideSrc.startsWith("data:image/") && !overrideSrc.startsWith("data:image/svg")) {
            tasks.push({
              key,
              kind: "section",
              filename: `${slugBase}-section-${tasks.length}.png`,
              altText,
              caption: override?.caption,
              dataUrl: overrideSrc,
            });
          } else if (aiSrc && aiSrc.startsWith("data:image/") && !aiSrc.startsWith("data:image/svg")) {
            tasks.push({
              key,
              kind: "section",
              filename: `${slugBase}-section-${tasks.length}.png`,
              altText,
              dataUrl: aiSrc,
            });
          } else if (aiSrc && /^https?:\/\//i.test(aiSrc)) {
            tasks.push({
              key,
              kind: "section",
              filename: `${slugBase}-section-${tasks.length}.png`,
              altText,
              imageUrl: aiSrc,
            });
          } else if (sec.infographicConfig) {
            try {
              const svg = generateBlogInfographicSvg(sec.infographicConfig);
              if (svg) {
                tasks.push({
                  key,
                  kind: "section",
                  filename: `${slugBase}-section-${tasks.length}.png`,
                  altText,
                  svg,
                });
              }
            } catch {
              // Skip invalid SVG config
            }
          }
        }
      }
    } else if (node.type === "articleImage") {
      const imageId = String(node.attrs?.imageId || "");
      const key = `image:${imageId || tasks.length}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        const stored = imageId ? w.customImages?.[imageId] : undefined;
        const src = stored?.src || safeImageSrc(node.attrs?.src);
        if (src) {
          const altText = stored?.alt || String(node.attrs?.alt || "Article visual");
          const caption = stored?.caption || String(node.attrs?.caption || "");
          if (src.startsWith("data:image/") && !src.startsWith("data:image/svg")) {
            tasks.push({
              key,
              kind: "articleImage",
              filename: `${slugBase}-image-${tasks.length}.png`,
              altText,
              caption: caption || undefined,
              dataUrl: src,
            });
          } else if (/^https?:\/\//i.test(src)) {
            tasks.push({
              key,
              kind: "articleImage",
              filename: `${slugBase}-image-${tasks.length}.png`,
              altText,
              caption: caption || undefined,
              imageUrl: src,
            });
          }
        }
      }
    }
    for (const child of node.content || []) walk(child);
  };
  walk(doc);
  return tasks;
}

function renderInline(n: RichNode): string {
  if (n.type === "hardBreak") return "<br />";
  if (n.type === "text") {
    return (n.marks || []).reduce((acc, m) => {
      if (m.type === "bold") return `<strong>${acc}</strong>`;
      if (m.type === "italic") return `<em>${acc}</em>`;
      if (m.type === "strike") return `<s>${acc}</s>`;
      if (m.type === "code") return `<code>${acc}</code>`;
      if (m.type === "link") {
        const href = safeUrl(m.attrs?.href);
        return href ? `<a href="${escapeHtml(href)}">${acc}</a>` : acc;
      }
      return acc;
    }, escapeHtml(n.text || ""));
  }
  return (n.content || []).map(renderInline).join("");
}

function renderImageBlock(media: WordPressUploadedMedia): string {
  const attrs = media.mediaId
    ? ` {"id":${media.mediaId},"sizeSlug":"large","linkDestination":"none"}`
    : ` {"sizeSlug":"large","linkDestination":"none"}`;
  const imgClass = media.mediaId ? ` class="wp-image-${media.mediaId}"` : "";
  const captionHtml = media.caption?.trim()
    ? `<figcaption class="wp-element-caption">${escapeHtml(media.caption.trim())}</figcaption>`
    : "";
  return `<!-- wp:image${attrs} -->\n<figure class="wp-block-image size-large"><img src="${escapeHtml(media.sourceUrl)}" alt="${escapeHtml(media.alt)}"${imgClass}/>${captionHtml}</figure>\n<!-- /wp:image -->`;
}

function renderTableBlock(node: RichNode): string {
  const rows = (node.content || []).filter((r) => r.type === "tableRow");
  if (!rows.length) return "";
  const isHeaderRow = (row: RichNode) =>
    (row.content || []).length > 0 &&
    (row.content || []).every((cell) => cell.type === "tableHeader");

  const renderCells = (row: RichNode) =>
    (row.content || [])
      .map((cell) => {
        const tag = cell.type === "tableHeader" ? "th" : "td";
        const inner = (cell.content || [])
          .map((child) => (child.type === "paragraph" ? renderInline(child) : renderInline(child)))
          .join("<br />");
        return `<${tag}>${inner}</${tag}>`;
      })
      .join("");

  const headRows = isHeaderRow(rows[0]!) ? [rows[0]!] : [];
  const bodyRows = headRows.length ? rows.slice(1) : rows;
  const thead = headRows.length
    ? `<thead>${headRows.map((r) => `<tr>${renderCells(r)}</tr>`).join("")}</thead>`
    : "";
  const tbody = bodyRows.length
    ? `<tbody>${bodyRows.map((r) => `<tr>${renderCells(r)}</tr>`).join("")}</tbody>`
    : "";

  return `<!-- wp:table {"hasFixedLayout":false} -->\n<figure class="wp-block-table"><table>${thead}${tbody}</table></figure>\n<!-- /wp:table -->`;
}

function renderListItems(node: RichNode): string {
  return (node.content || [])
    .filter((item) => item.type === "listItem")
    .map((item) => {
      const parts = (item.content || []).map((child) => {
        if (child.type === "paragraph") return renderInline(child);
        if (child.type === "bulletList") return `<ul>${renderListItems(child)}</ul>`;
        if (child.type === "orderedList") return `<ol>${renderListItems(child)}</ol>`;
        return renderInline(child);
      });
      return `<!-- wp:list-item -->\n<li>${parts.join("")}</li>\n<!-- /wp:list-item -->`;
    })
    .join("\n");
}

/**
 * Serializes a Writer project into clean, native WordPress Gutenberg blocks.
 * - Strips leading H1 (WordPress post title renders the H1 — prevents Double H1).
 * - Uses uploaded Media Library URLs (never data: URIs that wp_kses_post strips).
 * - Formats tables, code blocks, quotes, lists, and FAQ accordions as native WP blocks.
 */
export function serializeWordPressGutenbergBlocks(
  project: Project,
  uploadedMedia: Record<string, WordPressUploadedMedia> = {},
): string {
  const doc = projectDocument(project);
  const w = workspace(project);
  const blocks: string[] = [];
  let strippedLeadingH1 = false;
  let articleImgIdx = 0;

  for (const node of doc.content || []) {
    if (node.type === "heading") {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level) || 2));
      if (level === 1 && !strippedLeadingH1 && blocks.length === 0) {
        strippedLeadingH1 = true;
        continue;
      }
      const safeLevel = level === 1 ? 2 : level;
      const inner = renderInline(node).trim();
      if (!inner) continue;
      blocks.push(
        `<!-- wp:heading {"level":${safeLevel}} -->\n<h${safeLevel} class="wp-block-heading">${inner}</h${safeLevel}>\n<!-- /wp:heading -->`,
      );
      continue;
    }

    if (node.type === "paragraph") {
      const inner = renderInline(node).trim();
      if (!inner) continue;
      blocks.push(`<!-- wp:paragraph -->\n<p>${inner}</p>\n<!-- /wp:paragraph -->`);
      continue;
    }

    if (node.type === "bulletList") {
      const items = renderListItems(node);
      if (!items) continue;
      blocks.push(`<!-- wp:list -->\n<ul class="wp-block-list">\n${items}\n</ul>\n<!-- /wp:list -->`);
      continue;
    }

    if (node.type === "orderedList") {
      const items = renderListItems(node);
      if (!items) continue;
      blocks.push(
        `<!-- wp:list {"ordered":true} -->\n<ol class="wp-block-list">\n${items}\n</ol>\n<!-- /wp:list -->`,
      );
      continue;
    }

    if (node.type === "blockquote") {
      const innerParagraphs = (node.content || [])
        .map((child) => {
          const txt = renderInline(child).trim();
          return txt ? `<!-- wp:paragraph -->\n<p>${txt}</p>\n<!-- /wp:paragraph -->` : "";
        })
        .filter(Boolean)
        .join("\n");
      if (!innerParagraphs) continue;
      blocks.push(
        `<!-- wp:quote -->\n<blockquote class="wp-block-quote">\n${innerParagraphs}\n</blockquote>\n<!-- /wp:quote -->`,
      );
      continue;
    }

    if (node.type === "codeBlock") {
      const rawCode = textOf(node);
      if (!rawCode.trim()) continue;
      blocks.push(
        `<!-- wp:code -->\n<pre class="wp-block-code"><code>${escapeHtml(rawCode)}</code></pre>\n<!-- /wp:code -->`,
      );
      continue;
    }

    if (node.type === "table") {
      const tbl = renderTableBlock(node);
      if (tbl) blocks.push(tbl);
      continue;
    }

    if (node.type === "sectionVisual") {
      const sectionId = String(node.attrs?.sectionId || "");
      const media = uploadedMedia[`section:${sectionId}`];
      if (media?.sourceUrl) {
        blocks.push(renderImageBlock(media));
      }
      continue;
    }

    if (node.type === "articleImage") {
      const imageId = String(node.attrs?.imageId || "");
      articleImgIdx += 1;
      const media =
        uploadedMedia[`image:${imageId}`] ||
        uploadedMedia[`image:${articleImgIdx}`];
      if (media?.sourceUrl) {
        blocks.push(renderImageBlock(media));
      } else {
        const stored = imageId ? w.customImages?.[imageId] : undefined;
        const src = stored?.src || safeImageSrc(node.attrs?.src);
        if (src && /^https?:\/\//i.test(src)) {
          blocks.push(
            renderImageBlock({
              sourceUrl: src,
              alt: stored?.alt || String(node.attrs?.alt || "Article visual"),
              caption: stored?.caption || String(node.attrs?.caption || "") || undefined,
            }),
          );
        }
      }
      continue;
    }

    const fallbackText = renderInline(node).trim();
    if (fallbackText) {
      blocks.push(`<!-- wp:paragraph -->\n<p>${fallbackText}</p>\n<!-- /wp:paragraph -->`);
    }
  }

  // Native WordPress 6.3+ Details accordion blocks for FAQs
  const faqs = cmsFaqs(project);
  if (faqs.length) {
    blocks.push(
      `<!-- wp:heading {"level":2} -->\n<h2 class="wp-block-heading">Frequently Asked Questions</h2>\n<!-- /wp:heading -->`,
    );
    for (const faq of faqs) {
      blocks.push(
        `<!-- wp:details -->\n<details class="wp-block-details"><summary>${escapeHtml(faq.question)}</summary><!-- wp:paragraph -->\n<p>${escapeHtml(faq.answer)}</p>\n<!-- /wp:paragraph --></details>\n<!-- /wp:details -->`,
      );
    }
  }

  return blocks.join("\n\n");
}
