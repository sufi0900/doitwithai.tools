/**
 * Offline Starter Pack Runtime Bootstrap & Local BYOK Fetch Interceptor.
 * - Zero relative /api/* calls fail on file://!
 * - Routes all AI tool endpoints directly through the user's browser BYOK key
 *   (Google Gemini, OpenAI, Groq, or OpenRouter) using the EXACT production
 *   prompt builders and Zod validators from features/*.
 * - Runs Paste HTML analysis locally in-browser and returns clear offline CORS
 *   guidance if a live external URL fetch is blocked by the browser.
 */
import {
  generateByokJson,
  getActiveByokCredentials,
  requestOpenByokModal,
} from "./starter-pack-byok";

const PORTABLE_LIVE_URL_ROUTES = new Set([
  "/api/ai-tools/on-page/analyze",
  "/api/ai-tools/eeat-content-auditor",
  "/api/ai-tools/information-gain-auditor",
  "/api/ai-tools/heading-analyzer",
  "/api/ai-tools/article-import",
  "/api/ai-tools/article-image",
  "/api/ai-tools/llms-txt/sitemap",
  "/api/ai-tools/broken-links",
  "/api/ai-tools/universal-extract",
  "/api/ai-tools/robots-txt/fetch",
  "/api/ai-tools/core-web-vitals/check",
  "/api/ai-tools/citation-readiness/analyze",
  "/api/ai-tools/hreflang/fetch",
  "/api/ai-tools/og-preview/import",
  "/api/ai-tools/og-preview/image-check",
  "/api/ai-tools/serp-preview/import",
  "/api/ai-tools/backlink-verifier",
  "/api/ai-tools/brand-mentions",
  "/api/ai-tools/anchor-text-analyzer",
  "/api/ai-tools/internal-link-anchor-auditor",
  "/api/ai-tools/link-placement-quality-checker",
  "/api/ai-tools/semantic-entity-gap-analyzer",
  "/api/ai-tools/webpage-image-extractor",
  "/api/ai-tools/social-media-video-thumbnail-grabber",
  "/api/indexnow",
]);

export type PortableApiHandler = (
  body: Record<string, unknown>,
  init?: RequestInit,
  pathWithQuery?: string,
) => Promise<Response>;

const CUSTOM_API_HANDLERS = new Map<string, PortableApiHandler>();

export function registerPortableApiHandler(
  pathname: string,
  handler: PortableApiHandler,
): void {
  CUSTOM_API_HANDLERS.set(pathname, handler);
}

function getApiBaseUrl(): string {
  const meta = (
    window as unknown as {
      __STARTER_PACK_META__?: { apiBaseUrl?: string; toolsLibraryUrl?: string };
    }
  ).__STARTER_PACK_META__;
  const explicit = (meta?.apiBaseUrl || "").replace(/\/+$/, "");
  if (explicit) return explicit;
  try {
    return new URL(meta?.toolsLibraryUrl || "https://doitwithai.tools/tools").origin;
  } catch {
    return "https://doitwithai.tools";
  }
}

