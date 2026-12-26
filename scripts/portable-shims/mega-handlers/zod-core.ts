/**
 * Mega Pack Modular BYOK Handlers — Strict Zod Core SEO Tools (12 endpoints)
 * Each register*() function is independently importable and tree-shakeable so
 * each built tool .html file only bundles the exact handler it needs.
 */
import { generateByokJson } from "../starter-pack-byok";
import {
  errorResponse,
  forwardLiveUrlFetch,
  jsonResponse,
  nativeFetch,
  registerPortableApiHandler,
} from "../starter-pack-runtime";

import {
  inputSchema as kwInputSchema,
  researchPrompt,
  validateOutput as validateKwOutput,
} from "@/features/keyword-research/schema";
import {
  outlineInputSchema,
  outlinePrompt,
  validateOutline,
} from "@/features/article-outline/schema";
import {
  inputSchema as audInputSchema,
  audiencePrompt,
  validateOutput as validateAudOutput,
} from "@/features/audience-research/schema";
import {
  inputSchema as faqInputSchema,
  prepareSource as prepareFaqSource,
  faqPrompt,
  validateOutput as validateFaqOutput,
} from "@/features/faq-generator/schema";
import {
  inputSchema as intentInputSchema,
  intentPrompt,
  validateOutput as validateIntentOutput,
} from "@/features/search-intent/schema";
import {
  readabilityInputSchema,
  readabilityPrompt,
  validateReadability,
} from "@/features/readability/schema";
import {
  altInputSchema,
  altPrompt,
  validateAltOutput,
} from "@/features/alt-text/schema";
import {
  writingInputSchema,
  writingPrompt,
  validateWritingOutput,
} from "@/features/writing-tools/schema";
import {
  metaTitleInputSchema,
  metaTitleOutputSchema,
} from "@/features/meta-title-generator/schema";
import {
  buildMetaTitleUserPrompt,
  META_TITLE_SYSTEM_PROMPT,
} from "@/features/meta-title-generator/prompt";
import { LENS_ORDER } from "@/features/meta-title-generator/config";
import {
  slugInputSchema,
  slugOutputSchema,
  type SlugCandidate,
} from "@/features/slug-generator/schema";
import {
  buildSlugUserPrompt,
  SLUG_SYSTEM_PROMPT,
} from "@/features/slug-generator/prompt";
import { canonicalizeSlug } from "@/features/slug-generator/evaluator";
import {
  schemaAnalysisInputSchema,
  schemaAnalysisOutputSchema,
} from "@/features/schema-generator/schema";
import {
  buildSchemaAnalysisPrompt,
  SCHEMA_ANALYSIS_SYSTEM_PROMPT,
} from "@/features/schema-generator/prompt";
import { getSchemaDefinition } from "@/features/schema-generator/config";

