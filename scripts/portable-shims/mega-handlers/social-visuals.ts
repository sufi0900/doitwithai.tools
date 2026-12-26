/**
 * Mega Pack Modular BYOK Handlers — Social, Video & Visual Card Tools (14 endpoints)
 */
import { generateByokJson, getActiveByokCredentials } from "../starter-pack-byok";
import {
  jsonResponse,
  nativeFetch,
  registerPortableApiHandler,
} from "../starter-pack-runtime";

import { DEFAULT_FACEBOOK_POST_OUTPUT } from "@/features/facebook-post-generator/model";
import { DEFAULT_INSTAGRAM_CAROUSEL_OUTPUT } from "@/features/instagram-caption-generator/model";
import { DEFAULT_LINKEDIN_COMMENT_OUTPUT } from "@/features/linkedin-comment-generator/model";
import { DEFAULT_TIKTOK_SCRIPT_OUTPUT } from "@/features/tiktok-script-caption-generator/model";
import { buildDeterministicThread } from "@/features/social-thread-generator/model";
import { buildDeterministicShortScript } from "@/features/short-form-video-script-generator/model";
import {
  buildDeterministicYoutubeVariations,
  type YoutubeTitleInput,
} from "@/features/youtube-title-thumbnail-optimizer/model";
import { buildYoutubeTranscriptPack } from "@/features/youtube-transcript-generator/model";
import {
  buildDeterministicBlogFromTranscript,
  type VideoToBlogInput,
} from "@/features/video-transcript-to-blog/model";
import {
  buildDeterministicPinterestVisualPack,
  type PinterestVisualInput,
} from "@/features/pinterest-pin-visual-generator/model";
import {
  buildDeterministicDataChart,
  type DataToChartInput,
} from "@/features/data-to-chart-visual-card-maker/model";
import {
  buildDeterministicFrameworkDiagram,
  type FrameworkDiagramInput,
} from "@/features/framework-matrix-diagram-builder/model";
import {
  buildDeterministicQuotePack,
  type QuoteStudioInput,
} from "@/features/quote-stat-testimonial-card-studio/model";

export function registerFacebookPostGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/facebook-post-generator", async (body) => {
    const topic = String(body.topic || body.articleTitle || "your topic").trim();
    const fallback = {
      ...DEFAULT_FACEBOOK_POST_OUTPUT,
      strategySummary: `Community-first Facebook post variations crafted for "${topic}". Add your BYOK API key for custom AI generation.`,
    };
    if (!getActiveByokCredentials()) {
      return jsonResponse(fallback);
    }
    try {
      const { data } = await generateByokJson<typeof DEFAULT_FACEBOOK_POST_OUTPUT>({
        system:
          "You are a Facebook Community & Engagement Strategist. Create 3 distinct, high-engagement Facebook posts with hook lines, first-comment links/CTAs, engagement questions, visual card headlines, and hashtags.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `{ "strategySummary": "string", "variations": [{ "styleName": "string", "hookLine": "string", "fullPostText": "string", "firstCommentText": "string", "engagementQuestion": "string", "visualHeadline": "string", "visualSubtext": "string", "hashtags": ["#tag"] }], "bestPostingTip": "string" }`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data?.variations?.length) return jsonResponse(data);
    } catch {
      /* fallback */
    }
    return jsonResponse(fallback);
  });
}

export function registerInstagramCaptionGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/instagram-caption-generator", async (body) => {
    const fallback = DEFAULT_INSTAGRAM_CAROUSEL_OUTPUT;
    if (!getActiveByokCredentials()) {
      return jsonResponse(fallback);
    }
    try {
      const { data } = await generateByokJson<typeof DEFAULT_INSTAGRAM_CAROUSEL_OUTPUT>({
        system:
          "You are an Instagram Growth & Carousel Copywriter. Generate scroll-stopping captions, carousel slides, keyword-rich alt text, and tiered hashtags.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `Return JSON matching this exact structure:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 3600,
        nativeFetch,
      });
      if (data && typeof data === "object") return jsonResponse({ ...fallback, ...data });
    } catch {
      /* fallback */
    }
    return jsonResponse(fallback);
  });
}

