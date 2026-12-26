import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import * as cheerio from "cheerio";
import { z } from "zod";
import { fetchPublic } from "@/features/backlink-verifier/fetch.server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import {
  generateStudioStructured,
  getStudioBedrockKeys,
  getStudioBedrockRegion,
  getStudioGeminiKeys,
} from "./studio-llm-gateway.server";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "./cloudflare-bindings.server";
import { uploadStudioMediaToR2 } from "./media-storage.server";
import { normalizeApexHost } from "./domain-lock";
import {
  chunkKnowledgeText,
  extractYoutubeId,
  formatGlobalBrandRulesBlock,
  formatSelectiveVaultPromptBlock,
  type KnowledgeAssetKind,
  type KnowledgeAssetRecord,
  type KnowledgeAssetScope,
  type RetrievedVaultChunk,
} from "./knowledge-vault.types";

/**
 * Authority-First Brand Knowledge Vault & Selective Hybrid RAG Server Engine
 *
 * Guarantees:
 * 1. Strict multi-tenant isolation by `(user_id, site_id)` on every read, write, and RAG query.
 * 2. Embeddings: Gemini `text-embedding-004` (768-dim) primary -> AWS Bedrock `amazon.titan-embed-text-v2:0`
 *    (768-dim) failover -> graceful null (Postgres FTS OR-weighted fallback inside RPC!).
 * 3. Zero Supabase egress bloat: UI only lists lightweight metadata; chunks stay server-side until RAG RPC.
 * 4. Automatic SiteBrain KV cache invalidation whenever any Vault asset is created/edited/deleted.
 */

const assetEnrichmentSchema = z.object({
  summary: z.string().min(15).max(480),
  atomicFacts: z.array(z.string().min(10).max(240)).max(10).default([]),
  topicTags: z.array(z.string().min(2).max(48)).max(8).default([]),
  suggestedScope: z.enum(["always_on", "topic_scoped"]).default("topic_scoped"),
  suggestedPillar: z.string().max(120).optional(),
});

const visionAnalysisSchema = z.object({
  summary: z.string().min(15).max(480),
  atomicFacts: z.array(z.string().min(8).max(240)).max(8).default([]),
  topicTags: z.array(z.string().min(2).max(48)).max(8).default([]),
  altText: z.string().min(8).max(200),
  caption: z.string().min(8).max(180),
});

function formatPgVector(vec: number[]): string {
  return `[${vec.map((n) => (Number.isFinite(n) ? Number(n.toFixed(6)) : 0)).join(",")}]`;
}

/**
 * Generates a 768-dimensional semantic embedding using:
 *  1. Google Gemini `text-embedding-004` (primary — ultra-cheap / free tier)
 *  2. AWS Bedrock `amazon.titan-embed-text-v2:0` (768d failover)
 *  3. Graceful `null` fallback (Supabase RPC seamlessly falls back to Postgres FTS!)
 */
export async function generateStudioEmbedding768(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT",
): Promise<number[] | null> {
  const clean = (text || "").replace(/\s+/g, " ").trim().slice(0, 6000);
  if (clean.length < 4) return null;

  // 1. Primary: Google Gemini text-embedding-004 (768 dimensions)
  const geminiKeys = getStudioGeminiKeys();
  for (const key of geminiKeys.slice(0, 2)) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "models/text-embedding-004",
            content: { parts: [{ text: clean }] },
            taskType,
            outputDimensionality: 768,
          }),
          signal: AbortSignal.timeout(8_000),
        },
      );
      if (!res.ok) continue;
      const json = (await res.json()) as { embedding?: { values?: number[] } };
      const values = json?.embedding?.values;
      if (Array.isArray(values) && values.length === 768) {
        return values;
      }
    } catch {
      /* try next key / failover */
    }
  }

  // 2. Failover: AWS Bedrock Titan Embed Text v2 (768 dimensions)
  const bedrockKeys = getStudioBedrockKeys();
  if (bedrockKeys.length > 0) {
    const region = getStudioBedrockRegion();
    for (const apiKey of bedrockKeys.slice(0, 1)) {
      try {
        const res = await fetch(
          `https://bedrock-runtime.${region}.amazonaws.com/model/amazon.titan-embed-text-v2%3A0/invoke`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              inputText: clean,
              dimensions: 768,
              normalize: true,
            }),
            signal: AbortSignal.timeout(8_000),
          },
        );
        if (!res.ok) continue;
        const json = (await res.json()) as { embedding?: number[] };
        if (Array.isArray(json?.embedding) && json.embedding.length === 768) {
          return json.embedding;
        }
      } catch {
        /* graceful null fallback -> Postgres FTS */
      }
    }
  }

  return null;
}