export function registerKeywordResearchHandler(): void {
  registerPortableApiHandler("/api/ai-tools/keyword-research", async (body) => {
    const parsed = kwInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a valid seed topic and review optional fields.", 422);
    }
    const p = researchPrompt(parsed.data, []);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "summary": "concise strategic summary (15-500 chars)", "keywords": [{ "keyword": "search phrase", "question": false, "intent": "informational|commercial|transactional|navigational|mixed", "group": "cluster theme name", "format": "guide|tutorial|comparison|product or service|category|reference|checklist", "task": "specific reader task (15-240 chars)" }] } — Return 15-30 unique, high-relevance keywords.`,
      maxTokens: 5000,
      nativeFetch,
    });
    const result = validateKwOutput(data, parsed.data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerArticleOutlineHandler(): void {
  registerPortableApiHandler("/api/ai-tools/article-outline", async (body) => {
    const parsed = outlineInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a topic, audience, and outline preferences.", 422);
    }
    const p = outlinePrompt(parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "angle": "editorial angle (15-350 chars)", "h1": ["Option 1", "Option 2", "Option 3"], "introduction": { "options": ["Specific contextual intro heading 1", "Option 2"], "purpose": "section goal", "cover": ["point 1", "point 2"] }, "sections": [{ "options": ["Specific contextual H2 1", "Option 2"], "purpose": "goal", "cover": ["point 1", "point 2"], "subheadings": [{ "options": ["Specific H3"], "purpose": "goal", "cover": ["detail"] }] }], "closing": { "options": ["Specific closing H2 1", "Option 2"], "purpose": "goal", "cover": ["actionable takeaway"] }, "review": ["editorial check 1", "editorial check 2"] } — NEVER use bare generic headings like "Introduction", "Overview", or "Next Steps". Match section count to depth (focused: 4-5, balanced: 5-6, detailed: 7-8).`,
      maxTokens: 5200,
      nativeFetch,
    });
    const result = validateOutline(data, parsed.data.depth);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerAudienceResearchHandler(): void {
  registerPortableApiHandler("/api/ai-tools/audience-research", async (body) => {
    const parsed = audInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a product, service, or website description to analyze.", 422);
    }
    const p = audiencePrompt(parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "summary": "string", "offer": "string", "audienceClues": [{ "source": "Page copy|Pricing|Testimonials|Product features|Offer framing|User brief", "quote": "short quote", "meaning": "why it matters" }], "channelPlan": [{ "channel": "SEO & Search|LinkedIn|YouTube|Email & Newsletter|Communities & Forums|Short-Form Video", "audience": "who", "rationale": "why", "ideas": ["idea 1", "idea 2", "idea 3", "idea 4", "idea 5"], "experiment": "test", "metric": "KPI" }], "reviewNotes": ["note 1"], "segments": [{ "name": "segment", "fit": "why", "notFor": "who to exclude", "findings": [{ "topic": "string", "claim": "string", "evidence": "string", "confidence": "Observed|Inferred|Hypothesis" }], "proposedProfile": [{ "topic": "Role & context|Primary goal|Core blocker|Buying trigger|Success criteria", "summary": "string", "status": "Grounded|Proposed" }], "outreach": [{ "channel": "SEO & Search", "rationale": "string", "topic": "string", "contentIdea": "string", "format": "string", "experiment": "string", "metric": "string" }] }] }`,
      maxTokens: 6000,
      nativeFetch,
    });
    const result = validateAudOutput(data, parsed.data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerFaqGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/faq-generator", async (body) => {
    const parsed = faqInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide source content within the allowed limits.", 422);
    }
    const context = prepareFaqSource(parsed.data);
    const p = faqPrompt(parsed.data, context);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "items": [{ "question": "Clear question (8-220 chars)", "answer": "Grounded answer (or null if missing from source)", "evidence": [{ "passageId": 1, "quote": "EXACT verbatim substring from passage 1 (15-500 chars)" }], "missingReason": null }] } — Every evidence.quote MUST appear verbatim inside its referenced passageId.`,
      maxTokens: 4500,
      nativeFetch,
    });
    const result = validateFaqOutput(data, parsed.data, context);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerSearchIntentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/search-intent", async (body) => {
    const parsed = intentInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide 1 to 10 keywords (one per line).", 422);
    }
    const p = intentPrompt(parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "items": [{ "index": 0, "primary": "Informational|Navigational|Commercial|Transactional|Local|Mixed", "secondary": "Informational|Navigational|Commercial|Transactional|Local|None", "signals": ["signal 1"], "task": "what searcher wants", "format": "recommended page format", "angle": "best content angle", "nextStep": "next step CTA", "ambiguity": "optional ambiguity note or empty string" }] } — Return one item per input keyword index (0..N-1).`,
      maxTokens: 4200,
      nativeFetch,
    });
    const result = validateIntentOutput(data, parsed.data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerReadabilityHandler(): void {
  registerPortableApiHandler("/api/ai-tools/readability", async (body) => {
    const parsed = readabilityInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a text passage within the allowed length.", 422);
    }
    const p = readabilityPrompt(parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "candidates": [{ "approach": "Light edit", "text": "full revised text", "changes": ["change 1", "change 2"], "review": "editor note" }, { "approach": "Plain language", "text": "full revised text", "changes": ["change 1", "change 2"], "review": "editor note" }, { "approach": "Easy to scan", "text": "full revised text", "changes": ["change 1", "change 2"], "review": "editor note" }] }`,
      maxTokens: 5000,
      nativeFetch,
    });
    const result = validateReadability(data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerAltTextHandler(): void {
  registerPortableApiHandler("/api/ai-tools/alt-text", async (body) => {
    const parsed = altInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide an image description/context and purpose.", 422);
    }
    const p = altPrompt(parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "candidates": [{ "text": "concise alt text option 1", "explanation": "why this works" }, { "text": "concise alt text option 2", "explanation": "why this works" }, { "text": "concise alt text option 3", "explanation": "why this works" }], "extendedDescription": ${parsed.data.purpose === "complex" ? '"detailed long description"' : '""'}, "review": ["accessibility check 1", "accessibility check 2"] } — All 3 candidate texts must be distinct.`,
      maxTokens: 2500,
      nativeFetch,
    });
    const result = validateAltOutput(data, parsed.data.purpose);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerMetaDescriptionHandler(): void {
  registerPortableApiHandler("/api/ai-tools/meta-description", async (body) => {
    const parsed = writingInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a page brief of 40–5000 characters.", 422);
    }
    const p = writingPrompt("meta-description", parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "candidates": [{ "text": "135-158 char meta description", "approach": "Direct benefit", "explanation": "why it earns clicks" }] } — Return EXACTLY 6 distinct candidates.`,
      maxTokens: 2800,
      nativeFetch,
    });
    const result = validateWritingOutput(data, "meta-description", parsed.data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerH1HeadingHandler(): void {
  registerPortableApiHandler("/api/ai-tools/h1-heading", async (body) => {
    const parsed = writingInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Provide a page brief of 40–5000 characters.", 422);
    }
    const p = writingPrompt("h1-heading", parsed.data);
    const { data, provider, model } = await generateByokJson<unknown>({
      system: p.system,
      user: p.user,
      schemaHint: `{ "candidates": [{ "text": "clear H1 heading", "approach": "Clarity-first", "explanation": "why it fits search intent" }] } — Return EXACTLY 6 distinct candidates.`,
      maxTokens: 2600,
      nativeFetch,
    });
    const result = validateWritingOutput(data, "h1-heading", parsed.data);
    return jsonResponse({ result, meta: { provider, model, offline: true } });
  });
}

export function registerMetaTitleHandler(): void {
  registerPortableApiHandler("/api/ai-tools/meta-title", async (body) => {
    const parsed = metaTitleInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Please review the highlighted page-brief fields.", 422);
    }
    const { data, provider, model } = await generateByokJson<unknown>({
      system: META_TITLE_SYSTEM_PROMPT,
      user: buildMetaTitleUserPrompt(parsed.data),
      schemaHint: `{ "analysis": { "contentType": "string", "intent": "string", "audienceSummary": "string", "pagePromise": "string", "keywordStrategy": "string", "differentiator": "string", "recommendedDirection": "string", "assistantMessage": "40-650 chars" }, "groups": [{ "lens": "${LENS_ORDER[0]}", "summary": "string", "candidates": [{ "title": "SEO title", "rationale": "string", "fit": "string" }] }], "editorNotes": ["note 1", "note 2", "note 3"] } — Return EXACTLY 5 groups matching lenses in exact order: ${LENS_ORDER.join(", ")}.`,
      maxTokens: 4200,
      nativeFetch,
    });
    const result = metaTitleOutputSchema.parse(data);
    return jsonResponse({
      result,
      meta: { generatedAt: new Date().toISOString(), provider, model, remaining: 999 },
    });
  });
}