export function registerLinkedinCommentGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/linkedin-comment-generator", async (body) => {
    const fallback = DEFAULT_LINKEDIN_COMMENT_OUTPUT;
    if (!getActiveByokCredentials()) {
      return jsonResponse(fallback);
    }
    try {
      const { data } = await generateByokJson<Record<string, unknown>>({
        system:
          "You are a B2B LinkedIn Executive Thought Leader. Generate 4 authentic, insightful, non-generic LinkedIn comments (never 'Great post!') matching the user's tone and angle.",
        user: JSON.stringify(body).slice(0, 10000),
        schemaHint: `Return JSON matching this exact structure:\n${JSON.stringify(fallback).slice(0, 3200)}`,
        maxTokens: 2800,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ ...fallback, ...data });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse(fallback);
  });
}

export function registerTiktokScriptCaptionGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/tiktok-script-caption-generator", async (body) => {
    const fallback = DEFAULT_TIKTOK_SCRIPT_OUTPUT;
    if (!getActiveByokCredentials()) {
      return jsonResponse(fallback);
    }
    try {
      const { data } = await generateByokJson<typeof DEFAULT_TIKTOK_SCRIPT_OUTPUT>({
        system:
          "You are a viral TikTok & Reels Retention Scriptwriter. Return 3 scroll-stopping hooks, timed scriptBeats with visualDirection and onScreenText, a TikTok SEO caption, searchKeywords, hashtags, and thumbnailCoverText.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `{ "scrollStoppingHooks": [{ "style": "string", "verbalHook": "string", "visualAction": "string" }], "scriptBeats": [{ "timeRange": "0-3s", "beatLabel": "Hook", "visualDirection": "string", "onScreenText": "string", "spokenAudio": "string" }], "tiktokSeoCaption": "string", "searchKeywords": ["kw"], "hashtags": ["#tag"], "thumbnailCoverText": "string" }`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data?.scriptBeats?.length) return jsonResponse(data);
    } catch {
      /* fallback */
    }
    return jsonResponse(fallback);
  });
}