/**
 * Invalidates the KV-cached Canonical Site Brain whenever a user updates their
 * Brand Knowledge Vault so Keywords, Writer, Social, and DoIt AI see updates immediately.
 */
export async function invalidateSiteBrainKvForVault(params: {
  userId: string;
  siteId: string;
  siteUrl?: string;
}): Promise<void> {
  const identities = new Set<string>([`${params.userId}:${params.siteId}`]);
  const apexHost = normalizeApexHost(params.siteUrl || "");
  if (apexHost) {
    identities.add(`${params.userId}:${apexHost}`);
  }
  const kvAlwaysOnKey = `studio:kvault:alwayson:v1:${createHash("sha256").update(`${params.userId}:${params.siteId}`).digest("hex").slice(0, 24)}`;
  await Promise.all([
    writeStudioKvJson(kvAlwaysOnKey, null, 60).catch(() => {}),
    ...Array.from(identities).map(async (ident) => {
      const kvKey = `studio:sitebrain:v1:${createHash("sha256").update(ident).digest("hex").slice(0, 24)}`;
      await writeStudioKvJson(kvKey, null, 60).catch(() => {});
    }),
  ]);
}

/**
 * Fetches readable text from a public URL using our SSRF-hardened `fetchPublic` helper.
 */
export async function extractReadableTextFromPublicUrl(rawUrl: string): Promise<{
  finalUrl: string;
  title: string;
  text: string;
}> {
  const fetched = await fetchPublic(rawUrl, { timeout: 12_000, maxDecodedBytes: 1_500_000 });
  const $ = cheerio.load(fetched.html || "");
  $("script, style, noscript, iframe, nav, footer, header, aside, svg, form").remove();

  const title =
    ($("meta[property='og:title']").attr("content") || $("title").text() || $("h1").first().text() || rawUrl)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);

  const mainRoot = $("article, main, [role='main']").first();
  const rootEl = mainRoot.length ? mainRoot : $("body");
  const parts: string[] = [];

  rootEl.find("h1, h2, h3, h4, p, li, blockquote, tr").each((_, el) => {
    const tag = (el.tagName || "").toLowerCase();
    const txt = $(el).text().replace(/\s+/g, " ").trim();
    if (!txt || txt.length < 15) return;
    if (tag === "h1" || tag === "h2") parts.push(`\n## ${txt}`);
    else if (tag === "h3" || tag === "h4") parts.push(`\n### ${txt}`);
    else if (tag === "li") parts.push(`- ${txt}`);
    else parts.push(txt);
  });

  const text = parts.join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 60_000);
  if (text.length < 80) {
    throw new Error("Could not extract enough readable text from this URL. Try pasting the text directly.");
  }
  return { finalUrl: fetched.url || rawUrl, title, text };
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function formatSecondsTs(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * 3-Tier Cloudflare-safe YouTube Transcript Extractor:
 * Fetches the public watch page, locates `captionTracks` (English preferred),
 * downloads timedtext XML, and formats timestamped transcript blocks `[02:15] ...`.
 * If captions are disabled or blocked, throws a clear user-friendly message prompting
 * manual transcript paste.
 */
export async function extractYoutubeTranscriptServer(rawUrl: string): Promise<{
  videoId: string;
  title: string;
  transcriptText: string;
}> {
  const videoId = extractYoutubeId(rawUrl);
  if (!videoId) {
    throw new Error("Enter a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...).");
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const res = await fetch(watchUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error("Could not fetch YouTube page right now. Paste the transcript text directly below.");
  }
  const html = await res.text();
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = decodeXmlEntities((titleMatch?.[1] || `YouTube Video ${videoId}`).replace(/\s*-\s*YouTube\s*$/i, ""));

  const tracksIdx = html.indexOf('"captionTracks":');
  if (tracksIdx === -1) {
    throw new Error(
      "Auto-captions were not accessible on this YouTube video. Paste the video transcript directly in the box below to index it.",
    );
  }

  const bracketStart = html.indexOf("[", tracksIdx);
  let depth = 0;
  let bracketEnd = -1;
  for (let i = bracketStart; i < Math.min(html.length, bracketStart + 40_000); i++) {
    if (html[i] === "[") depth += 1;
    else if (html[i] === "]") {
      depth -= 1;
      if (depth === 0) {
        bracketEnd = i;
        break;
      }
    }
  }
  if (bracketStart === -1 || bracketEnd === -1) {
    throw new Error("Could not parse YouTube caption tracks. Paste the transcript text directly below.");
  }

  const tracks = JSON.parse(html.slice(bracketStart, bracketEnd + 1)) as Array<{
    baseUrl?: string;
    languageCode?: string;
  }>;
  const chosen =
    tracks.find((t) => /^en/i.test(t.languageCode || "")) || tracks[0];
  if (!chosen?.baseUrl) {
    throw new Error("No captions found for this YouTube video. Paste the transcript directly below.");
  }

  const capRes = await fetch(chosen.baseUrl, { signal: AbortSignal.timeout(10_000) });
  if (!capRes.ok) {
    throw new Error("Failed to download YouTube captions. Paste the transcript directly below.");
  }
  const xml = await capRes.text();
  const segments: Array<{ ts: string; text: string }> = [];
  const segRe = /<text[^>]*start="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let m: RegExpExecArray | null;
  while ((m = segRe.exec(xml)) !== null) {
    const text = decodeXmlEntities(m[2] || "");
    if (text) segments.push({ ts: formatSecondsTs(Number(m[1] || 0)), text });
  }

  if (segments.length < 3) {
    throw new Error("Captions returned empty text. Paste the transcript directly below.");
  }

  // Group into readable ~30-second paragraphs with timestamps
  const grouped: string[] = [];
  let buf: string[] = [];
  let startTs = segments[0]!.ts;
  for (let i = 0; i < segments.length; i++) {
    buf.push(segments[i]!.text);
    if (buf.join(" ").length >= 420 || i === segments.length - 1) {
      grouped.push(`[${startTs}] ${buf.join(" ")}`);
      buf = [];
      if (segments[i + 1]) startTs = segments[i + 1]!.ts;
    }
  }

  return {
    videoId,
    title,
    transcriptText: grouped.join("\n\n").slice(0, 60_000),
  };
}

/**
 * Vision Image Indexing pass (Gemini Flash Vision) — extracts factual observations,
 * visible chart numbers/UI text, topical tags, WCAG alt text, and editorial caption.
 */
async function analyzeVaultImageWithVision(params: {
  title: string;
  userNotes?: string;
  mimeType: string;
  base64Data: string;
}): Promise<z.infer<typeof visionAnalysisSchema>> {
  const fallback: z.infer<typeof visionAnalysisSchema> = {
    summary: (params.userNotes || `Proprietary brand visual: ${params.title}`).slice(0, 420),
    atomicFacts: params.userNotes ? [params.userNotes.slice(0, 220)] : [],
    topicTags: params.title
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3)
      .slice(0, 6),
    altText: (params.userNotes || params.title).slice(0, 180),
    caption: params.title.slice(0, 160),
  };

  const geminiKeys = getStudioGeminiKeys();
  if (geminiKeys.length === 0) return fallback;

  const prompt = `Analyze this proprietary brand image titled "${params.title}"${params.userNotes ? ` (User notes: ${params.userNotes.slice(0, 400)})` : ""}.
Return ONLY raw JSON matching:
{
  "summary": "2-3 sentence factual description of what this screenshot, chart, or photo proves (15-480 chars)",
  "atomicFacts": ["verifiable visible metric, label, or step extracted strictly from the image (max 8 items)"],
  "topicTags": ["lowercase topical keywords for RAG retrieval (max 8)"],
  "altText": "concise accessible WCAG alt text describing the visual (max 180 chars)",
  "caption": "editorial figure caption suitable under an article heading (max 160 chars)"
}
Never invent numbers not visible in the image or user notes.`;

  for (const key of geminiKeys.slice(0, 2)) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: params.mimeType,
                      data: params.base64Data,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 1024,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(18_000),
        },
      );
      if (!res.ok) continue;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const raw = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      const parsed = visionAnalysisSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      /* fall through to deterministic fallback */
    }
  }
  return fallback;
}