export function registerSlugHandler(): void {
  registerPortableApiHandler("/api/ai-tools/slug", async (body) => {
    const parsed = slugInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Please review the highlighted page-brief fields.", 422);
    }
    const { data, provider, model } = await generateByokJson<unknown>({
      system: SLUG_SYSTEM_PROMPT,
      user: buildSlugUserPrompt(parsed.data),
      schemaHint: `{ "analysis": { "pageType": "string", "searchIntent": "string", "coreTopic": "string", "primaryEntity": "string", "stableConcepts": ["a", "b"], "detailsCompressed": [{ "original": "string", "reason": "string" }], "summary": "40-520 chars", "recommendedDirection": "30-320 chars" }, "topRecommendation": { "slug": "clean-url-slug", "rationale": "string", "tradeoff": "string" }, "alternatives": { "concise": [{ "slug": "a", "rationale": "r", "tradeoff": "t" }, { "slug": "b", "rationale": "r", "tradeoff": "t" }], "keywordAligned": [{ "slug": "c", "rationale": "r", "tradeoff": "t" }, { "slug": "d", "rationale": "r", "tradeoff": "t" }], "intentLed": [{ "slug": "e", "rationale": "r", "tradeoff": "t" }, { "slug": "f", "rationale": "r", "tradeoff": "t" }] }, "editorNotes": ["note 1", "note 2", "note 3"] }`,
      maxTokens: 3600,
      nativeFetch,
    });
    const raw = slugOutputSchema.parse(data);
    const fix = (c: SlugCandidate): SlugCandidate => ({
      ...c,
      slug: canonicalizeSlug(c.slug) || c.slug,
    });
    const result = {
      ...raw,
      topRecommendation: fix(raw.topRecommendation),
      alternatives: {
        concise: raw.alternatives.concise.map(fix),
        keywordAligned: raw.alternatives.keywordAligned.map(fix),
        intentLed: raw.alternatives.intentLed.map(fix),
      },
    };
    return jsonResponse({
      result,
      meta: { generatedAt: new Date().toISOString(), provider, model, remaining: 999 },
    });
  });
}

