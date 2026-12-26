"use client";
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import JSZip from "jszip";
import { serializeBlogProjectToJson } from "@/lib/blog-writer/project-storage-db";
import { resolveCanonicalAndSlug } from "@/lib/blog-writer/technical-seo-compiler";
import {
  buildInfographicScene,
  generateBlogInfographicSvg,
} from "@/lib/blog-infographic-studio/canvas-renderer";
import { buildSocialInfographicConfigFromProject } from "@/lib/studio/social-infographic-bridge";
import {
  buildNewsletter,
  newsletterHtml,
  buildVideoScript,
  videoScriptTxt,
  buildLinkedinCarousel,
  buildRasterCarouselPdf,
  articleToEpub,
} from "@/features/article-conversion/formats";
import { articlePdf, loadFonts } from "@/features/article-conversion/pdf";
import { articleDocx, docxMime } from "@/features/article-conversion/docx";
import { prepareVisualSvg } from "@/features/tool-ui/svgExport";
import { defaults } from "@/features/article-conversion/model";
import { cmsArticleMarkdown, cmsDocument, cmsFaqs, cmsMetadata } from "./cms-export";
import { SOCIAL_VISUAL_REGISTRY } from "./adapters/socialVisualRegistry";
import type { Project, SocialOverride, RichNode } from "./types";
import {
  buildArticleSchemaJsonLd,
  projectDocument,
  articleModel,
  articleMarkdown,
  articleRevision,
  workspace,
  escapeHtml,
  safeUrl,
  safeImageSrc,
  textOf,
  bodyOf,
  hash,
} from "./model";
export const CHANNELS = [
  "Facebook",
  "Instagram",
  "LinkedIn",
  "X",
  "Pinterest",
  "Threads",
  "Reddit",
  "Quora",
  "YouTube",
  "TikTok",
] as const;
export type Channel = (typeof CHANNELS)[number];
export const sizes: Record<Channel, [number, number]> = {
  Facebook: [SOCIAL_VISUAL_REGISTRY.Facebook.width, SOCIAL_VISUAL_REGISTRY.Facebook.height],
  Instagram: [SOCIAL_VISUAL_REGISTRY.Instagram.width, SOCIAL_VISUAL_REGISTRY.Instagram.height],
  LinkedIn: [SOCIAL_VISUAL_REGISTRY.LinkedIn.width, SOCIAL_VISUAL_REGISTRY.LinkedIn.height],
  X: [SOCIAL_VISUAL_REGISTRY.X.width, SOCIAL_VISUAL_REGISTRY.X.height],
  Pinterest: [SOCIAL_VISUAL_REGISTRY.Pinterest.width, SOCIAL_VISUAL_REGISTRY.Pinterest.height],
  Threads: [SOCIAL_VISUAL_REGISTRY.Threads.width, SOCIAL_VISUAL_REGISTRY.Threads.height],
  Reddit: [SOCIAL_VISUAL_REGISTRY.Reddit.width, SOCIAL_VISUAL_REGISTRY.Reddit.height],
  Quora: [SOCIAL_VISUAL_REGISTRY.Quora.width, SOCIAL_VISUAL_REGISTRY.Quora.height],
  YouTube: [SOCIAL_VISUAL_REGISTRY.YouTube.width, SOCIAL_VISUAL_REGISTRY.YouTube.height],
  TikTok: [SOCIAL_VISUAL_REGISTRY.TikTok.width, SOCIAL_VISUAL_REGISTRY.TikTok.height],
};
const plain = (s: string | null | undefined) =>
  String(s || "")
    .replace(/\*\*|__|`|#{1,6}\s*/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
export const short = (s: string | null | undefined, n: number) => {
  const v = String(s || "");
  return v.length <= n ? v : v.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
};
/** Source-derived excerpts, with no canned claims about teams, rankings or results. */
export function storyExcerpts(p: Project) {
  const a = articleModel(p),
    prose = (a.blocks || [])
      .filter(
        (b) =>
          b.kind === "paragraph" || b.kind === "quote" || b.kind === "list",
      )
      .map((b) => plain(b.text))
      .filter(Boolean);
  const lead = plain(p.metaPack?.aeoDirectAnswer50Words) || prose[0] || a.title;
  const points = (p.sections || [])
    .filter(
      (s) =>
        (s.bodyMarkdown || "").trim() ||
        (s.subHeadings || []).some((h) => (h.bodyMarkdown || "").trim()),
    )
    .map((s) => ({
      heading: s.h2Text || "",
      text: plain(
        (s.subHeadings || []).find((h) => (h.bodyMarkdown || "").trim())?.bodyMarkdown ||
          s.bodyMarkdown,
      ),
    }))
    .filter((s) => s.text);
  return { a, lead, points };
}
export function ensureValidConversionArticle(
  a: ReturnType<typeof articleModel>,
  p: Project,
) {
  const safeTitle =
    a.title.trim() ||
    p.metaPack?.h1Title?.trim() ||
    p.metaPack?.metaTitle?.trim() ||
    p.projectTitle?.trim() ||
    p.keywordCluster?.primaryKeyword?.trim() ||
    "Untitled Article";
  const normalizedTableCells = (cells: string[][] | undefined) => {
    const cleanRows = (cells || [])
      .slice(0, 100)
      .map((row) =>
        (Array.isArray(row) ? row : [])
          .slice(0, 8)
          .map((cell) => String(cell ?? "").trim().slice(0, 800)),
      )
      .filter((row) => row.length > 0 && row.some(Boolean));
    return cleanRows;
  };
  const sanitizedBlocks = a.blocks
    .map((b) => {
      if (b.kind === "table") {
        const cleanCells = normalizedTableCells(b.cells);
        if (!cleanCells.length) return null;
        return { ...b, cells: cleanCells };
      }
      const cappedText = b.text.length > 11000 ? b.text.slice(0, 11000) : b.text;
      const cappedLinks = b.links?.filter(
        (l) => l.start >= 0 && l.end > l.start && l.end <= cappedText.length,
      );
      return {
        ...b,
        text: cappedText,
        ...(cappedLinks?.length ? { links: cappedLinks } : {}),
      };
    })
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const hasText = sanitizedBlocks.some(
    (b) =>
      b.kind !== "image" &&
      (b.text.trim() || b.cells?.some((r) => r.some((c) => c.trim()))),
  );
  const fallbackBody =
    plain(p.metaPack?.aeoDirectAnswer50Words || "") ||
    plain(p.metaPack?.metaDescription || "") ||
    plain(p.rawUserBriefOrSourceText || "") ||
    `Key takeaways and implementation guide for ${safeTitle}.`;
  const candidateBlocks = (
    hasText
      ? sanitizedBlocks
      : [
          ...sanitizedBlocks,
          { id: "fallback-intro", kind: "paragraph" as const, text: fallbackBody },
        ]
  ).slice(0, 280);

  // Enforce validate()'s 80,000 total character ceiling without dropping early headings/prose
  const normalizedBlocks: typeof candidateBlocks = [];
  let charBudget = 76_000;
  for (const block of candidateBlocks) {
    const blockLen = block.text.length + (block.cells?.flat().join("").length || 0);
    if (charBudget <= 0 && block.kind !== "image") break;
    if (blockLen <= charBudget || block.kind === "image") {
      normalizedBlocks.push(block);
      charBudget -= blockLen;
    } else if (block.kind !== "table" && charBudget > 120) {
      const slicedText = block.text.slice(0, charBudget);
      normalizedBlocks.push({
        ...block,
        text: slicedText,
        links: block.links?.filter((l) => l.end <= slicedText.length),
      });
      charBudget = 0;
      break;
    }
  }

  return {
    ...a,
    title: safeTitle.slice(0, 280),
    byline: a.byline.slice(0, 280),
    published: a.published.slice(0, 90),
    blocks: normalizedBlocks,
  };
}
export function stripMarkdownForSocial(raw: string): string {
  return (raw || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*\|.*\|\s*$/gm, " ")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/_([^_\n]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*>\s*/gm, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\uFE0F]/gu, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function completeSentenceSlice(raw: string, maxLen: number): string {
  const clean = stripMarkdownForSocial(raw).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sub = clean.slice(0, maxLen);
  const lastPeriod = Math.max(sub.lastIndexOf(". "), sub.lastIndexOf("! "), sub.lastIndexOf("? "));
  if (lastPeriod >= Math.floor(maxLen * 0.45)) {
    return sub.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = sub.lastIndexOf(" ");
  const trimmed = (lastSpace > 20 ? sub.slice(0, lastSpace) : sub)
    .replace(/[,;:\-—&]+$/, "")
    .trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export function socialDrafts(p: Project) {
  const { a, lead: rawLead, points: rawPoints } = storyExcerpts(p),
    safeA = ensureValidConversionArticle(a, p),
    revision = articleRevision(p);
  if (!a.blocks.some((b) => b.kind !== "heading" && b.text.trim())) return [];
  const { canonicalUrl } = resolveCanonicalAndSlug(p);
  const resolvedSource = safeUrl(a.source) || canonicalUrl;
  const cleanTitle = stripMarkdownForSocial(a.title);
  const lead = completeSentenceSlice(rawLead || cleanTitle, 280);
  const points = rawPoints.map((pt) => ({
    heading: stripMarkdownForSocial(pt.heading),
    text: completeSentenceSlice(pt.text, 190),
  }));
  const link = resolvedSource ? `\n\nRead the full guide: ${resolvedSource}` : "";

  const linkedInPost = [
    `${cleanTitle}`,
    lead,
    "Key takeaways from our breakdown:",
    ...points.slice(0, 3).map((s) => `- ${s.heading}: ${completeSentenceSlice(s.text, 140)}`),
    "What is the biggest bottleneck you run into here?",
  ]
    .filter(Boolean)
    .join("\n\n") + link;

  // Strict <= 280 char enforcement for X single posts (accounts accurately for URL length)
  const includeUrlInX = Boolean(resolvedSource && resolvedSource.length <= 160);
  const xSingleLimit = includeUrlInX
    ? Math.max(40, 279 - resolvedSource.length)
    : 278;
  const xSingleCore = completeSentenceSlice(`${cleanTitle} — ${lead}`, xSingleLimit);
  const xSinglePost = includeUrlInX
    ? `${xSingleCore}\n${resolvedSource}`.slice(0, 280)
    : xSingleCore.slice(0, 280);

  const xThreadPosts = [
    completeSentenceSlice(cleanTitle, 240),
    completeSentenceSlice(lead, 240),
    ...points.slice(0, 4).map((s) => completeSentenceSlice(`${s.heading}: ${s.text}`, 240)),
    ...(resolvedSource ? [`Full breakdown: ${resolvedSource}`] : []),
  ]
    .map((t, i, all) => `${i + 1}/${all.length} ${t}`)
    .join("\n\n");

  const pinterestCaption = [
    cleanTitle,
    completeSentenceSlice(
      `${lead} Save this visual guide covering ${points.slice(0, 3).map((s) => s.heading).join(", ")}.`,
      380,
    ),
    ...(resolvedSource ? [`Full guide: ${resolvedSource}`] : []),
  ]
    .filter(Boolean)
    .join("\n\n");

  const redditPost = [
    `TL;DR on ${cleanTitle}`,
    lead,
    ...points.slice(0, 3).map((s, i) => `${i + 1}. ${s.heading} — ${completeSentenceSlice(s.text, 160)}`),
    "Curious how others here handle this in practice—what worked or tripped you up?",
  ]
    .filter(Boolean)
    .join("\n\n");

  const quoraAnswer = [
    `Short answer: ${completeSentenceSlice(lead, 220)}`,
    "Here is how it breaks down step by step:",
    ...points.slice(0, 3).map((s, i) => `${i + 1}. ${s.heading}: ${completeSentenceSlice(s.text, 170)}`),
    ...(resolvedSource ? [`For the full reference checklist, see: ${resolvedSource}`] : []),
  ]
    .filter(Boolean)
    .join("\n\n");

  const instagramCaption = [
    `${cleanTitle} (save this for later)`,
    lead,
    ...points.slice(0, 3).map((s, i) => `${i + 1}) ${s.heading} — ${completeSentenceSlice(s.text, 120)}`),
    "Which step do you want broken down next? Drop a comment below.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const facebookPost = [
    `Many people overlook the details behind ${cleanTitle.toLowerCase()}.`,
    lead,
    ...points.slice(0, 2).map((s) => `- ${s.heading}: ${completeSentenceSlice(s.text, 150)}`),
    "Have you run into any of these pitfalls recently?",
  ]
    .filter(Boolean)
    .join("\n\n") + link;

  const threadsPost = completeSentenceSlice(
    `${cleanTitle}: ${lead} Biggest lesson — ${points[0]?.heading || "focus on the fundamentals first"}. What would you add?`,
    450,
  );

  const tiktokScript = [
    `[0-3s Hook] Stop guessing on ${cleanTitle}. Here is what actually matters.`,
    ...points.slice(0, 3).map(
      (s, i) => `[Beat ${i + 1}] ${s.heading}: ${completeSentenceSlice(s.text, 110)}`,
    ),
    `[Closing Loop] Save this checklist and share it with someone who needs it today.`,
  ].join("\n\n");

  const takeaways =
    [
      cleanTitle,
      ...points
        .slice(0, 4)
        .map((s, i) => `${i + 1}. ${s.heading}\n${completeSentenceSlice(s.text, 190)}`),
    ].join("\n\n") + link;

  return CHANNELS.map((channel) => {
    const w = workspace(p);
    const selected = w.social[channel] || {},
      video = (mode: "shorts" | "youtube") => {
        try {
          return stripMarkdownForSocial(
            videoScriptTxt(
              safeA,
              buildVideoScript(
                safeA,
                mode,
                140,
                1,
                resolvedSource
                  ? `Read the full guide: ${resolvedSource}`
                  : "Thanks for watching.",
              ),
            ),
          );
        } catch {
          return takeaways;
        }
      };

    const variants =
      channel === "YouTube"
        ? [
            ...(w.videoScripts?.youtubeLong
              ? [{ label: "YouTube chapter outline", content: stripMarkdownForSocial(w.videoScripts.youtubeLong) }]
              : []),
            { label: "Long-form script", content: video("youtube") },
            ...(w.videoScripts?.shortForm
              ? [{ label: "YouTube Shorts script", content: stripMarkdownForSocial(w.videoScripts.shortForm) }]
              : [{ label: "YouTube Shorts script", content: video("shorts") }]),
          ]
        : channel === "TikTok"
          ? [
              { label: "30–45s TikTok Script", content: tiktokScript },
              ...(w.videoScripts?.shortForm
                ? [{ label: "AI Short Hook", content: stripMarkdownForSocial(w.videoScripts.shortForm) }]
                : []),
              { label: "Quick takeaways", content: takeaways },
            ]
          : channel === "X"
            ? [
                { label: "Single post (<=280 chars)", content: xSinglePost },
                { label: "Thread", content: xThreadPosts },
              ]
            : channel === "LinkedIn"
              ? [
                  { label: "Practitioner insight", content: linkedInPost },
                  { label: "Key takeaways", content: takeaways },
                ]
              : channel === "Pinterest"
                ? [
                    { label: "Visual pin summary", content: pinterestCaption },
                    { label: "Key takeaways", content: takeaways },
                  ]
                : channel === "Reddit"
                  ? [
                      { label: "Discussion opener", content: redditPost },
                      { label: "Key takeaways", content: takeaways },
                    ]
                  : channel === "Quora"
                    ? [
                        { label: "Direct expert answer", content: quoraAnswer },
                        { label: "Key takeaways", content: takeaways },
                      ]
                    : channel === "Instagram"
                      ? [
                          { label: "Carousel caption", content: instagramCaption },
                          { label: "Key takeaways", content: takeaways },
                        ]
                      : channel === "Threads"
                        ? [
                            { label: "Conversation starter", content: threadsPost },
                            { label: "Key takeaways", content: takeaways },
                          ]
                        : [
                            { label: "Community post", content: facebookPost },
                            { label: "Key takeaways", content: takeaways },
                          ];

    const defaultHeadline =
      channel === "YouTube" && w.videoScripts?.thumbnailHeadline
        ? completeSentenceSlice(w.videoScripts.thumbnailHeadline, 84)
        : completeSentenceSlice(cleanTitle, 90);
    const rawSelectedCaption = selected.caption
      ? stripMarkdownForSocial(selected.caption)
      : variants[0].content;
    const finalCaption =
      channel === "X" && !/^1\/\d+\s/.test(rawSelectedCaption) && rawSelectedCaption.length > 280
        ? completeSentenceSlice(rawSelectedCaption, 278)
        : rawSelectedCaption;
    return {
      channel,
      revision,
      caption: finalCaption,
      headline: selected.headline ?? defaultHeadline,
      body: selected.body ?? completeSentenceSlice(lead, 200),
      variants,
      settings: selected,
      stale: Boolean(
        selected.sourceRevision && selected.sourceRevision !== revision,
      ),
    };
  });
}
export function SocialPoster({
  p,
  channel,
  headline,
  body,
  settings = {},
  width,
  height,
}: {
  p: Project;
  channel: Channel | string;
  headline: string;
  body: string;
  settings?: SocialOverride;
  width: number;
  height: number;
}) {
  const isPortrait = height > width;
  const templateId =
    settings.variant === "framework-steps"
      ? isPortrait
        ? 2
        : 1
      : settings.variant === "quote-card"
        ? isPortrait
          ? 12
          : 11
        : isPortrait
          ? 21
          : 25;
  const paletteId = settings.theme === "paper" ? "blue-trust" : "indigo-cyber";
  const config = buildSocialInfographicConfigFromProject(p, {
    channel: String(channel),
    templateId,
    paletteId,
    customHeadline: headline,
    customSubheadline: body,
  });
  const scene = buildInfographicScene(config);
  const viewBoxMatch = scene.svg.match(/viewBox="([^"]+)"/i);
  const viewBox = viewBoxMatch?.[1] || `0 0 ${width} ${height}`;
  const innerSvg = scene.svg
    .replace(/^<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      width={width}
      height={height}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${channel}: ${headline}`}
      dangerouslySetInnerHTML={{ __html: innerSvg }}
    />
  );
}
export async function posterSvg(
  p: Project,
  channel: Channel | string,
  headline: string,
  body: string,
  settings: SocialOverride = {},
  dimensions?: [number, number],
) {
  const [width, height] = dimensions ||
    sizes[channel as Channel] || [1080, 1350];
  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;left:-10000px;top:0;pointer-events:none";
  holder.setAttribute("aria-hidden", "true");
  document.body.appendChild(holder);
  const root = createRoot(holder);
  try {
    flushSync(() =>
      root.render(
        <SocialPoster
          p={p}
          channel={channel}
          headline={headline}
          body={body}
          settings={settings}
          width={width}
          height={height}
        />,
      ),
    );
    const svg = holder.querySelector("svg");
    if (!svg) throw new Error("The image renderer did not create a preview.");
    return await prepareVisualSvg(svg, width, height);
  } finally {
    root.unmount();
    holder.remove();
  }
}
export async function svgRaster(
  svg: string,
  format: "png" | "jpeg" | "webp" = "png",
) {
  const m = svg.match(/<svg[^>]*\bwidth="(\d+)"[^>]*\bheight="(\d+)"/);
  const width = Number(m?.[1] || 1080),
    height = Number(m?.[2] || 1350);
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Image decoding timed out.")),
      12000,
    );
    image.onload = () => {
      clearTimeout(timeout);
      resolve();
    };
    image.onerror = () => {
      clearTimeout(timeout);
      reject(new Error("Image rendering failed. Try SVG export."));
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
  const maxDim = 1280;
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const targetW = Math.max(320, Math.round(width * scale));
  const targetH = Math.max(240, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  if (format === "jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(image, 0, 0, targetW, targetH);
  const primary = canvas.toDataURL(`image/${format}`, format === "png" ? 0.85 : 0.82);
  // Keep exported visuals lightweight (<= ~350 KB target for DOCX/PDF)
  if (format === "png" && primary.length > 480_000) {
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
    const compressedJpg = canvas.toDataURL("image/jpeg", 0.82);
    if (compressedJpg.length < primary.length) return compressedJpg;
  }
  return primary;
}
export function saveBlob(
  data: BlobPart | Blob | Uint8Array,
  name: string,
  type = "text/plain;charset=utf-8",
) {
  const blob =
    data instanceof Blob
      ? data
      : new Blob(
          [data instanceof Uint8Array ? Uint8Array.from(data).buffer : data],
          { type },
        );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
const uriBytes = (uri: string) => {
  const raw = atob(uri.split(",")[1]);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};
function dataImageMeta(src: string): { mime: string; ext: string; bytes: Uint8Array } | null {
  const m = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i.exec(
    src.trim(),
  );
  if (!m) return null;
  const rawMime = m[1].toLowerCase() === "image/jpg" ? "image/jpeg" : m[1].toLowerCase();
  const ext = rawMime === "image/jpeg" ? "jpg" : rawMime.split("/")[1] || "png";
  return { mime: rawMime, ext, bytes: uriBytes(src) };
}
function renderArticleBody(p: Project, document: RichNode, fragment = false) {
  const w = workspace(p);
  const ownHost = (() => {
    try {
      const siteUrl = w.studioWebsite?.url || p.brandSiteUrl || "";
      return siteUrl ? new URL(siteUrl).hostname.toLowerCase().replace(/^www\./, "") : "";
    } catch {
      return "";
    }
  })();
  const buildExportRel = (href: string, rawRel?: unknown) => {
    const cleanQual =
      typeof rawRel === "string"
        ? ["sponsored", "ugc", "nofollow"].filter((t) =>
            rawRel.toLowerCase().split(/\s+/).includes(t),
          )
        : [];
    let isExternal = false;
    try {
      const h = new URL(href).hostname.toLowerCase().replace(/^www\./, "");
      isExternal = Boolean(h && (!ownHost || (h !== ownHost && !h.endsWith(`.${ownHost}`))));
    } catch {
      isExternal = /^https?:\/\//i.test(href);
    }
    const tokens = [
      ...(isExternal ? ["noopener", "noreferrer"] : []),
      ...cleanQual,
    ];
    return { isExternal, rel: tokens.join(" ") };
  };
  const render = (n: RichNode): string => {
    if (n.type === "text")
      return (n.marks || []).reduce(
        (s, m) => {
          if (m.type === "bold") return `<strong>${s}</strong>`;
          if (m.type === "italic") return `<em>${s}</em>`;
          if (m.type === "code") return `<code>${s}</code>`;
          if (m.type === "link" && safeUrl(m.attrs?.href)) {
            const href = safeUrl(m.attrs?.href);
            const { isExternal, rel } = buildExportRel(href, m.attrs?.rel);
            const relAttr = rel ? ` rel="${escapeHtml(rel)}"` : "";
            const targetAttr = isExternal ? ` target="_blank"` : "";
            return `<a href="${escapeHtml(href)}"${targetAttr}${relAttr}>${s}</a>`;
          }
          return s;
        },
        escapeHtml(n.text || ""),
      );
    if (n.type === "sectionVisual") {
      const s = p.sections.find((sec) => sec.id === n.attrs?.sectionId);
      if (!s) return "";
      const override = w.sectionVisualOverrides?.[s.id];
      const overrideSrc = override?.dataUrl ? safeImageSrc(override.dataUrl) : "";
      if (overrideSrc) {
        const alt =
          override?.altText ||
          w.sectionAltTexts?.[s.id]?.altText ||
          s.infographicConfig.altText ||
          s.h2Text;
        return `<figure><img alt="${escapeHtml(alt)}" src="${escapeHtml(overrideSrc)}" />${override?.caption ? `<figcaption>${escapeHtml(override.caption)}</figcaption>` : ""}</figure>`;
      }
      try {
        const svg = generateBlogInfographicSvg(s.infographicConfig),
          v = svg.match(/<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/);
        return `<figure><img width="${v?.[1]}" height="${v?.[2]}" alt="${escapeHtml(s.infographicConfig.altText)}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" /></figure>`;
      } catch {
        return `<p>Image needs review: ${escapeHtml(s.h2Text)}</p>`;
      }
    }
    if (n.type === "articleImage") {
      const imageId = String(n.attrs?.imageId || "");
      const stored = imageId ? w.customImages?.[imageId] : undefined;
      const src = stored?.src || safeImageSrc(n.attrs?.src);
      if (!src) return "";
      const alt = stored?.alt || String(n.attrs?.alt || "Article image");
      const caption = stored?.caption || String(n.attrs?.caption || "");
      return `<figure><img alt="${escapeHtml(alt)}" src="${escapeHtml(src)}" />${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}</figure>`;
    }
    const tags: Record<string, string> = {
      doc: "article",
      paragraph: "p",
      bulletList: "ul",
      orderedList: "ol",
      listItem: "li",
      blockquote: "blockquote",
      codeBlock: "pre",
      table: "table",
      tableRow: "tr",
      tableHeader: "th",
      tableCell: "td",
    };
    if (n.type === "hardBreak") return "<br>";
    const tag =
      n.type === "heading"
        ? `h${Math.min(6, Math.max(1, Number(n.attrs?.level) || 2))}`
        : tags[n.type];
    return tag
      ? `<${tag}>${(n.content || []).map(render).join("")}</${tag}>`
      : escapeHtml(textOf(n));
  };
  return fragment ? (document.content || []).map(render).join("\n") : render(document);
}

export function cmsArticleHtml(p: Project) {
  const body = renderArticleBody(p, cmsDocument(p), true);
  const faqs = cmsFaqs(p);
  return faqs.length ? `${body}\n<section><h2>Frequently asked questions</h2>${faqs.map(({ question, answer }) =>
    `<h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p>`,
  ).join("")}</section>` : body;
}

export function cmsArticlePayload(p: Project) {
  return { schemaVersion: 1 as const, ...cmsMetadata(p), html: cmsArticleHtml(p), markdown: cmsArticleMarkdown(p) };
}

export function exportArticleMarkdown(p: Project): string {
  const base = articleMarkdown(p).trim();
  const faqs = cmsFaqs(p);
  if (!faqs.length || /^##\s+frequently\s+asked\s+questions\b/im.test(base)) {
    return base;
  }
  const faqBlocks = [
    "## Frequently Asked Questions",
    ...faqs.flatMap(({ question, answer }) => [
      `### ${question.replace(/\s+/g, " ").trim()}`,
      answer.trim(),
    ]),
  ];
  return `${base}\n\n${faqBlocks.join("\n\n")}`;
}

export function htmlArticle(p: Project) {
  const w = workspace(p);
  const body = renderArticleBody(p, projectDocument(p));
  const faqs = cmsFaqs(p);
  const hasFaqHeading = /<h2[^>]*>\s*frequently\s+asked\s+questions\s*<\/h2>/i.test(body);
  const faqHtml =
    faqs.length && !hasFaqHeading
      ? `<section aria-label="Frequently Asked Questions"><h2>Frequently Asked Questions</h2>${faqs
          .map(
            ({ question, answer }) =>
              `<h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p>`,
          )
          .join("")}</section>`
      : "";
  const quizList = w.quizQuestions || [];
  const focusLabel =
    p.keywordCluster?.primaryKeyword ||
    p.metaPack?.h1Title ||
    p.projectTitle ||
    "Key Concepts";
  const quizHtml = quizList.length
    ? `<section aria-label="Reader Comprehension Quiz" data-dwell-widget="comprehension-quiz"><h2>Quick Knowledge Check: ${escapeHtml(focusLabel)}</h2>${quizList.map((q, idx) => `<div class="quiz-card"><p><strong>Q${idx + 1}. ${escapeHtml(q.question)}</strong></p><ol>${q.options.map((opt, optIdx) => `<li data-correct="${optIdx === q.correctIndex ? "true" : "false"}">${escapeHtml(opt)}</li>`).join("")}</ol><p><em>Why:</em> ${escapeHtml(q.explanation)}</p></div>`).join("")}</section>`
    : "";
  const combinedSchema = buildArticleSchemaJsonLd(p).combinedGraph;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(p.metaPack.metaTitle || p.metaPack.h1Title)}</title><meta name="description" content="${escapeHtml(p.metaPack.metaDescription)}"><meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">${safeUrl(p.metaPack.canonicalUrl) ? `<link rel="canonical" href="${escapeHtml(safeUrl(p.metaPack.canonicalUrl))}">` : ""}<script type="application/ld+json">${JSON.stringify(combinedSchema).replace(/</g, "\\u003c")}</script><style>body{max-width:800px;margin:40px auto;padding:0 24px;color:#18223b;font:17px/1.75 Arial}img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd4e4;padding:10px}pre{white-space:pre-wrap}figure{margin:32px 0}</style></head><body>${body}${faqHtml}${quizHtml}</body></html>`;
}
async function imageResources(p: Project, safeArticle?: ReturnType<typeof articleModel>) {
  const w = workspace(p);
  const article = safeArticle || ensureValidConversionArticle(articleModel(p), p);
  const images: Record<string, string> = {};
  const rasterWithTimeout = async (svg: string, timeoutMs = 3_500) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        svgRaster(svg),
        new Promise<string>((_, reject) => {
          timer = setTimeout(() => reject(new Error("SVG raster timeout")), timeoutMs);
        }),
      ]);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  };
  for (const b of article.blocks) {
    if (b.kind !== "image" || b.included === false) continue;
    try {
      if (b.src?.startsWith("writer-override:")) {
        const sectionId = b.src.slice("writer-override:".length);
        const overrideSrc = safeImageSrc(w.sectionVisualOverrides?.[sectionId]?.dataUrl);
        if (overrideSrc) images[b.id] = overrideSrc;
      } else if (b.src?.startsWith("writer-visual:")) {
        const sectionId = b.src.slice("writer-visual:".length);
        const s = p.sections.find((sec) => sec.id === sectionId);
        if (s) {
          images[b.id] = await rasterWithTimeout(
            generateBlogInfographicSvg(s.infographicConfig),
          );
        }
      } else if (b.src?.startsWith("writer-image:")) {
        const imageId = b.src.slice("writer-image:".length);
        const customSrc = safeImageSrc(w.customImages?.[imageId]?.src);
        if (customSrc) images[b.id] = customSrc;
      } else if (b.src && safeImageSrc(b.src)) {
        images[b.id] = b.src;
      }
    } catch {}
  }
  return images;
}
export async function pdfBytes(p: Project) {
  const safeArticle = ensureValidConversionArticle(articleModel(p), p);
  const [fonts, images] = await Promise.all([
    loadFonts(),
    imageResources(p, safeArticle),
  ]);
  return articlePdf(safeArticle, defaults, {
    ...fonts,
    images,
    sanitizeUnsupportedGlyphs: true,
  });
}
export async function docxBytes(p: Project) {
  const safeArticle = ensureValidConversionArticle(articleModel(p), p);
  return articleDocx(safeArticle, defaults, {
    images: await imageResources(p, safeArticle),
    maxImages: 10,
  });
}
/** Extend the shared EPUB package with the same section images and anchor IDs as the editor model. */
export async function epubBytes(p: Project) {
  const a = ensureValidConversionArticle(articleModel(p), p),
    base = articleToEpub(a),
    zip = await JSZip.loadAsync(base.epubBytes),
    images: string[] = [],
    warnings: string[] = [];
  const content = a.blocks
    .map((b, index) => {
      const text = escapeHtml(b.text);
      if (b.kind === "heading") {
        const level = Math.min(6, Math.max(2, b.level || 2));
        return `<h${level} id="sec-${index + 1}">${text}</h${level}>`;
      }
      if (b.kind === "image" && b.included) {
        const w = workspace(p);
        try {
          if (b.src?.startsWith("writer-override:") || b.src?.startsWith("writer-image:") || b.src?.startsWith("data:")) {
            const rawSrc = b.src.startsWith("writer-override:")
              ? w.sectionVisualOverrides?.[b.src.slice("writer-override:".length)]?.dataUrl
              : b.src.startsWith("writer-image:")
                ? w.customImages?.[b.src.slice("writer-image:".length)]?.src
                : b.src;
            const meta = rawSrc ? dataImageMeta(rawSrc) : null;
            if (meta) {
              const file = `images/image-${index + 1}.${meta.ext}`;
              zip.file(`OEBPS/${file}`, meta.bytes);
              images.push(
                `<item id="image-${index + 1}" href="${file}" media-type="${meta.mime}"/>`,
              );
              return `<figure><img src="${file}" alt="${escapeHtml(b.alt || "Article image")}" style="max-width:100%;height:auto"/></figure>`;
            }
            const safeRemote = rawSrc ? safeImageSrc(rawSrc) : "";
            if (safeRemote && /^https?:\/\//i.test(safeRemote)) {
              warnings.push(`External image kept as URL in EPUB: ${b.alt || b.id}`);
              return `<figure><img src="${escapeHtml(safeRemote)}" alt="${escapeHtml(b.alt || "Article image")}" style="max-width:100%;height:auto"/></figure>`;
            }
            return "";
          }
          const sectionId = b.src?.startsWith("writer-visual:")
            ? b.src.slice("writer-visual:".length)
            : b.id.replace(/^visual-/, "");
          const section = p.sections.find((s) => s.id === sectionId);
          if (!section) return "";
          const file = `images/section-${index + 1}.svg`;
          zip.file(
            `OEBPS/${file}`,
            generateBlogInfographicSvg(section.infographicConfig),
          );
          images.push(
            `<item id="image-${index + 1}" href="${file}" media-type="image/svg+xml"/>`,
          );
          return `<figure><img src="${file}" alt="${escapeHtml(b.alt || "Section infographic")}" style="max-width:100%;height:auto"/></figure>`;
        } catch {
          warnings.push(`EPUB image needs review: ${b.alt || b.id}`);
          return "";
        }
      }
      if (b.kind === "table")
        return `<table><tbody>${b.cells?.map((r, i) => `<tr>${r.map((c) => `<${i === 0 && b.header ? "th" : "td"}>${escapeHtml(c)}</${i === 0 && b.header ? "th" : "td"}>`).join("")}</tr>`).join("") || ""}</tbody></table>`;
      if (b.kind === "list")
        return `<ul>${b.text
          .split("\n")
          .map((t) => `<li>${escapeHtml(t)}</li>`)
          .join("")}</ul>`;
      return b.kind === "quote"
        ? `<blockquote>${text}</blockquote>`
        : b.kind === "code"
          ? `<pre><code>${text}</code></pre>`
          : `<p>${text.replace(/\n/g, "<br/>")}</p>`;
    })
    .join("\n");
  const refs = a.links
    .filter((l) => safeUrl(l.url))
    .map(
      (l) =>
        `<li><a href="${escapeHtml(safeUrl(l.url))}">${escapeHtml(l.label)}</a></li>`,
    )
    .join("");
  const xhtml = base.xhtml.replace(
    /<body>[\s\S]*<\/body>/,
    () =>
      `<body><h1 id="top">${escapeHtml(a.title)}</h1>${a.byline ? `<p>${escapeHtml(a.byline)}</p>` : ""}${content}${refs ? `<h2 id="references">References</h2><ul>${refs}</ul>` : ""}</body>`,
  );
  zip.file("OEBPS/article.xhtml", xhtml);
  let opf = await zip.file("OEBPS/content.opf")!.async("string");
  opf = opf.replace("</manifest>", images.join("") + "</manifest>");
  if (images.length)
    opf = opf.replace(
      'id="article" href="article.xhtml" media-type="application/xhtml+xml"',
      'id="article" href="article.xhtml" media-type="application/xhtml+xml" properties="svg"',
    );
  zip.file("OEBPS/content.opf", opf);
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  return {
    bytes: await zip.generateAsync({
      type: "uint8array",
      compression: "DEFLATE",
    }),
    warnings,
  };
}
export async function downloadArticle(p: Project, format: string) {
  const stem = p.metaPack.urlSlug || "article";
  if (format === "pdf") {
    const out = await pdfBytes(p);
    saveBlob(out.bytes, `${stem}.pdf`, "application/pdf");
    return out.warnings;
  }
  if (format === "docx") {
    const out = await docxBytes(p);
    saveBlob(out.bytes, `${stem}.docx`, docxMime);
    return out.warnings;
  }
  if (format === "epub") {
    const out = await epubBytes(p);
    saveBlob(out.bytes, `${stem}.epub`, "application/epub+zip");
    return out.warnings;
  }
  saveBlob(
    format === "html" ? htmlArticle(p) : format === "markdown" || format === "md" ? cmsArticleMarkdown(p) : articleMarkdown(p),
    `${stem}.${format === "markdown" ? "md" : format}`,
    format === "html" ? "text/html;charset=utf-8" : "text/plain;charset=utf-8",
  );
  return [];
}
export function newsletter(p: Project) {
  const { a, lead: rawLead, points: rawPoints } = storyExcerpts(p),
    safeA = ensureValidConversionArticle(a, p),
    w = workspace(p),
    custom = w.email;
  const { canonicalUrl } = resolveCanonicalAndSlug(p);
  const cleanTitle = stripMarkdownForSocial(safeA.title);
  const cleanLead = completeSentenceSlice(rawLead || cleanTitle, 240);
  const topThreeTakeaways = rawPoints.slice(0, 3).map((pt) => ({
    heading: stripMarkdownForSocial(pt.heading),
    summary: completeSentenceSlice(pt.text, 180),
  }));

  // Use the client's real SiteEditorialDna CTA (primaryCtaUrl or observedCtaPatterns) when available
  const siteDna = w.research?.siteEditorialDna;
  const realCta = siteDna?.observedCtaPatterns?.[0];
  const ctaLabel =
    siteDna?.primaryCtaLabel ||
    realCta?.label ||
    (siteDna?.businessArchetype === "consultancy-service"
      ? "Book a consultation with our team"
      : "Read the full guide");
  const ctaUrl =
    safeUrl(siteDna?.primaryCtaUrl || "") ||
    safeUrl(realCta?.targetUrl || "") ||
    safeUrl(safeA.source) ||
    canonicalUrl;

  const otherTakeawayCount = Math.max(1, topThreeTakeaways.length - 1);
  const previewSuffix = ` — plus ${otherTakeawayCount} key takeaways.`;
  const maxHeadingChars = Math.max(24, 92 - "Inside: ".length - previewSuffix.length);
  const shortPreviewHeading = topThreeTakeaways[0]
    ? completeSentenceSlice(topThreeTakeaways[0].heading, maxHeadingChars).replace(/\.$/, "")
    : "";
  const previewText = shortPreviewHeading
    ? `Inside: ${shortPreviewHeading}${previewSuffix}`
    : completeSentenceSlice(cleanLead, 92);

  let base: ReturnType<typeof buildNewsletter>;
  try {
    base = buildNewsletter(safeA);
  } catch {
    base = {
      style: "executive",
      subjectOptions: [
        cleanTitle,
        `3 takeaways: ${cleanTitle}`,
        `A practical guide to ${cleanTitle}`,
      ],
      selectedSubject: cleanTitle,
      preheader: previewText,
      greeting: "Hello,",
      intro: cleanLead,
      whyItMatters: "",
      takeaways: topThreeTakeaways.map((t) => `${t.heading}: ${t.summary}`),
      sections: topThreeTakeaways.map((t) => ({
        heading: t.heading,
        summary: t.summary,
        actionItem: "",
      })),
      checklist: [],
      ctaLabel,
      ctaUrl,
    };
  }
  const subjects = [
    cleanTitle,
    `3 takeaways: ${cleanTitle}`,
    `What to know about ${cleanTitle}`,
  ];
  const draft = {
    ...base,
    subjectOptions: subjects,
    selectedSubject: subjects[0],
    preheader: previewText,
    intro: cleanLead,
    whyItMatters: "",
    takeaways: topThreeTakeaways.map((t) => `${t.heading}: ${t.summary}`),
    sections: topThreeTakeaways.map((t) => ({
      heading: t.heading,
      summary: t.summary,
      actionItem: "",
    })),
    checklist: [],
    ctaLabel,
    ctaUrl,
  };
  let fallbackHtml = `<!doctype html><html><body><h1>${escapeHtml(draft.selectedSubject)}</h1><p>${escapeHtml(draft.intro)}</p></body></html>`;
  if (!custom) {
    try {
      fallbackHtml = newsletterHtml(safeA, draft);
    } catch {
      fallbackHtml = `<!doctype html><html><body><h1>${escapeHtml(draft.selectedSubject)}</h1><p>${escapeHtml(draft.intro)}</p><ul>${topThreeTakeaways.map((t) => `<li><strong>${escapeHtml(t.heading)}:</strong> ${escapeHtml(t.summary)}</li>`).join("")}</ul>${ctaUrl ? `<p><a href="${escapeHtml(ctaUrl)}">${escapeHtml(ctaLabel)}</a></p>` : ""}</body></html>`;
    }
  }
  return {
    draft,
    text: custom
      ? `Subject: ${stripMarkdownForSocial(custom.subject)}\n\n${stripMarkdownForSocial(custom.body)}`
      : [
          `Subject: ${draft.selectedSubject}`,
          `Preview: ${draft.preheader}`,
          "",
          "Hello,",
          "",
          cleanLead,
          "",
          "3 Key Takeaways:",
          ...topThreeTakeaways.map(
            (t, idx) => `${idx + 1}. ${t.heading}: ${t.summary}`,
          ),
          ...(ctaUrl ? ["", `${ctaLabel}: ${ctaUrl}`] : []),
        ].join("\n"),
    html: custom
      ? `<!doctype html><html><body><h1>${escapeHtml(custom.subject)}</h1>${custom.body
          .split(/\n\s*\n/)
          .map((t) => `<p>${escapeHtml(t).replace(/\n/g, "<br>")}</p>`)
          .join("")}</body></html>`
      : fallbackHtml,
  };
}
export function carouselSlides(p: Project) {
  const { a, lead, points } = storyExcerpts(p),
    safeA = ensureValidConversionArticle(a, p);
  let base: ReturnType<typeof buildLinkedinCarousel>;
  try {
    base = buildLinkedinCarousel(safeA);
  } catch {
    base = [
      {
        number: 1,
        kind: "cover",
        kicker: "GUIDE",
        headline: safeA.title,
        highlightPhrase: safeA.title,
        body: short(lead || safeA.title, 240),
        cardLeftTitle: "OVERVIEW",
        cardLeftBody: short(lead || safeA.title, 120),
        cardRightTitle: "KEY FOCUS",
        cardRightBody: short(points[0]?.text || safeA.title, 120),
        footer: safeA.source || "",
      },
    ];
  }
  const slides = [
    {
      ...base[0],
      number: 1,
      kind: "cover",
      headline: safeA.title,
      body: short(lead || safeA.title, 240),
    },
    ...points.slice(0, 7).map((s, i) => ({
      ...base[Math.min(i + 1, base.length - 1)],
      number: i + 2,
      kind: "point",
      headline: s.heading,
      body: short(s.text, 240),
    })),
  ];
  return slides;
}
export async function carousel(p: Project) {
  const slides = carouselSlides(p);
  const pages = [];
  for (const s of slides) {
    const svg = await posterSvg(
      p,
      `Slide ${s.number}`,
      short(s.headline, 100),
      short(s.body || s.cardLeftBody || s.footer, 240),
      { variant: s.kind === "cover" ? "executive-minimal" : "framework-steps" },
      [1080, 1350],
    );
    const uri = await svgRaster(svg, "jpeg");
    pages.push({ bytes: uriBytes(uri), width: 1080, height: 1350 });
  }
  return { slides, pdf: buildRasterCarouselPdf(pages) };
}
export async function narration(
  p: Project,
  signal: AbortSignal,
  onProgress: (value: string) => void,
) {
  const raw = articleModel(p)
    .blocks.filter((b) => b.kind !== "image")
    .map((b) => b.text || b.cells?.flat().join(" ") || "")
    .join("\n\n");
  const chunks: string[] = [];
  let current = "";
  for (const word of raw.match(/[^\s]{1,3900}/gu) || []) {
    if (current.length + word.length + 1 > 4000) {
      chunks.push(current);
      current = "";
    }
    current += (current ? " " : "") + word;
  }
  if (current) chunks.push(current);
  if (chunks.length > 12)
    throw new Error(
      "Narration supports up to twelve chapters. Shorten the article or narrate it in the read-aloud tool.",
    );
  const files: Blob[] = [];
  for (let i = 0; i < chunks.length; i++) {
    signal.throwIfAborted();
    onProgress(`Narrating chapter ${i + 1} of ${chunks.length}`);
    const res = await fetch("/api/ai-tools/article-speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: chunks[i],
        voice: "gmw/en-US-male",
        rate: 160,
      }),
      signal,
    });
    if (!res.ok || !res.headers.get("Content-Type")?.includes("audio/"))
      throw new Error(
        `Narration failed at chapter ${i + 1}. Retry when the speech service is available.`,
      );
    files.push(await res.blob());
  }
  return { files, revision: articleRevision(p) };
}
export async function downloadBundle(
  p: Project,
  onProgress: (s: string) => void,
  audio?: { files: Blob[]; revision: string },
) {
  const zip = new JSZip(),
    manifest: { revision: string; included: string[]; warnings: string[] } = {
      revision: articleRevision(p),
      included: [],
      warnings: [],
    };
  const add = (path: string, data: any) => {
    zip.file(path, data);
    manifest.included.push(path);
  };
  const { slug: resolvedSlug, canonicalUrl: resolvedCanonical } =
    resolveCanonicalAndSlug(p);
  const canonicalSyncedProject: Project = {
    ...p,
    metaPack: {
      ...p.metaPack,
      urlSlug: resolvedSlug,
      canonicalUrl: resolvedCanonical,
    },
  };
  add(
    "seo/metadata.json",
    JSON.stringify(
      {
        title: canonicalSyncedProject.metaPack.metaTitle,
        description: canonicalSyncedProject.metaPack.metaDescription,
        slug: resolvedSlug,
        canonical: safeUrl(resolvedCanonical),
      },
      null,
      2,
    ),
  );
  add("article/article.html", htmlArticle(canonicalSyncedProject));
  add("article/article.md", exportArticleMarkdown(canonicalSyncedProject));
  add("project.json", serializeBlogProjectToJson(canonicalSyncedProject));
  try {
    onProgress("Preparing PDF");
    const out = await pdfBytes(p);
    add("article/article.pdf", out.bytes);
    manifest.warnings.push(...out.warnings);
  } catch (e) {
    manifest.warnings.push(
      `PDF: ${e instanceof Error ? e.message : "unavailable"}`,
    );
  }
  try {
    const out = await docxBytes(p);
    add("article/article.docx", out.bytes);
    manifest.warnings.push(...out.warnings);
  } catch {
    manifest.warnings.push("DOCX could not be prepared.");
  }
  try {
    const out = await epubBytes(p);
    add("article/article.epub", out.bytes);
    manifest.warnings.push(...out.warnings);
  } catch {
    manifest.warnings.push("EPUB could not be prepared.");
  }
  const w = workspace(p);
  for (let i = 0; i < p.sections.length; i++) {
    const s = p.sections[i];
    const override = w.sectionVisualOverrides?.[s.id];
    const overrideMeta = override?.dataUrl ? dataImageMeta(override.dataUrl) : null;
    if (overrideMeta) {
      onProgress(`Preparing uploaded section image ${i + 1}`);
      add(`visuals/section-${i + 1}.${overrideMeta.ext}`, overrideMeta.bytes);
      continue;
    }
    if (!s.infographicConfig.nodes.length) {
      manifest.warnings.push(`Section ${i + 1} has no prepared image.`);
      continue;
    }
    onProgress(`Rendering article image ${i + 1}`);
    try {
      const svg = generateBlogInfographicSvg(s.infographicConfig);
      add(`visuals/section-${i + 1}.svg`, svg);
      add(`visuals/section-${i + 1}.png`, uriBytes(await svgRaster(svg)));
    } catch (e) {
      manifest.warnings.push(
        `Section ${i + 1} image: ${e instanceof Error ? e.message : "needs review"}`,
      );
    }
  }
  const customList = Object.values(w.customImages || {});
  for (let i = 0; i < customList.length; i++) {
    const meta = dataImageMeta(customList[i].src);
    if (meta) {
      add(`visuals/custom-${i + 1}.${meta.ext}`, meta.bytes);
    }
  }
  for (const post of socialDrafts(p)) {
    onProgress(`Preparing ${post.channel}`);
    const base = `social/${post.channel.toLowerCase()}`;
    add(`${base}/caption.txt`, post.caption);
    if (post.stale)
      manifest.warnings.push(
        `${post.channel} caption was edited for an earlier revision; review it.`,
      );
    try {
      const svg = await posterSvg(
        p,
        post.channel,
        post.headline,
        post.body,
        post.settings,
      );
      add(`${base}/image.svg`, svg);
      add(`${base}/image.png`, uriBytes(await svgRaster(svg)));
    } catch {
      manifest.warnings.push(`${post.channel} image could not be prepared.`);
    }
  }
  const email = newsletter(p);
  add("email/newsletter.txt", email.text);
  add("email/newsletter.html", email.html);
  try {
    onProgress("Preparing carousel");
    const c = await carousel(p);
    add("social/linkedin/carousel.pdf", c.pdf);
  } catch {
    manifest.warnings.push("Carousel PDF could not be prepared.");
  }
  if (audio?.revision === manifest.revision)
    for (let i = 0; i < audio.files.length; i++)
      add(`audio/chapter-${i + 1}.mp3`, audio.files[i]);
  else
    manifest.warnings.push(
      audio
        ? "Narration belongs to an earlier article revision and was excluded."
        : "Narration was not requested or is not available; no placeholder MP3 is included.",
    );
  add("manifest.json", JSON.stringify(manifest, null, 2));
  onProgress("Compressing your files");
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 3 },
  });
  saveBlob(blob, `${p.metaPack.urlSlug || "article"}-publication-kit.zip`);
  return manifest;
}
