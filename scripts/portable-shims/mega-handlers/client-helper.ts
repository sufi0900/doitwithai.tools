/**
 * Zero-bloat helper for tools whose deterministic builder lives inside their own *Client.tsx.
 * Each tool's generated .entry.tsx passes its own already-bundled builder function here,
 * so NO tool ever pulls in another tool's React component.
 */
import {
  generateByokJson,
  generateByokText,
  getActiveByokCredentials,
} from "../starter-pack-byok";
import {
  jsonResponse,
  nativeFetch,
  registerPortableApiHandler,
} from "../starter-pack-runtime";

export function registerPackClientHandler<T extends object>(
  pathname: string,
  buildBase: (body: Record<string, unknown>) => T,
  systemPrompt?: string,
): void {
  registerPortableApiHandler(pathname, async (body) => {
    const basePack = buildBase(body);
    if (!systemPrompt || !getActiveByokCredentials()) {
      return jsonResponse({ ok: true, pack: basePack });
    }
    try {
      const { data } = await generateByokJson<Partial<T>>({
        system: systemPrompt,
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `Preserve the exact JSON keys and types of:\n${JSON.stringify(basePack).slice(0, 4200)}`,
        maxTokens: 3800,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ ok: true, pack: { ...basePack, ...data } });
      }
    } catch {
      /* clean fallback */
    }
    return jsonResponse({ ok: true, pack: basePack });
  });
}

export function registerArticleSummarizerClientHandler(
  buildSummaries: (
    title: string,
    keyword: string,
    text: string,
    targetWords: number,
  ) => {
    fiftyWordBox: string;
    tldrBullets: string[];
    htmlCalloutSnippet: string;
  },
): void {
  registerPortableApiHandler("/api/ai-tools/ai-article-summarizer", async (body) => {
    const title = String(body.title || body.articleTitle || "Article");
    const keyword = String(body.keyword || body.primaryKeyword || "");
    const text = String(body.text || body.articleText || "");
    const targetWords = Number(body.targetWords || 50);
    const summary = buildSummaries(title, keyword, text, targetWords);
    if (getActiveByokCredentials() && text.trim().length > 80) {
      try {
        const { data, provider } = await generateByokJson<{
          fiftyWordBox: string;
          tldrBullets: string[];
        }>({
          system:
            "You are an AEO (Answer Engine Optimization) Editor. Write a crisp 45-55 word direct-answer summary box and 4-5 sharp TL;DR bullets strictly from the supplied article.",
          user: text.slice(0, 16000),
          schemaHint: `{ "fiftyWordBox": "45-55 word standalone summary", "tldrBullets": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"] }`,
          maxTokens: 1600,
          nativeFetch,
        });
        if (data?.fiftyWordBox && Array.isArray(data?.tldrBullets)) {
          return jsonResponse({
            fiftyWordBox: data.fiftyWordBox,
            tldrBullets: data.tldrBullets,
            htmlCalloutSnippet: summary.htmlCalloutSnippet,
            sourceTier: `BYOK (${provider})`,
          });
        }
      } catch {
        /* fallback */
      }
    }
    return jsonResponse({
      fiftyWordBox: summary.fiftyWordBox,
      tldrBullets: summary.tldrBullets,
      htmlCalloutSnippet: summary.htmlCalloutSnippet,
      sourceTier: "Verified AEO 50-Word Citation Engine",
    });
  });
}

export function registerQuizClientHandler(
  buildQuiz: (
    title: string,
    text: string,
    count: number,
    difficulty: string,
  ) => unknown[],
): void {
  registerPortableApiHandler("/api/ai-tools/article-to-quiz-test-generator", async (body) => {
    const title = String(body.title || body.articleTitle || "Article");
    const text = String(body.text || body.articleText || "");
    const count = Number(body.count || body.questionCount || 6);
    const difficulty = String(body.difficulty || "intermediate");
    const questions = buildQuiz(title, text, count, difficulty);
    return jsonResponse({
      questions,
      sourceTier: "Verified Citation-Mapped Assessment Engine",
    });
  });
}

export function registerOriginalityClientHandler(
  analyze: (
    draft: string,
    competitorNotes: string,
    firstHandProof: string,
  ) => { wordCount: number; humanizedFullDraft: string; [k: string]: unknown },
): void {
  registerPortableApiHandler("/api/ai-tools/seo-originality-plagiarism-checker", async (body) => {
    const draft = String(body.draft || body.text || body.content || "");
    const competitorNotes = String(body.competitorNotes || "");
    const firstHandProof = String(body.firstHandProof || "");
    const report = analyze(draft, competitorNotes, firstHandProof);
    let aiPolishedDraft = report.humanizedFullDraft;
    if (getActiveByokCredentials() && draft.trim().length > 40) {
      try {
        const res = await generateByokText({
          system:
            "You are a senior human editorial rewriter. Rewrite the supplied draft so it reads naturally with varied sentence cadence, crisp specificity, and zero AI-cliché phrasing while preserving 100% of facts.",
          user: draft.slice(0, 12000),
          maxTokens: 3200,
          nativeFetch,
        });
        if (res.text) aiPolishedDraft = res.text;
      } catch {
        /* keep deterministic */
      }
    }
    return jsonResponse({
      report,
      aiPolishedDraft,
      aiAuditSummary: `Analyzed ${report.wordCount} words locally.`,
    });
  });
}

export function registerSourcePdfClientHandler(
  synthesize: (
    headline: string,
    keyword: string,
    s1: string,
    s2: string,
    s3: string,
  ) => {
    fullMarkdownArticle: string;
    citationMatrix: unknown;
  },
): void {
  registerPortableApiHandler("/api/ai-tools/source-pdf-to-article-generator", async (body) => {
    const headline = String(body.headline || body.title || "Research Article");
    const keyword = String(body.keyword || body.primaryKeyword || "");
    const s1 = String(body.source1 || body.s1 || "");
    const s2 = String(body.source2 || body.s2 || "");
    const s3 = String(body.source3 || body.s3 || "");
    const deterministic = synthesize(headline, keyword, s1, s2, s3);
    let articleMarkdown = deterministic.fullMarkdownArticle;
    let sourceTier = "Deterministic Multi-Source Citation Engine";
    if (getActiveByokCredentials()) {
      try {
        const res = await generateByokText({
          system:
            "You are a Senior Research Editor. Synthesize the supplied source excerpts into a clear, publication-ready Markdown article with H2/H3 structure and inline source citations. Never fabricate statistics.",
          user: JSON.stringify(body).slice(0, 18000),
          maxTokens: 4800,
          nativeFetch,
        });
        if (res.text) {
          articleMarkdown = res.text;
          sourceTier = `BYOK (${res.provider})`;
        }
      } catch {
        /* fallback */
      }
    }
    return jsonResponse({
      articleMarkdown,
      citationMatrix: deterministic.citationMatrix,
      sourceTier,
    });
  });
}