export function registerSocialThreadGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/social-thread-generator", async (body) => {
    const fallback = buildDeterministicThread(body as never);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ thread: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are a B2B Social Thread Ghostwriter for X/Twitter, Threads, and Bluesky. Upgrade the hooks and numbered thread posts while strictly obeying character limits.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3200)}`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data?.posts?.length) {
        return jsonResponse({ thread: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ thread: fallback, provider: "deterministic" });
  });
}

export function registerShortFormVideoScriptGeneratorHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/short-form-video-script-generator",
    async (body) => {
      const fallback = buildDeterministicShortScript(body as never);
      if (!getActiveByokCredentials()) {
        return jsonResponse({ scriptPack: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<typeof fallback>({
          system:
            "You are a Short-Form Video Retention Producer (Shorts, Reels, TikTok). Upgrade the spoken beats, visual cues, and hook variations.",
          user: JSON.stringify(body).slice(0, 12000),
          schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
          maxTokens: 3400,
          nativeFetch,
        });
        if (data && typeof data === "object") {
          return jsonResponse({ scriptPack: { ...fallback, ...data }, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ scriptPack: fallback, provider: "deterministic" });
    },
  );
}

export function registerYoutubeTitleThumbnailOptimizerHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/youtube-title-thumbnail-optimizer",
    async (body) => {
      const fallback = buildDeterministicYoutubeVariations(
        body as unknown as YoutubeTitleInput,
      );
      if (!getActiveByokCredentials()) {
        return jsonResponse({ variations: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<{
          variations: typeof fallback;
        }>({
          system:
            "You are a YouTube CTR & Packaging Strategist. Craft high-CTR title + thumbnail text pairs with distinct psychological angles (curiosity, specificity, contrarian, proof).",
          user: JSON.stringify(body).slice(0, 10000),
          schemaHint: `{ "variations": ${JSON.stringify(fallback.slice(0, 2)).slice(0, 2500)} } — Return ${fallback.length} distinct variations.`,
          maxTokens: 2800,
          nativeFetch,
        });
        if (Array.isArray(data?.variations) && data.variations.length > 0) {
          return jsonResponse({ variations: data.variations, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ variations: fallback, provider: "deterministic" });
    },
  );
}

export function registerYoutubeTranscriptGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/youtube-transcript-generator", async (body) => {
    const input = body as Record<string, unknown>;
    const fallback = buildYoutubeTranscriptPack(input as never);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ pack: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<{
        tldrSummary: string;
        keyTakeaways: string[];
        chapters: Array<{ timestamp: string; title: string; summary: string }>;
      }>({
        system:
          "Summarize this YouTube transcript into a sharp TL;DR, 5 key takeaways, and timestamped chapters.",
        user: JSON.stringify(input).slice(0, 14000),
        schemaHint: `{ "tldrSummary": "string", "keyTakeaways": ["string"], "chapters": [{ "timestamp": "00:00", "title": "string", "summary": "string" }] }`,
        maxTokens: 2600,
        nativeFetch,
      });
      if (data?.tldrSummary) {
        return jsonResponse({
          pack: buildYoutubeTranscriptPack({ ...input, aiSummary: data } as never),
          provider,
        });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ pack: fallback, provider: "deterministic" });
  });
}

export function registerVideoTranscriptToBlogHandler(): void {
  registerPortableApiHandler("/api/ai-tools/video-transcript-to-blog", async (body) => {
    const fallback = buildDeterministicBlogFromTranscript(
      body as unknown as VideoToBlogInput,
    );
    if (!getActiveByokCredentials()) {
      return jsonResponse({ article: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are an Editorial SEO Content Writer. Transform the supplied video transcript into a crisp, well-structured SEO blog post with clean headings, key takeaways, and zero transcript filler words.",
        user: JSON.stringify(body).slice(0, 16000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 5000,
        nativeFetch,
      });
      if (data?.markdownOutput) {
        return jsonResponse({ article: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ article: fallback, provider: "deterministic" });
  });
}

export function registerPinterestPinVisualGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/pinterest-pin-visual-generator", async (body) => {
    const fallback = buildDeterministicPinterestVisualPack(
      body as unknown as PinterestVisualInput,
    );
    if (!getActiveByokCredentials()) {
      return jsonResponse({ pack: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are a Pinterest SEO & Visual Pin Strategist. Upgrade the pin headlines, subtext, SEO titles, descriptions, and board keywords.",
        user: JSON.stringify(body).slice(0, 10000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ pack: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ pack: fallback, provider: "deterministic" });
  });
}

export function registerDataToChartVisualCardMakerHandler(): void {
  registerPortableApiHandler("/api/ai-tools/data-to-chart-visual-card-maker", async (body) => {
    const fallback = buildDeterministicDataChart(body as unknown as DataToChartInput);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ pack: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are a Data Visualization Editor. Structure the user's metrics into crisp chart points, headline, and takeaway insight without inventing numbers.",
        user: JSON.stringify(body).slice(0, 10000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3200)}`,
        maxTokens: 2800,
        nativeFetch,
      });
      if (data?.points?.length) {
        return jsonResponse({ pack: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ pack: fallback, provider: "deterministic" });
  });
}

export function registerFrameworkMatrixDiagramBuilderHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/framework-matrix-diagram-builder",
    async (body) => {
      const fallback = buildDeterministicFrameworkDiagram(
        body as unknown as FrameworkDiagramInput,
      );
      if (!getActiveByokCredentials()) {
        return jsonResponse({ pack: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<typeof fallback>({
          system:
            "You are a Strategic Visual Framework Designer. Synthesize the user's input into crisp diagram nodes with sharp titles and concise descriptions.",
          user: JSON.stringify(body).slice(0, 10000),
          schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3200)}`,
          maxTokens: 2800,
          nativeFetch,
        });
        if (data?.nodes?.length) {
          return jsonResponse({ pack: { ...fallback, ...data }, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ pack: fallback, provider: "deterministic" });
    },
  );
}

export function registerQuoteStatTestimonialCardStudioHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/quote-stat-testimonial-card-studio",
    async (body) => {
      const fallback = buildDeterministicQuotePack(body as unknown as QuoteStudioInput);
      if (!getActiveByokCredentials()) {
        return jsonResponse({ pack: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<typeof fallback>({
          system:
            "You are a Visual Social Proof & Quote Card Copywriter. Extract and polish high-impact quote, stat, and testimonial cards from the user's source.",
          user: JSON.stringify(body).slice(0, 10000),
          schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3200)}`,
          maxTokens: 2800,
          nativeFetch,
        });
        if (data?.cards?.length) {
          return jsonResponse({ pack: { ...fallback, ...data }, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ pack: fallback, provider: "deterministic" });
    },
  );
}