/**
 * Extracts a compact Asset Summary, 5-10 verifiable atomic facts, and topic tags
 * using a fast low-cost Studio model (~$0.0005/upload). Fails open deterministically.
 */
async function enrichTextAssetMetadata(params: {
  title: string;
  assetKind: KnowledgeAssetKind;
  rawText: string;
  knownPillars?: string[];
}): Promise<z.infer<typeof assetEnrichmentSchema>> {
  const excerpt = (params.rawText || "").slice(0, 12_000);
  const deterministicFallback: z.infer<typeof assetEnrichmentSchema> = {
    summary: excerpt.replace(/\s+/g, " ").trim().slice(0, 340) || `Brand asset: ${params.title}`,
    atomicFacts: excerpt
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 35 && s.length <= 220 && /\d|%|client|result|step|must|avoid/i.test(s))
      .slice(0, 6),
    topicTags: Array.from(
      new Set(
        `${params.title} ${excerpt.slice(0, 600)}`
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 4 && !/^(this|that|with|from|have|will|your|about|into|their|they|there|what|when|where|which)$/.test(w)),
      ),
    ).slice(0, 6),
    suggestedScope: params.assetKind === "instruction" ? "always_on" : "topic_scoped",
  };

  try {
    const { data } = await generateStudioStructured({
      schema: assetEnrichmentSchema,
      schemaName: "brand_knowledge_asset_enrichment",
      systemPrompt:
        "You are a Knowledge Base Indexer for an Authority SEO Studio. Extract a crisp 2-sentence summary, up to 8 concrete verifiable atomic facts/stats/rules (NEVER invent numbers), up to 8 lowercase topicTags, suggestedScope ('always_on' ONLY for general brand voice/company rules, 'topic_scoped' for specific case studies/guides/videos/docs), and the best matching pillar if provided.",
      userPrompt: JSON.stringify({
        title: params.title,
        kind: params.assetKind,
        knownPillars: (params.knownPillars || []).slice(0, 8),
        contentSample: excerpt.slice(0, 7500),
      }),
      maxOutputTokens: 900,
      temperature: 0.15,
      compact: true,
      deadline: AbortSignal.timeout(12_000),
    });
    return assetEnrichmentSchema.parse(data);
  } catch {
    return deterministicFallback;
  }
}