export async function forwardLiveUrlFetch(
  pathWithQuery: string,
  init?: RequestInit,
): Promise<Response> {
  const targetUrl = `${getApiBaseUrl()}${pathWithQuery}`;
  const method = (init?.method || (init?.body ? "POST" : "GET")).toUpperCase();
  const headers = new Headers(init?.headers || undefined);
  if (method !== "GET" && method !== "HEAD" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");
  try {
    return await nativeFetch(targetUrl, {
      method,
      headers,
      body: method === "GET" || method === "HEAD" ? undefined : init?.body,
      mode: "cors",
      credentials: "omit",
      signal: init?.signal,
    });
  } catch {
    return errorResponse(
      "Could not reach the live URL fetcher right now (check your internet connection, or the target site may block automated requests). Switch to the Paste HTML / Paste Text tab to audit 100% locally.",
      503,
      "LIVE_FETCH_UNAVAILABLE",
    );
  }
}

import {
  clusterInputSchema,
  clusterPrompt,
  validateClusterOutput,
} from "@/features/keyword-clustering/schema";
import {
  inputSchema as topicalInputSchema,
  prompt as topicalPrompt,
  validateOutput as validateTopicalOutput,
} from "@/features/topical-map/schema";
import {
  inputSchema as briefInputSchema,
  briefPrompt,
  validateOutput as validateBriefOutput,
} from "@/features/content-brief/schema";
import {
  reviewInput,
  validateReview,
} from "@/features/on-page-analyzer/review";
import { extractHtml } from "@/features/on-page-analyzer/server/extract";
import {
  buildDeterministicSnippetCandidates,
  inspectHtmlPassagesForSnippets,
} from "@/features/featured-snippet-optimizer/model";
import {
  assembleFullPitchText,
  buildBioBlock,
  buildDeterministicPitchVariations,
  type JournalistPitchInput,
  type PitchVariation,
} from "@/features/journalist-pitch-builder/model";
import {
  textMatches,
  reviewDestinations,
  selectReviewPassages,
  mergeSuggestions,
  validateSuggestions,
} from "@/features/internal-linking/core";
import { ensureStructuredSocialText } from "@/features/article-conversion/formats";

const w = window as unknown as { process?: { env: Record<string, string> } };
w.process = w.process || { env: {} };

document.documentElement.classList.add("dark");
document.documentElement.style.colorScheme = "dark";

export const nativeFetch = window.fetch.bind(window);

export function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function errorResponse(message: string, status = 422, code = "OFFLINE_ERROR"): Response {
  return jsonResponse({ error: { message, code } }, status);
}

export async function readRequestJson(init?: RequestInit): Promise<Record<string, unknown>> {
  if (!init?.body) return {};
  if (typeof init.body === "string") {
    return JSON.parse(init.body) as Record<string, unknown>;
  }
  return {};
}

async function handleOfflineApi(
  pathname: string,
  pathWithQuery: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    const body = await readRequestJson(init);

    // 0a. Per-tool modular BYOK handlers (zero cross-tool bundle bloat!)
    const customHandler = CUSTOM_API_HANDLERS.get(pathname);
    if (customHandler) {
      return await customHandler(body, init, pathWithQuery);
    }

    // 0b. Quietly stub background telemetry/broadcast calls (zero noisy console errors)
    if (pathname === "/api/tools/stats") {
      return jsonResponse({ likes: {}, runs: {} });
    }
    if (pathname === "/api/tools/usage") {
      return jsonResponse({ count: 0 });
    }
    if (pathname === "/api/broadcast") {
      return jsonResponse({ ok: true, items: [] });
    }

    // 1. Keyword Clustering (BYOK AI)
    if (pathname === "/api/ai-tools/keyword-clustering") {
      const parsed = clusterInputSchema.safeParse(body);
      if (!parsed.success) {
        return errorResponse("Provide 2–80 unique keywords and review the optional fields.", 422);
      }
      const p = clusterPrompt(parsed.data);
      const { data, provider, model } = await generateByokJson<unknown>({
        system: p.system,
        user: p.user,
        schemaHint: `{ "clusters": [{ "label": "concise English group name (3-100 chars)", "primaryId": "k1", "keywordIds": ["k1", "k2"], "intent": "informational|commercial|transactional|navigational|mixed|unclear", "pageType": "guide|tutorial|comparison|product or service|category|reference|needs review", "focus": "actionable content focus (15-500 chars)", "rationale": "grouping explanation (15-350 chars)", "review": "concrete human review question (10-350 chars)" }], "unassigned": [{ "keywordId": "k3", "reason": "specific reason (10-250 chars)" }], "review": ["specific overall review note 1 (10-300 chars)", "specific overall review note 2 (10-300 chars)"] }`,
        maxTokens: 5000,
        nativeFetch,
      });
      const result = validateClusterOutput(data, parsed.data.keywords);
      return jsonResponse({ result, meta: { provider, model, offline: true } });
    }

    // 2. Topical Map Generator (BYOK AI)
    if (pathname === "/api/ai-tools/topical-map") {
      const parsed = topicalInputSchema.safeParse(body);
      if (!parsed.success) {
        return errorResponse("Provide a seed topic or project brief within the field limits.", 422);
      }
      const p = topicalPrompt(parsed.data);
      const { data, provider, model } = await generateByokJson<unknown>({
        system: p.system,
        user: p.user,
        schemaHint: `{ "nodes": [{ "id": "n1", "parentId": null, "title": "Root topic (max 100 chars)", "keyword": "distinct keyword idea (max 120 chars)", "relatedKeywords": ["phrase 1", "phrase 2"], "intent": "informational|commercial|transactional|navigational|mixed|unclear", "format": "hub|guide|tutorial|comparison|landing page|reference", "focus": "reader-focused content focus (max 500 chars)", "why": "explain root scope or relationship to parent (max 300 chars)" }, { "id": "n2", "parentId": "n1", "title": "Pillar 1", "keyword": "distinct pillar 1 keyword", "relatedKeywords": ["phrase A", "phrase B"], "intent": "informational", "format": "hub", "focus": "pillar scope", "why": "core theme under root" }, { "id": "n3", "parentId": "n2", "title": "Supporting topic 1", "keyword": "distinct supporting keyword 1", "relatedKeywords": ["subphrase 1", "subphrase 2"], "intent": "informational", "format": "guide", "focus": "specific reader task", "why": "supports pillar n2" }], "review": ["Specific review note 1 (10-300 chars)", "Specific review note 2 (10-300 chars)"] } — Return ONLY exact keys { "nodes", "review" } (strict schema: no extra keys). Use sequential IDs n1, n2, n3... with exactly one root (parentId: null). Compact: 2-3 pillars under n1, each with 2-3 children (7-13 total). Expanded: 3-4 pillars under n1, each with 3-5 children (13-25 total). Every child node MUST have 2-4 relatedKeywords, and every node MUST have a unique title and unique keyword.`,
        maxTokens: 6500,
        nativeFetch,
      });
      const result = validateTopicalOutput(data, parsed.data);
      return jsonResponse({
        result,
        meta: { provider, model, metrics: "not-verified", offline: true },
      });
    }

    // 3. SEO Content Brief Generator (BYOK AI)
    if (pathname === "/api/ai-tools/content-brief") {
      const parsed = briefInputSchema.safeParse(body);
      if (!parsed.success) {
        return errorResponse("Provide a topic, audience, goal, and intent to generate a brief.", 422);
      }
      const p = briefPrompt(parsed.data);
      const { data, provider, model } = await generateByokJson<unknown>({
        system: p.system,
        user: p.user,
        schemaHint: `{ "title": "string (3-180 chars)", "readerTask": "string (3-400 chars)", "angle": "string (3-500 chars)", "scope": ["string (2-6 items)"], "sections": [{ "heading": "string (3-160 chars)", "instruction": "string (3-500 chars)", "evidenceNeeded": "string (3-300 chars)" }], "researchGaps": ["string (2-6 items)"], "linkPlan": [{ "index": 0, "placement": "string", "anchor": "string" }], "checklist": ["string (3-7 items)"] } — Include 3-8 sections. Only include linkPlan entries referencing valid 0-based indexes from input.links (otherwise return []).`,
        maxTokens: 4200,
        nativeFetch,
      });
      const result = validateBriefOutput(data, parsed.data);
      return jsonResponse({ result, meta: { provider, model, offline: true } });
    }

    // 4. On-Page AI Improve (BYOK AI)
    if (pathname === "/api/ai-tools/on-page/improve") {
      const { data } = await generateByokJson<{
        options: Array<{ text: string; reason: string }>;
      }>({
        system:
          "You are a careful page editor. Return three distinct plain-text alternatives for the selected field. Preserve meaning, names, numbers, and qualifiers. Never invent claims or statistics. No HTML or Markdown.",
        user: JSON.stringify(body),
        schemaHint: `{ "options": [{ "text": "string", "reason": "string" }, { "text": "string", "reason": "string" }, { "text": "string", "reason": "string" }] }`,
        maxTokens: 2000,
        nativeFetch,
      });
      const options = Array.isArray(data?.options) ? data.options.slice(0, 3) : [];
      if (!options.length) {
        return errorResponse("Could not generate improvement options. Try again.", 502);
      }
      return jsonResponse({ options });
    }

    // 5. On-Page & Citation Readiness Editorial Review (BYOK AI)
    if (pathname === "/api/ai-tools/on-page/review") {
      const parsed = reviewInput.safeParse(body);
      if (!parsed.success) {
        return errorResponse("No suitable content blocks were supplied for review.", 422);
      }
      const { data } = await generateByokJson<unknown>({
        system:
          "Review supplied page excerpts for a human editor. Assess clarity, opening answer capsules, alignment with page promise, claims needing sources, and unanswered reader tasks. Return at most 6 useful observations, each linked to an actual supplied blockId and an EXACT verbatim substring quote from that block. No Markdown or HTML.",
        user: JSON.stringify(parsed.data),
        schemaHint: `{ "summary": "string (15-400 chars)", "insights": [{ "blockId": "block:0", "quote": "exact verbatim substring from that block (8-220 chars)", "topic": "clarity|intent|evidence|coverage|answer-placement|standalone-context", "observation": "string (15-350 chars)", "action": "string (15-350 chars)" }] }`,
        maxTokens: 2400,
        nativeFetch,
      });
      const result = validateReview(data as Parameters<typeof validateReview>[0], parsed.data.blocks);
      return jsonResponse({ result, sampledBlocks: parsed.data.blocks.length });
    }

    // 6. On-Page Analyze (Paste HTML runs 100% locally; Public URL forwards to live CORS endpoint!)
    if (pathname === "/api/ai-tools/on-page/analyze") {
      const html = typeof body.html === "string" ? body.html : "";
      const url = typeof body.url === "string" ? body.url : "";
      if (html.trim()) {
        const result = extractHtml(html, /^https?:\/\//i.test(url) ? url : "");
        return jsonResponse({ result });
      }
      return forwardLiveUrlFetch(pathname, init);
    }

    // 7. Featured Snippet Optimizer (Deterministic + BYOK AI)
    if (pathname === "/api/ai-tools/featured-snippet-optimizer") {
      const targetQuery = String(body.targetQuery || "").trim();
      const coreFacts = String(body.coreFacts || "").trim();
      const audienceOrNiche = String(body.audienceOrNiche || "").trim();
      const contentOrHtml = String(body.contentOrHtml || "");
      const passages = inspectHtmlPassagesForSnippets(
        contentOrHtml || coreFacts,
        targetQuery,
      );
      const fallbackCandidates = buildDeterministicSnippetCandidates({
        targetQuery,
        coreFacts,
        audienceOrNiche,
      });

      if (!getActiveByokCredentials()) {
        return jsonResponse({
          passages,
          candidates: fallbackCandidates,
          provider: "deterministic",
        });
      }

      try {
        const { data, provider } = await generateByokJson<{
          recommendedHeading: string;
          paragraphSnippet: string;
          listIntro: string;
          listItems: Array<{ lead: string; detail: string }>;
          tableHeaders: [string, string, string];
          tableRows: Array<[string, string, string]>;
          aiOverviewCitationTip: string;
        }>({
          system:
            "You are a Google Featured Snippet & AI Overviews specialist. Produce an exact 45-58 word paragraph definition, a 4-6 item ordered list, and a 3-column comparison table using ONLY the supplied facts.",
          user: JSON.stringify({ targetQuery, coreFacts, audienceOrNiche }),
          schemaHint: `{ "recommendedHeading": "string", "paragraphSnippet": "45-58 word direct answer", "listIntro": "string", "listItems": [{ "lead": "string", "detail": "string" }], "tableHeaders": ["Col1", "Col2", "Col3"], "tableRows": [["a", "b", "c"]], "aiOverviewCitationTip": "string" }`,
          maxTokens: 2000,
          nativeFetch,
        });
        if (data?.paragraphSnippet) {
          return jsonResponse({
            passages,
            candidates: {
              ...fallbackCandidates,
              recommendedHeading: data.recommendedHeading || fallbackCandidates.recommendedHeading,
              paragraphSnippet: data.paragraphSnippet,
              listIntro: data.listIntro || fallbackCandidates.listIntro,
              listItems: Array.isArray(data.listItems) && data.listItems.length >= 3 ? data.listItems : fallbackCandidates.listItems,
              tableHeaders: Array.isArray(data.tableHeaders) && data.tableHeaders.length === 3 ? data.tableHeaders : fallbackCandidates.tableHeaders,
              tableRows: Array.isArray(data.tableRows) && data.tableRows.length >= 2 ? data.tableRows : fallbackCandidates.tableRows,
              aiOverviewCitationTip: data.aiOverviewCitationTip || fallbackCandidates.aiOverviewCitationTip,
            },
            provider,
          });
        }
      } catch {
        /* fall back cleanly to deterministic candidates */
      }
      return jsonResponse({
        passages,
        candidates: fallbackCandidates,
        provider: "deterministic",
      });
    }

    // 8. Journalist Pitch Builder (Deterministic + BYOK AI)
    if (pathname === "/api/ai-tools/journalist-pitch") {
      const input = body as unknown as JournalistPitchInput;
      const fallbackVariations = buildDeterministicPitchVariations(input);
      if (!getActiveByokCredentials()) {
        return jsonResponse({ variations: fallbackVariations, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<{
          angles: Array<{
            id: "direct-soundbite" | "contrarian-data" | "framework";
            subjectOptions: string[];
            credentialHook: string;
            quotableSoundbite: string;
            supportingPoints: string[];
          }>;
        }>({
          system:
            "You are a senior Digital PR & Journalist Relations Editor. Craft 3 distinct, quotable journalist pitch responses (direct-soundbite, contrarian-data, framework) strictly from the expert's supplied credentials, thesis, and proof points.",
          user: JSON.stringify(input),
          schemaHint: `{ "angles": [{ "id": "direct-soundbite", "subjectOptions": ["string", "string"], "credentialHook": "string", "quotableSoundbite": "string", "supportingPoints": ["string", "string", "string"] }] }`,
          maxTokens: 2200,
          nativeFetch,
        });
        if (Array.isArray(data?.angles) && data.angles.length > 0) {
          const bioBlock = buildBioBlock(input);
          const variations: PitchVariation[] = fallbackVariations.map((fb) => {
            const match = data.angles.find((a) => a.id === fb.id);
            if (!match) return fb;
            const merged = {
              ...fb,
              subjectOptions: match.subjectOptions?.length ? match.subjectOptions : fb.subjectOptions,
              credentialHook: match.credentialHook || fb.credentialHook,
              quotableSoundbite: match.quotableSoundbite || fb.quotableSoundbite,
              supportingPoints: match.supportingPoints?.length ? match.supportingPoints : fb.supportingPoints,
              bioBlock,
            };
            return {
              ...merged,
              fullPitchText: assembleFullPitchText({
                platform: input.platform,
                journalistName: input.journalistName,
                publicationOrOutlet: input.publicationOrOutlet,
                credentialHook: merged.credentialHook,
                quotableSoundbite: merged.quotableSoundbite,
                supportingPoints: merged.supportingPoints,
                bioBlock,
              }),
            };
          });
          return jsonResponse({ variations, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ variations: fallbackVariations, provider: "deterministic" });
    }

    // 9. Article Repurpose (Newsletter / LinkedIn Carousel / Social Posts)
    if (pathname === "/api/ai-tools/article-repurpose") {
      const format = String(body.format || "");
      const title = String(body.title || "").slice(0, 300);
      const source = String(body.source || "").slice(0, 500);
      const articleText = String(body.articleText || "").slice(0, 28000);
      if (!getActiveByokCredentials()) {
        requestOpenByokModal();
        if (format === "video-script") {
        const options = (body.options || {}) as { mode?: string; cta?: string };
        const mode = options.mode === "shorts" ? "shorts" : "youtube";
        const { data } = await generateByokJson<unknown>({
          system:
            "You are an expert YouTube and short-form video producer. Rewrite the supplied article into a natural spoken video script structured around Problem -> Solution -> Actionable Example. Pair every spoken sentence with a visualType (SCREENSHOT|INFOGRAPHIC|SPLIT COMPARISON|B-ROLL VIDEO|UI WALKTHROUGH|DATA CALLOUT|TALKING HEAD), specific visualDirection, and concise onScreenText.",
          user: `Article Title: ${title}\nSource: ${source}\nVideo Mode: ${mode === "shorts" ? "60-90s Vertical Shorts/Reels (6 punchy scenes)" : "Comprehensive YouTube Deep-Dive (8-12 scenes)"}\nClosing CTA: ${options.cta || "Read the full article."}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "scenes": [{ "title": "string", "beats": [{ "spokenSentence": "string", "visualType": "SCREENSHOT|INFOGRAPHIC|SPLIT COMPARISON|B-ROLL VIDEO|UI WALKTHROUGH|DATA CALLOUT|TALKING HEAD", "visualDirection": "string", "onScreenText": "string" }] }] }`,
          maxTokens: 4500,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      if (format === "podcast-script") {
        const options = (body.options || {}) as { format?: string };
        const mode = options.format === "solo" ? "solo" : "cohost";
        const { data } = await generateByokJson<unknown>({
          system:
            "You are an experienced podcast producer. Turn the supplied article into a natural, conversational podcast episode script with 4-6 showNotes and 8-14 spoken segments.",
          user: `Article Title: ${title}\nSource: ${source}\nPodcast Mode: ${mode === "solo" ? "Solo Host Monologue" : "Two Co-Hosts (Host A & Host B)"}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "showNotes": ["string"], "segments": [{ "speaker": "Host A", "topic": "string", "dialogue": "string", "cue": "string" }] }`,
          maxTokens: 4500,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      return jsonResponse({ fallback: true });
      }
      if (format === "newsletter") {
        const { data } = await generateByokJson<unknown>({
          system:
            "You are a senior B2B newsletter editor. Transform the article into a sharp, scannable email newsletter with 3-5 subject options, preheader, intro, whyItMatters, 3-6 takeaways, 3-6 actionable sections, and a checklist.",
          user: `Title: ${title}\nSource: ${source}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "subjectOptions": ["string"], "preheader": "string", "intro": "string", "whyItMatters": "string", "takeaways": ["string"], "sections": [{ "heading": "string", "summary": "string", "actionItem": "string" }], "checklist": ["string"] }`,
          maxTokens: 4000,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      if (format === "linkedin-carousel" || format === "carousel") {
        const { data } = await generateByokJson<unknown>({
          system:
            "You are a B2B LinkedIn carousel strategist. Turn this article into 7-10 punchy visual carousel slides (cover, point, comparison, cta) with crisp headlines, highlight phrases, and short scannable cards.",
          user: `Title: ${title}\nSource: ${source}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "slides": [{ "kind": "cover|point|comparison|cta", "kicker": "string", "headline": "string", "highlightPhrase": "string", "body": "string", "cardLeftTitle": "string", "cardLeftBody": "string", "cardRightTitle": "string", "cardRightBody": "string", "bullets": ["string"], "footer": "string" }] }`,
          maxTokens: 4200,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      if (format === "social-posts") {
        const { data } = await generateByokJson<{
          posts: Array<{ platform: string; ideas: Array<{ label: string; hook: string; problemParagraph: string; bullets: string[]; closingInsight: string; ctaLine: string; hashtags: string[] }> }>;
        }>({
          system:
            "Craft 3 distinct social post ideas for LinkedIn, X / Twitter Thread, Facebook, Instagram, and Threads based strictly on the article.",
          user: `Title: ${title}\nSource: ${source}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "posts": [{ "platform": "LinkedIn", "ideas": [{ "label": "string", "hook": "string", "problemParagraph": "string", "bullets": ["string"], "closingInsight": "string", "ctaLine": "string", "hashtags": ["#tag"] }] }] }`,
          maxTokens: 4200,
          nativeFetch,
        });
        const formatted = (data?.posts || []).map((p) => ({
          platform: p.platform,
          ideas: (p.ideas || []).map((idea) => ({
            label: idea.label,
            content: ensureStructuredSocialText(
              [idea.hook, "", idea.problemParagraph, "", ...(idea.bullets || []).map((b) => `• ${b}`), "", idea.closingInsight, "", idea.ctaLine, "", (idea.hashtags || []).join(" ")].join("\n"),
              p.platform,
            ),
          })),
        }));
        return jsonResponse({ result: { posts: formatted } });
      }
      if (format === "video-script") {
        const options = (body.options || {}) as { mode?: string; cta?: string };
        const mode = options.mode === "shorts" ? "shorts" : "youtube";
        const { data } = await generateByokJson<unknown>({
          system:
            "You are an expert YouTube and short-form video producer. Rewrite the supplied article into a natural spoken video script structured around Problem -> Solution -> Actionable Example. Pair every spoken sentence with a visualType (SCREENSHOT|INFOGRAPHIC|SPLIT COMPARISON|B-ROLL VIDEO|UI WALKTHROUGH|DATA CALLOUT|TALKING HEAD), specific visualDirection, and concise onScreenText.",
          user: `Article Title: ${title}\nSource: ${source}\nVideo Mode: ${mode === "shorts" ? "60-90s Vertical Shorts/Reels (6 punchy scenes)" : "Comprehensive YouTube Deep-Dive (8-12 scenes)"}\nClosing CTA: ${options.cta || "Read the full article."}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "scenes": [{ "title": "string", "beats": [{ "spokenSentence": "string", "visualType": "SCREENSHOT|INFOGRAPHIC|SPLIT COMPARISON|B-ROLL VIDEO|UI WALKTHROUGH|DATA CALLOUT|TALKING HEAD", "visualDirection": "string", "onScreenText": "string" }] }] }`,
          maxTokens: 4500,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      if (format === "podcast-script") {
        const options = (body.options || {}) as { format?: string };
        const mode = options.format === "solo" ? "solo" : "cohost";
        const { data } = await generateByokJson<unknown>({
          system:
            "You are an experienced podcast producer. Turn the supplied article into a natural, conversational podcast episode script with 4-6 showNotes and 8-14 spoken segments.",
          user: `Article Title: ${title}\nSource: ${source}\nPodcast Mode: ${mode === "solo" ? "Solo Host Monologue" : "Two Co-Hosts (Host A & Host B)"}\n\nArticle:\n${articleText}`,
          schemaHint: `{ "showNotes": ["string"], "segments": [{ "speaker": "Host A", "topic": "string", "dialogue": "string", "cue": "string" }] }`,
          maxTokens: 4500,
          nativeFetch,
        });
        return jsonResponse({ result: data });
      }
      return jsonResponse({ fallback: true });
    }

    // 10. Internal Link Opportunity Finder (Offline Pasted Article + Destinations + BYOK AI)
    if (pathname === "/api/ai-tools/internal-linking") {
      const sourceUrl = String(body.sourceUrl || "").trim();
      const articleText = String(body.articleText || "").trim();
      const destinationUrls = Array.isArray(body.destinationUrls)
        ? (body.destinationUrls as string[]).filter(Boolean)
        : [];
      if (!articleText) {
        return errorResponse(
          "Offline mode cannot crawl live URLs due to browser CORS restrictions. Paste your article text into the optional Article Text box along with your destination URLs to find internal link opportunities offline.",
          422,
          "OFFLINE_CORS",
        );
      }
      const paragraphs = articleText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter((p) => p.length > 25);
      const source = {
        url: sourceUrl || "https://example.com/article",
        title: paragraphs[0]?.slice(0, 80) || "Draft Article",
        paragraphs,
        existingLinks: new Set<string>(),
      };
      const destinations = destinationUrls.slice(0, 60).map((u) => {
        const slugTitle = u
          .replace(/^https?:\/\/[^/]+/, "")
          .replace(/[-_/]+/g, " ")
          .trim();
        return {
          url: u,
          title: slugTitle || u,
          paragraphs: [slugTitle || u],
          existingLinks: new Set<string>(),
        };
      });
      let suggestions = textMatches(source as never, destinations as never);
      const shortlist = reviewDestinations(source as never, destinations as never);
      const passages = selectReviewPassages(source as never, shortlist as never);
      let aiReviewed = false;
      if (shortlist.length && passages.length && getActiveByokCredentials()) {
        try {
          const { data } = await generateByokJson<{
            suggestions: Array<{
              destinationUrl: string;
              paragraphIndex: number;
              anchorText: string;
              reason: string;
            }>;
          }>({
            system:
              "You are an internal-link editor. Recommend at most 5 genuinely useful internal links using ONLY the supplied destination URLs and exact existing anchor substrings from the indexed source paragraphs.",
            user: JSON.stringify({
              source: { url: source.url, title: source.title, paragraphs: passages },
              destinations: shortlist.map((d) => ({ url: d.url, title: d.title })),
            }),
            schemaHint: `{ "suggestions": [{ "destinationUrl": "string", "paragraphIndex": 0, "anchorText": "exact substring", "reason": "string" }] }`,
            maxTokens: 1400,
            nativeFetch,
          });
          const reviewed = validateSuggestions(
            data as never,
            source as never,
            destinations as never,
            "AI reviewed",
          );
          suggestions = mergeSuggestions(suggestions, reviewed);
          aiReviewed = true;
        } catch {
          /* keep deterministic textMatches */
        }
      }
      return jsonResponse({
        report: {
          sourceUrl: source.url,
          sourceTitle: source.title,
          checkedDestinations: destinations.length,
          alreadyLinkedCount: 0,
          aiReviewed,
          suggestions,
          notes: [
            "Analyzed offline from your pasted article text and destination URL slugs.",
          ],
        },
      });
    }

    // 11. Read-only live URL-fetch routes -> forward to BRAND_CONFIG.apiBaseUrl (CORS-enabled!)
    if (PORTABLE_LIVE_URL_ROUTES.has(pathname)) {
      return forwardLiveUrlFetch(pathWithQuery, init);
    }

    // 12. Any other unmapped server route -> calm fallback message
    return errorResponse(
      "This action requires a server connection. Try the Paste HTML / Paste Text tab or open the live web version.",
      422,
      "LOCAL_MODE_FALLBACK",
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Offline tool request failed.";
    return errorResponse(msg, 500, "OFFLINE_BYOK_ERROR");
  }
}

window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  try {
    let pathname = "";
    let pathWithQuery = "";
    if (typeof input === "string") {
      if (input.startsWith("/api/")) {
        pathWithQuery = input;
        pathname = input.split("?")[0];
      }
    } else if (input instanceof URL && input.pathname.startsWith("/api/")) {
      pathname = input.pathname;
      pathWithQuery = `${input.pathname}${input.search}`;
    } else if (typeof Request !== "undefined" && input instanceof Request) {
      const u = new URL(input.url, window.location.href);
      if (u.pathname.startsWith("/api/")) {
        pathname = u.pathname;
        pathWithQuery = `${u.pathname}${u.search}`;
      }
    }

    if (pathname.startsWith("/api/")) {
      return handleOfflineApi(pathname, pathWithQuery || pathname, init);
    }
  } catch {
    /* fall through */
  }
  return nativeFetch(input, init);
};
