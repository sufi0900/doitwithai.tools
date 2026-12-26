/**
 * Mega Pack Modular BYOK Handlers — Local SEO, Comparison, Cheatsheet & Calculators (10 endpoints)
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

import {
  buildDeterministicGbpPack,
  type GbpAuditInput,
} from "@/features/google-business-profile-auditor/model";
import {
  buildDeterministicReviewReplies,
  type ReviewResponseInput,
} from "@/features/google-review-response-generator/model";
import {
  buildDeterministicComparisonPage,
  type ComparisonInput,
} from "@/features/comparison-page-generator/model";
import {
  buildDeterministicCheatsheet,
  type CheatsheetInput,
} from "@/features/article-to-html-cheatsheet/model";

export function registerGoogleBusinessProfileAuditorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/google-business-profile-auditor", async (body) => {
    const fallback = buildDeterministicGbpPack(body as unknown as GbpAuditInput);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ optimizationPack: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are a Local SEO & Google Business Profile Specialist. Upgrade the GBP description, service list, Q&As, and local post ideas.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ optimizationPack: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ optimizationPack: fallback, provider: "deterministic" });
  });
}

export function registerGoogleReviewResponseGeneratorHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/google-review-response-generator",
    async (body) => {
      const fallback = buildDeterministicReviewReplies(
        body as unknown as ReviewResponseInput,
      );
      if (!getActiveByokCredentials()) {
        return jsonResponse({ replies: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<{
          replies: typeof fallback;
        }>({
          system:
            "You are a Local Reputation & Customer Experience Manager. Craft empathetic, natural, SEO-friendly Google review replies matching each tone.",
          user: JSON.stringify(body).slice(0, 10000),
          schemaHint: `{ "replies": ${JSON.stringify(fallback).slice(0, 2800)} }`,
          maxTokens: 2400,
          nativeFetch,
        });
        if (Array.isArray(data?.replies) && data.replies.length > 0) {
          return jsonResponse({ replies: data.replies, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ replies: fallback, provider: "deterministic" });
    },
  );
}

export function registerLocalSeoServicePagePlannerHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/local-seo-service-page-planner",
    async (body) => {
      const businessName = String(body.businessName || "Your Business").trim();
      const targetCity = String(body.targetCity || "your city").trim();
      const targetService = String(body.targetService || "local services").trim();
      const fallback = {
        localizedIntroParagraph: `${businessName} delivers reliable ${targetService} across ${targetCity}, tailored to local property requirements, scheduling expectations, and transparent upfront pricing. Every engagement starts with a clear on-site assessment and documented deliverables so ${targetCity} customers know exactly what to expect.`,
        localProofChecklist: [
          `Add 2–3 geo-tagged project photos from completed ${targetService} jobs in ${targetCity}.`,
          `Embed verified customer reviews mentioning ${targetCity} neighborhoods and ${targetService}.`,
          `Include local licensing, insurance details, and response-time guarantees for ${targetCity}.`,
          `Link cleanly to your Google Business Profile and nearby service-area pages.`,
        ],
        citySpecificFaqs: [
          {
            question: `How fast can ${businessName} schedule ${targetService} in ${targetCity}?`,
            answer: `Most ${targetCity} requests receive same-day confirmation and flexible scheduling windows based on urgency and project scope.`,
          },
          {
            question: `What affects ${targetService} pricing in ${targetCity}?`,
            answer: `Pricing depends on scope, materials, accessibility, and local code requirements—always confirmed in a written quote before work begins.`,
          },
          {
            question: `Which neighborhoods around ${targetCity} do you serve?`,
            answer: `We cover central ${targetCity} and surrounding neighborhoods with dedicated local technicians.`,
          },
        ],
      };
      if (!getActiveByokCredentials()) {
        return jsonResponse({ brief: fallback, provider: "deterministic" });
      }
      try {
        const { data, provider } = await generateByokJson<typeof fallback>({
          system:
            "You are a Local SEO City-Page Architect. Create a non-doorway, hyper-local service page brief with localizedIntroParagraph (120-520 chars), 4-5 localProofChecklist items, and 3-4 citySpecificFaqs.",
          user: JSON.stringify(body).slice(0, 8000),
          schemaHint: `{ "localizedIntroParagraph": "string", "localProofChecklist": ["string"], "citySpecificFaqs": [{ "question": "string", "answer": "string" }] }`,
          maxTokens: 2400,
          nativeFetch,
        });
        if (data?.localizedIntroParagraph) {
          return jsonResponse({ brief: { ...fallback, ...data }, provider });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ brief: fallback, provider: "deterministic" });
    },
  );
}

export function registerComparisonPageGeneratorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/comparison-page-generator", async (body) => {
    const fallback = buildDeterministicComparisonPage(body as unknown as ComparisonInput);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ comparison: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are a B2B Product Marketing & SEO Comparison Specialist. Upgrade the comparison verdict, feature table rows, pros/cons, and markdownOutput with balanced, factual buyer guidance.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 4200,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ comparison: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ comparison: fallback, provider: "deterministic" });
  });
}

export function registerArticleToHtmlCheatsheetHandler(): void {
  registerPortableApiHandler("/api/ai-tools/article-to-html-cheatsheet", async (body) => {
    const fallback = buildDeterministicCheatsheet(body as unknown as CheatsheetInput);
    if (!getActiveByokCredentials()) {
      return jsonResponse({ cheatsheet: fallback, provider: "deterministic" });
    }
    try {
      const { data, provider } = await generateByokJson<typeof fallback>({
        system:
          "You are an Editorial Infographics & Cheatsheet Designer. Upgrade the KPIs, step-by-step workflow, dosList, and dontsList strictly from the supplied article.",
        user: JSON.stringify(body).slice(0, 14000),
        schemaHint: `Preserve exact keys of:\n${JSON.stringify(fallback).slice(0, 3500)}`,
        maxTokens: 3200,
        nativeFetch,
      });
      if (data && typeof data === "object") {
        return jsonResponse({ cheatsheet: { ...fallback, ...data }, provider });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ cheatsheet: fallback, provider: "deterministic" });
  });
}

export function registerKeywordGoldenRatioCalculatorHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/keyword-golden-ratio-calculator",
    async (body) => {
      const fallback = {
        headline: "KGR Quick-Win Publishing Roadmap",
        summary:
          "Prioritize keywords with KGR <= 0.25 first to capture fast page-one traction, then cluster related modifiers into focused supporting hubs.",
        clusterPlan: [
          {
            groupName: "Immediate Quick Wins (KGR <= 0.25)",
            keywords: "Lowest allintitle competition targets from your batch",
            pageFormat: "Answer-First How-To Guide",
            suggestedTitle: "Step-by-Step Guide & Practical Checklist",
          },
          {
            groupName: "Secondary Growth Cluster (0.25 - 1.00)",
            keywords: "Mid-competition commercial & comparison phrases",
            pageFormat: "Comparison & Buying Guide",
            suggestedTitle: "Complete Comparison & Decision Framework",
          },
        ],
      };
      if (!getActiveByokCredentials()) {
        return jsonResponse({ ok: true, strategy: fallback });
      }
      try {
        const { data } = await generateByokJson<typeof fallback>({
          system:
            "You are an SEO Keyword Strategy Advisor. Organize the supplied KGR keyword rows into a 2-4 cluster publishing roadmap.",
          user: JSON.stringify(body).slice(0, 10000),
          schemaHint: `{ "headline": "string", "summary": "string", "clusterPlan": [{ "groupName": "string", "keywords": "string", "pageFormat": "string", "suggestedTitle": "string" }] }`,
          maxTokens: 2400,
          nativeFetch,
        });
        if (data?.clusterPlan?.length) {
          return jsonResponse({ ok: true, strategy: { ...fallback, ...data } });
        }
      } catch {
        /* fallback */
      }
      return jsonResponse({ ok: true, strategy: fallback });
    },
  );
}

export function registerSeoContentPricingCalculatorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/seo-content-pricing-calculator", async (body) => {
    const fallbackMemo =
      "Anchor your pricing around deliverable complexity, SME interview depth, and target conversion value rather than raw per-word rates. Bundle on-page optimization, schema markup, and internal linking into tiered retainers for predictable margin.";
    if (!getActiveByokCredentials()) {
      return jsonResponse({
        advisorMemo: fallbackMemo,
        sourceTier: "Deterministic Financial Benchmark Engine",
      });
    }
    try {
      const { text, provider } = await generateByokText({
        system:
          "You are an SEO Agency Pricing Consultant. Write a crisp 3-paragraph pricing justification and positioning memo based on the supplied calculator inputs.",
        user: JSON.stringify(body).slice(0, 6000),
        maxTokens: 1200,
        nativeFetch,
      });
      return jsonResponse({ advisorMemo: text, sourceTier: `BYOK (${provider})` });
    } catch {
      return jsonResponse({
        advisorMemo: fallbackMemo,
        sourceTier: "Deterministic Financial Benchmark Engine",
      });
    }
  });
}

export function registerSeoRoiCalculatorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/seo-roi-calculator", async (body) => {
    const fallbackMemo = {
      headline: "Executive SEO ROI Forecast & Execution Priorities",
      executiveSummary:
        "Projected organic traffic and conversion revenue indicate a strong payback window once high-intent pages reach top-5 visibility. Focus the first 90 days on bottom-of-funnel pages and technical indexation quick wins.",
      keyRecommendations: [
        "Prioritize commercial-intent landing pages with the shortest conversion path to accelerate payback.",
        "Improve CTR on existing positions 4-15 via title/meta upgrades for near-term traffic lift.",
        "Track pipeline attribution monthly against content production spend to refine topic ROI.",
      ],
      riskMitigation:
        "De-risk ramp time by validating conversion rate assumptions on 5 pilot pages before scaling full monthly volume.",
    };
    if (!getActiveByokCredentials()) {
      return jsonResponse({ ok: true, memo: fallbackMemo });
    }
    try {
      const { data } = await generateByokJson<typeof fallbackMemo>({
        system:
          "You are a B2B SEO CFO & Growth Advisor. Produce an executive ROI memo strictly grounded in the supplied financial inputs.",
        user: JSON.stringify(body).slice(0, 8000),
        schemaHint: `{ "headline": "string", "executiveSummary": "string", "keyRecommendations": ["rec 1", "rec 2", "rec 3"], "riskMitigation": "string" }`,
        maxTokens: 2000,
        nativeFetch,
      });
      if (data?.headline) {
        return jsonResponse({ ok: true, memo: { ...fallbackMemo, ...data } });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ ok: true, memo: fallbackMemo });
  });
}

export function registerAiAutomationRoiCalculatorHandler(): void {
  registerPortableApiHandler("/api/ai-tools/ai-automation-roi-calculator", async (body) => {
    return jsonResponse({
      ok: true,
      received: body,
      sourceTier: "Deterministic AI Automation ROI Engine",
    });
  });
}

export function registerAiWorkflowBlueprintGeneratorHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/ai-workflow-blueprint-generator",
    async (body) => {
      return jsonResponse({
        ok: true,
        received: body,
        sourceTier: "Verified Make/Zapier/n8n Workflow Blueprint Engine",
      });
    },
  );
}