export function mapAssetRow(row: Record<string, unknown>): KnowledgeAssetRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    siteId: String(row.site_id),
    title: String(row.title || "Untitled Asset"),
    assetKind: (row.asset_kind as KnowledgeAssetKind) || "document",
    scope: (row.scope as KnowledgeAssetScope) || "topic_scoped",
    sourceUrl: typeof row.source_url === "string" ? row.source_url : null,
    allowUrlCitation: Boolean(row.allow_url_citation),
    r2Key: typeof row.r2_key === "string" ? row.r2_key : null,
    publicImageUrl: typeof row.public_image_url === "string" ? row.public_image_url : null,
    allowImagePlacement: Boolean(row.allow_image_placement),
    imageAltText: typeof row.image_alt_text === "string" ? row.image_alt_text : null,
    imageCaption: typeof row.image_caption === "string" ? row.image_caption : null,
    topicTags: Array.isArray(row.topic_tags) ? (row.topic_tags as string[]) : [],
    pillarLabel: typeof row.pillar_label === "string" ? row.pillar_label : null,
    assetSummary: String(row.asset_summary || ""),
    atomicFacts: Array.isArray(row.atomic_facts)
      ? (row.atomic_facts as string[]).filter((s) => typeof s === "string")
      : [],
    charCount: Number(row.char_count || 0),
    chunkCount: Number(row.chunk_count || 0),
    status: (row.status as KnowledgeAssetRecord["status"]) || "ready",
    errorMessage: typeof row.error_message === "string" ? row.error_message : null,
    enabled: row.enabled !== false,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

/**
 * Lightweight list of Vault metadata rows for a single site (ZERO chunk bodies or vectors!).
 */
export async function listBrandKnowledgeAssets(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
}): Promise<KnowledgeAssetRecord[]> {
  const { data, error } = await params.supabase
    .from("studio_knowledge_assets")
    .select(
      "id,user_id,site_id,title,asset_kind,scope,source_url,allow_url_citation,r2_key,public_image_url,allow_image_placement,image_alt_text,image_caption,topic_tags,pillar_label,asset_summary,atomic_facts,char_count,chunk_count,status,error_message,enabled,created_at,updated_at",
    )
    .eq("user_id", params.userId)
    .eq("site_id", params.siteId)
    .order("updated_at", { ascending: false })
    .limit(120);

  if (error || !Array.isArray(data)) return [];
  return data.map((r) => mapAssetRow(r as Record<string, unknown>));
}