export function registerSchemaAnalyzeHandler(): void {
  registerPortableApiHandler("/api/ai-tools/schema/analyze", async (body) => {
    const parsed = schemaAnalysisInputSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Review the page URL and context before analyzing.", 422);
    }
    const def = getSchemaDefinition(parsed.data.schemaType);
    const allowedPatterns: string[] = [
      "pageUrl",
      ...(def?.sections || []).flatMap((sec) => sec.fields.map((f) => f.id)),
      ...(def?.repeaters || []).flatMap((rep) =>
        rep.fields.map((f) => `${rep.id}.{zeroBasedIndex}.${f.id}`),
      ),
    ];
    let signals: {
      finalUrl: string;
      title: string;
      description: string;
      h1: string;
      headings: string[];
      canonicalUrl: string;
      imageUrl: string;
      siteName: string;
      existingSchemaTypes: string[];
      textExcerpt: string;
    } | null = null;

    if (parsed.data.pageUrl && /^https?:\/\//i.test(parsed.data.pageUrl)) {
      try {
        const res = await forwardLiveUrlFetch("/api/ai-tools/universal-extract", {
          method: "POST",
          body: JSON.stringify({ url: parsed.data.pageUrl }),
        });
        if (res.ok) {
          const ext = (await res.json()) as {
            url?: string;
            title?: string;
            headings?: string[];
            text?: string;
          };
          signals = {
            finalUrl: ext.url || parsed.data.pageUrl,
            title: ext.title || "",
            description: (ext.text || "").slice(0, 220),
            h1: ext.headings?.[0] || ext.title || "",
            headings: ext.headings || [],
            canonicalUrl: ext.url || parsed.data.pageUrl,
            imageUrl: "",
            siteName: "",
            existingSchemaTypes: [],
            textExcerpt: (ext.text || "").slice(0, 4000),
          };
        }
      } catch {
        /* continue with user-supplied context */
      }
    }

    const { data, provider, model } = await generateByokJson<unknown>({
      system: SCHEMA_ANALYSIS_SYSTEM_PROMPT,
      user: buildSchemaAnalysisPrompt(parsed.data, signals as never, allowedPatterns),
      schemaHint: `{ "suggestedType": "${parsed.data.schemaType}", "confidence": "high|medium|low", "rationale": "string", "suggestions": [{ "fieldId": "headline", "value": "string", "evidence": "string" }], "warnings": ["string"], "extracted": { "title": "string", "description": "string", "canonicalUrl": "string", "imageUrl": "string", "existingSchemaTypes": [] } }`,
      maxTokens: 4000,
      nativeFetch,
    });
    const analysis = schemaAnalysisOutputSchema.parse(data);
    return jsonResponse({
      analysis,
      meta: { provider, model, offline: true },
    });
  });
}
