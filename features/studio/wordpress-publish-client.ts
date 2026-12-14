"use client";

import { svgRaster } from "@/features/writer-workspace/assets";
import { buildArticleSchemaJsonLd } from "@/features/writer-workspace/model";
import {
  collectWordPressVisualTasks,
  serializeWordPressGutenbergBlocks,
  type WordPressUploadedMedia,
} from "@/features/writer-workspace/wordpress-blocks";
import type { Project } from "@/features/writer-workspace/types";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";

export interface WordPressPublishV2Result {
  ok: boolean;
  error?: string;
  postId?: number | null;
  postUrl?: string;
  editUrl?: string;
  status?: string;
  updatedExisting?: boolean;
  visualsUploaded: number;
  featuredUploaded: boolean;
  metaTitle: string;
  metaDescription: string;
  faqSchemaJsonLd: string;
}

/**
 * WordPress 1-Click Publisher V2 Client Orchestrator:
 * 1. Rasterizes Featured Banner (1200x630) + Section Infographics to PNG via svgRaster().
 * 2. Uploads every visual directly to the user's WordPress Media Library (/wp-json/wp/v2/media) with WCAG alt text.
 * 3. Serializes the article into native Gutenberg blocks (zero double H1, responsive wp-block-table, native wp-block-code/quote/image/details).
 * 4. Publishes (or updates an existing WP post when existingPostId is passed) with featured_media + best-effort Yoast/RankMath/AIOSEO meta tags.
 */
export async function publishProjectToWordPressGutenberg(params: {
  siteId: string;
  project: Project;
  status: "draft" | "publish";
  titleSource?: "h1" | "meta";
  categories?: number[];
  existingPostId?: number;
  onProgress?: (label: string, percent?: number) => void;
}): Promise<WordPressPublishV2Result> {
  const {
    siteId,
    project,
    status,
    titleSource = "h1",
    categories,
    existingPostId,
    onProgress,
  } = params;
  const h1Fallback =
    project.metaPack.h1Title ||
    project.metaPack.metaTitle ||
    project.projectTitle ||
    project.keywordCluster.primaryKeyword ||
    "Untitled Article";
  const metaTitle = project.metaPack.metaTitle || h1Fallback;
  const title = titleSource === "meta" ? metaTitle : h1Fallback;
  const metaDescription = project.metaPack.metaDescription || "";
  const schemaGraph = buildArticleSchemaJsonLd(project);
  const faqSchemaJsonLd = JSON.stringify(schemaGraph.combinedGraph, null, 2);

  onProgress?.("Preparing Gutenberg blocks & visuals...", 6);

  const tasks = collectWordPressVisualTasks(project);
  const uploadedMedia: Record<string, WordPressUploadedMedia> = {};
  let featuredMediaId: number | undefined;
  let visualsUploaded = 0;

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i]!;
    const pct = Math.min(82, Math.round(10 + ((i + 0.5) / Math.max(1, tasks.length)) * 72));
    onProgress?.(
      task.kind === "featured"
        ? `Uploading Featured Banner to WordPress (${i + 1}/${tasks.length})...`
        : `Uploading section visual to WordPress (${i + 1}/${tasks.length})...`,
      pct,
    );
    try {
      let dataUrl = task.dataUrl;
      if (!dataUrl && task.svg) {
        dataUrl = await Promise.race([
          svgRaster(task.svg, "png"),
          new Promise<string>((_, reject) =>
            setTimeout(() => reject(new Error("Raster timeout")), 5_000),
          ),
        ]);
      }
      if (!dataUrl && !task.imageUrl) continue;

      const mediaRes = await authorizedWebsiteFetch(
        "/api/studio/integrations/wordpress/media",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId,
            filename: task.filename,
            altText: task.altText,
            ...(dataUrl ? { dataUrl } : { imageUrl: task.imageUrl }),
          }),
        },
      );
      const mediaJson = (await mediaRes.json().catch(() => ({}))) as {
        ok?: boolean;
        mediaId?: number;
        sourceUrl?: string;
      };
      if (mediaRes.ok && mediaJson.ok && mediaJson.sourceUrl) {
        if (task.kind === "featured" && mediaJson.mediaId) {
          featuredMediaId = mediaJson.mediaId;
        } else {
          uploadedMedia[task.key] = {
            mediaId: mediaJson.mediaId,
            sourceUrl: mediaJson.sourceUrl,
            alt: task.altText,
            caption: task.caption,
          };
          visualsUploaded += 1;
        }
      }
    } catch {
      // Non-blocking: continue publishing remaining visuals and article
    }
  }

  onProgress?.(
    existingPostId
      ? `Updating WordPress post #${existingPostId}...`
      : "Publishing native Gutenberg blocks to WordPress...",
    88,
  );
  const contentHtml = serializeWordPressGutenbergBlocks(project, uploadedMedia);

  const res = await authorizedWebsiteFetch(
    "/api/studio/integrations/wordpress/publish",
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId,
        title,
        contentHtml,
        excerpt: metaDescription || undefined,
        slug: project.metaPack.urlSlug || undefined,
        status,
        categories: categories && categories.length > 0 ? categories : undefined,
        ...(featuredMediaId ? { featuredMediaId } : {}),
        ...(existingPostId ? { existingPostId } : {}),
        seoMeta: {
          metaTitle,
          metaDescription,
        },
      }),
    },
  );

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    postId?: number | null;
    postUrl?: string;
    editUrl?: string;
    status?: string;
  };

  if (!res.ok || !data.ok) {
    return {
      ok: false,
      error:
        data.error ||
        "Could not publish article to WordPress. Please try again.",
      visualsUploaded,
      featuredUploaded: Boolean(featuredMediaId),
      metaTitle,
      metaDescription,
      faqSchemaJsonLd,
    };
  }

  onProgress?.("Published to WordPress!", 100);

  return {
    ok: true,
    postId: data.postId ?? null,
    postUrl: data.postUrl,
    editUrl: data.editUrl,
    status: data.status || status,
    updatedExisting: Boolean(existingPostId),
    visualsUploaded,
    featuredUploaded: Boolean(featuredMediaId),
    metaTitle,
    metaDescription,
    faqSchemaJsonLd,
  };
}