/**
 * Full multi-format ingestion pipeline (instruction / document / url / video / image).
 * Chunks text, generates 768d embeddings (when enabled by plan), writes rows, and
 * invalidates SiteBrain KV cache.
 */
export async function ingestBrandKnowledgeAsset(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  siteUrl?: string;
  knownPillars?: string[];
  enableVectorEmbeddings: boolean;
  assetKind: KnowledgeAssetKind;
  title?: string;
  scope?: KnowledgeAssetScope;
  rawText?: string;
  sourceUrl?: string;
  allowUrlCitation?: boolean;
  pillarLabel?: string;
  // Image upload fields
  imageBase64?: string;
  imageMimeType?: string;
  allowImagePlacement?: boolean;
  imageNotes?: string;
}): Promise<KnowledgeAssetRecord> {
  let finalTitle = (params.title || "").trim();
  let finalSourceUrl = (params.sourceUrl || "").trim() || null;
  let extractedText = (params.rawText || "").trim();
  let r2Key: string | null = null;
  let publicImageUrl: string | null = null;
  let imageAltText: string | null = null;
  let imageCaption: string | null = null;
  let assetSummary = "";
  let atomicFacts: string[] = [];
  let topicTags: string[] = [];
  let resolvedScope: KnowledgeAssetScope =
    params.scope || (params.assetKind === "instruction" ? "always_on" : "topic_scoped");
  let resolvedPillar = params.pillarLabel?.trim() || null;

  if (params.assetKind === "url") {
    if (!finalSourceUrl) throw new Error("Provide a valid public http(s) URL.");
    if (!extractedText || extractedText.length < 60) {
      const scraped = await extractReadableTextFromPublicUrl(finalSourceUrl);
      finalSourceUrl = scraped.finalUrl;
      if (!finalTitle) finalTitle = scraped.title;
      extractedText = scraped.text;
    }
  } else if (params.assetKind === "video") {
    if (finalSourceUrl && (!extractedText || extractedText.length < 60)) {
      const yt = await extractYoutubeTranscriptServer(finalSourceUrl);
      if (!finalTitle) finalTitle = yt.title;
      extractedText = yt.transcriptText;
    }
    if (!extractedText || extractedText.length < 40) {
      throw new Error("Provide a YouTube URL with captions or paste the video transcript.");
    }
  } else if (params.assetKind === "image") {
    if (!params.imageBase64 || !params.imageMimeType) {
      throw new Error("Image file payload and MIME type are required.");
    }
    const cleanB64 = params.imageBase64.replace(/^data:[^;]+;base64,/, "");
    const bytes = Uint8Array.from(Buffer.from(cleanB64, "base64"));
    const upload = await uploadStudioMediaToR2({
      userId: params.userId,
      siteId: params.siteId,
      kind: "article-image",
      mimeType: params.imageMimeType,
      bytes,
    });
    r2Key = upload.r2Key;
    publicImageUrl = upload.publicUrl || null;
    if (!finalTitle) finalTitle = "Brand Visual Evidence";

    const vision = await analyzeVaultImageWithVision({
      title: finalTitle,
      userNotes: params.imageNotes || extractedText,
      mimeType: params.imageMimeType,
      base64Data: cleanB64,
    });
    assetSummary = vision.summary;
    atomicFacts = vision.atomicFacts;
    topicTags = vision.topicTags;
    imageAltText = vision.altText;
    imageCaption = vision.caption;
    extractedText = [
      `Visual Evidence: ${finalTitle}`,
      vision.summary,
      vision.atomicFacts.length ? `Visible Facts:\n- ${vision.atomicFacts.join("\n- ")}` : "",
      params.imageNotes ? `Author Notes: ${params.imageNotes}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  } else {
    if (!extractedText || extractedText.length < 20) {
      throw new Error("Provide at least 20 characters of content.");
    }
  }

  if (!finalTitle) {
    finalTitle =
      params.assetKind === "instruction"
        ? "Custom Editorial Rules"
        : extractedText.split(/\n/)[0]!.slice(0, 90) || "Brand Knowledge Asset";
  }

  if (params.assetKind !== "image") {
    const enriched = await enrichTextAssetMetadata({
      title: finalTitle,
      assetKind: params.assetKind,
      rawText: extractedText,
      knownPillars: params.knownPillars,
    });
    assetSummary = enriched.summary;
    atomicFacts = enriched.atomicFacts;
    topicTags = enriched.topicTags;
    if (!params.scope) {
      resolvedScope = params.assetKind === "instruction" ? "always_on" : enriched.suggestedScope;
    }
    if (!resolvedPillar && enriched.suggestedPillar) {
      resolvedPillar = enriched.suggestedPillar;
    }
  }

  const contentHash = createHash("sha256").update(extractedText).digest("hex").slice(0, 32);
  const chunks = chunkKnowledgeText({
    title: finalTitle,
    rawText: extractedText,
    maxChunks: params.assetKind === "instruction" ? 4 : 36,
  });

  // Insert asset metadata row first
  const { data: insertedAsset, error: assetErr } = await params.supabase
    .from("studio_knowledge_assets")
    .insert({
      user_id: params.userId,
      site_id: params.siteId,
      title: finalTitle.slice(0, 180),
      asset_kind: params.assetKind,
      scope: resolvedScope,
      source_url: finalSourceUrl,
      allow_url_citation: Boolean(params.allowUrlCitation),
      r2_key: r2Key,
      public_image_url: publicImageUrl,
      allow_image_placement:
        params.assetKind === "image" ? Boolean(params.allowImagePlacement) : false,
      image_alt_text: imageAltText,
      image_caption: imageCaption,
      topic_tags: topicTags,
      pillar_label: resolvedPillar,
      asset_summary: assetSummary.slice(0, 500),
      atomic_facts: atomicFacts,
      content_hash: contentHash,
      char_count: extractedText.length,
      chunk_count: chunks.length,
      status: "ready",
      enabled: true,
    })
    .select("*")
    .single();

  if (assetErr || !insertedAsset) {
    throw new Error(assetErr?.message || "Failed to save knowledge asset.");
  }

  // Generate embeddings in bounded batches (concurrency 4) when enabled
  const chunkRows: Array<Record<string, unknown>> = [];
  const BATCH = 4;
  for (let i = 0; i < chunks.length; i += BATCH) {
    const slice = chunks.slice(i, i + BATCH);
    const embeddings = await Promise.all(
      slice.map((ch) =>
        params.enableVectorEmbeddings
          ? generateStudioEmbedding768(ch.content, "RETRIEVAL_DOCUMENT")
          : Promise.resolve(null),
      ),
    );
    slice.forEach((ch, idx) => {
      const emb = embeddings[idx];
      chunkRows.push({
        asset_id: insertedAsset.id,
        user_id: params.userId,
        site_id: params.siteId,
        chunk_index: ch.chunkIndex,
        section_heading: ch.sectionHeading,
        timestamp_label: ch.timestampLabel || null,
        content: ch.content,
        token_estimate: ch.tokenEstimate,
        ...(emb ? { embedding: formatPgVector(emb) } : {}),
      });
    });
  }

  if (chunkRows.length > 0) {
    const { error: chunkErr } = await params.supabase
      .from("studio_knowledge_chunks")
      .insert(chunkRows);
    if (chunkErr) {
      // Mark asset failed cleanly so orphan chunks never corrupt retrieval
      await params.supabase
        .from("studio_knowledge_assets")
        .update({ status: "failed", error_message: chunkErr.message.slice(0, 240) })
        .eq("id", insertedAsset.id);
      throw new Error(`Failed to index chunks: ${chunkErr.message}`);
    }
  }

  await invalidateSiteBrainKvForVault({
    userId: params.userId,
    siteId: params.siteId,
    siteUrl: params.siteUrl,
  });

  return mapAssetRow(insertedAsset as Record<string, unknown>);
}

/**
 * Relevance-Gated Selective Hybrid RAG Retrieval for Writer, Copilot, Social & Auditors.
 * - Uses authenticated RPC (`search_brand_knowledge_rag_auth`) or service-role RPC (`search_brand_knowledge_rag`).
 * - Returns `[]` cleanly when the site has no matching assets (zero prompt bloat!).
 */
export async function retrieveSelectiveBrandKnowledge(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  queryText: string;
  matchCount?: number;
  minSimilarity?: number;
  useVector?: boolean;
  useServiceRoleRpc?: boolean;
  excludeAssetIds?: string[];
  onlyAssetIds?: string[];
}): Promise<RetrievedVaultChunk[]> {
  if (!params.siteId || !params.queryText?.trim()) return [];

  const queryEmbedding = params.useVector
    ? await generateStudioEmbedding768(params.queryText, "RETRIEVAL_QUERY")
    : null;

  const rpcName = params.useServiceRoleRpc
    ? "search_brand_knowledge_rag"
    : "search_brand_knowledge_rag_auth";

  const rpcArgs = params.useServiceRoleRpc
    ? {
        p_user_id: params.userId,
        p_site_id: params.siteId,
        p_query_text: params.queryText.slice(0, 600),
        p_query_embedding: queryEmbedding ? formatPgVector(queryEmbedding) : null,
        p_match_count: params.matchCount ?? 8,
        p_min_similarity: params.minSimilarity ?? 0.42,
      }
    : {
        p_site_id: params.siteId,
        p_query_text: params.queryText.slice(0, 600),
        p_query_embedding: queryEmbedding ? formatPgVector(queryEmbedding) : null,
        p_match_count: params.matchCount ?? 8,
        p_min_similarity: params.minSimilarity ?? 0.42,
      };

  const { data, error } = await params.supabase.rpc(rpcName, rpcArgs);
  if (error || !Array.isArray(data)) return [];

  const excludeSet = new Set(params.excludeAssetIds || []);
  const onlySet =
    params.onlyAssetIds && params.onlyAssetIds.length > 0
      ? new Set(params.onlyAssetIds)
      : null;

  return (data as Array<Record<string, unknown>>)
    .filter((row) => {
      const aid = String(row.asset_id || "");
      if (excludeSet.has(aid)) return false;
      if (onlySet && !onlySet.has(aid)) return false;
      const cos = Number(row.cosine_similarity || 0);
      const fts = Number(row.fts_rank || 0);
      // Hard dual relevance floor: prevents weakly related docs from polluting prompts
      return cos >= (params.minSimilarity ?? 0.42) || fts >= 0.04;
    })
    .map((row) => ({
      chunkId: String(row.chunk_id),
      assetId: String(row.asset_id),
      assetTitle: String(row.asset_title || "Brand Asset"),
      assetKind: (row.asset_kind as KnowledgeAssetKind) || "document",
      sourceUrl: typeof row.source_url === "string" ? row.source_url : null,
      allowUrlCitation: Boolean(row.allow_url_citation),
      publicImageUrl: typeof row.public_image_url === "string" ? row.public_image_url : null,
      allowImagePlacement: Boolean(row.allow_image_placement),
      imageAltText: typeof row.image_alt_text === "string" ? row.image_alt_text : null,
      sectionHeading: String(row.section_heading || ""),
      timestampLabel: typeof row.timestamp_label === "string" ? row.timestamp_label : null,
      content: String(row.content || ""),
      cosineSimilarity: Number(row.cosine_similarity || 0),
      ftsRank: Number(row.fts_rank || 0),
      rrfScore: Number(row.rrf_score || 0),
    }));
}

/**
 * Loads Tier-1 Always-On Global Brand Rules & Proof summary (KV-cached 10 minutes per user+site).
 */
export async function loadAlwaysOnBrandRulesBlock(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  avoidPhrases?: string[];
}): Promise<{ block: string; totalEnabledAssets: number; topicSummaries: string[] }> {
  const kvKey = `studio:kvault:alwayson:v1:${createHash("sha256").update(`${params.userId}:${params.siteId}`).digest("hex").slice(0, 24)}`;
  const cached = await readStudioKvJson<{
    instructionTexts: string[];
    alwaysOnSummaries: Array<{ title: string; assetSummary: string }>;
    totalEnabledAssets: number;
    topicSummaries: string[];
  }>(kvKey).catch(() => null);

  if (cached) {
    return {
      block: formatGlobalBrandRulesBlock({
        editorialRulesText: cached.instructionTexts.join("\n"),
        alwaysOnAssets: cached.alwaysOnSummaries,
        avoidPhrases: params.avoidPhrases,
      }),
      totalEnabledAssets: cached.totalEnabledAssets,
      topicSummaries: cached.topicSummaries,
    };
  }

  const assets = await listBrandKnowledgeAssets({
    supabase: params.supabase,
    userId: params.userId,
    siteId: params.siteId,
  });
  const enabled = assets.filter((a) => a.enabled && a.status === "ready");
  const alwaysOn = enabled.filter((a) => a.scope === "always_on");

  const instructionAssetIds = alwaysOn
    .filter((a) => a.assetKind === "instruction")
    .map((a) => a.id)
    .slice(0, 3);

  let instructionTexts: string[] = [];
  if (instructionAssetIds.length > 0) {
    const { data: chunks } = await params.supabase
      .from("studio_knowledge_chunks")
      .select("content")
      .eq("user_id", params.userId)
      .eq("site_id", params.siteId)
      .in("asset_id", instructionAssetIds)
      .order("chunk_index", { ascending: true })
      .limit(6);
    if (Array.isArray(chunks)) {
      instructionTexts = chunks.map((c) =>
        String((c as { content?: string }).content || "").replace(/^Source:[^\n]+\n/, ""),
      );
    }
  }

  const alwaysOnSummaries = alwaysOn
    .filter((a) => a.assetKind !== "instruction")
    .slice(0, 3)
    .map((a) => ({ title: a.title, assetSummary: a.assetSummary }));

  const topicSummaries = enabled
    .filter((a) => a.scope === "topic_scoped")
    .slice(0, 8)
    .map((a) => `${a.title}${a.topicTags.length ? ` [${a.topicTags.slice(0, 4).join(", ")}]` : ""}: ${a.assetSummary.slice(0, 140)}`);

  await writeStudioKvJson(
    kvKey,
    {
      instructionTexts,
      alwaysOnSummaries,
      totalEnabledAssets: enabled.length,
      topicSummaries,
    },
    600,
  ).catch(() => {});

  return {
    block: formatGlobalBrandRulesBlock({
      editorialRulesText: instructionTexts.join("\n"),
      alwaysOnAssets: alwaysOnSummaries,
      avoidPhrases: params.avoidPhrases,
    }),
    totalEnabledAssets: enabled.length,
    topicSummaries,
  };
}

/**
 * Service-role convenience wrapper for Durable Object / server pipelines where
 * `userId` and `siteId` have already been verified by server-stamped auth.
 * Always fails open on missing config or timeout so writing never blocks.
 */
export async function retrieveVaultForServiceRole(params: {
  userId: string;
  siteId: string;
  queryText: string;
  matchCount?: number;
  minSimilarity?: number;
  useVector?: boolean;
  excludeAssetIds?: string[];
  timeoutMs?: number;
}): Promise<RetrievedVaultChunk[]> {
  if (!params.userId || !params.siteId || !params.queryText?.trim()) return [];
  const supabase = createSupabaseServiceClient();
  if (!supabase) return [];
  try {
    const work = retrieveSelectiveBrandKnowledge({
      supabase,
      userId: params.userId,
      siteId: params.siteId,
      queryText: params.queryText,
      matchCount: params.matchCount ?? 6,
      minSimilarity: params.minSimilarity ?? 0.42,
      useVector: params.useVector ?? true,
      useServiceRoleRpc: true,
      excludeAssetIds: params.excludeAssetIds,
    });
    const timeoutMs = params.timeoutMs ?? 4_500;
    return await Promise.race([
      work,
      new Promise<RetrievedVaultChunk[]>((resolve) => setTimeout(() => resolve([]), timeoutMs)),
    ]);
  } catch {
    return [];
  }
}

export async function loadAlwaysOnBrandRulesForServiceRole(params: {
  userId: string;
  siteId: string;
  avoidPhrases?: string[];
  timeoutMs?: number;
}): Promise<{ block: string; totalEnabledAssets: number; topicSummaries: string[] }> {
  const empty = { block: "", totalEnabledAssets: 0, topicSummaries: [] as string[] };
  if (!params.userId || !params.siteId) return empty;
  const supabase = createSupabaseServiceClient();
  if (!supabase) return empty;
  try {
    const work = loadAlwaysOnBrandRulesBlock({
      supabase,
      userId: params.userId,
      siteId: params.siteId,
      avoidPhrases: params.avoidPhrases,
    });
    const timeoutMs = params.timeoutMs ?? 3_500;
    return await Promise.race([
      work,
      new Promise<typeof empty>((resolve) => setTimeout(() => resolve(empty), timeoutMs)),
    ]);
  } catch {
    return empty;
  }
}

export { formatSelectiveVaultPromptBlock };
