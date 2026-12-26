/**
 * Mega Pack Modular BYOK Handlers — AI SEO, GEO & Marketing Agents (13 endpoints)
 * Runs exact deterministic builders immediately (works even without an API key!)
 * and automatically upgrades output via user's BYOK key when configured.
 */
import { generateByokJson, getActiveByokCredentials } from "../starter-pack-byok";
import {
  jsonResponse,
  nativeFetch,
  registerPortableApiHandler,
} from "../starter-pack-runtime";

import {
  buildDeterministicGeoCitationPack,
  type GeoCitationInput,
} from "@/features/ai-citation-geo-agent/model";
import {
  buildDeterministicSeoOptimizerPack,
  type SeoOptimizerAgentInput,
} from "@/features/seo-optimizer-ai-agent/model";
import {
  buildDeterministicSerpContentGapPack,
  type SerpContentGapInput,
} from "@/features/serp-content-gap-agent/model";
import {
  buildDeterministicOnPageRepairPack,
  type OnPageRepairInput,
} from "@/features/on-page-repair-agent/model";
import {
  buildDeterministicOmnichannelPack,
  type OmnichannelMarketingInput,
} from "@/features/omnichannel-marketing-agent/model";
import {
  buildDeterministicMarketingCampaignPack,
  type MarketingCampaignAgentInput,
} from "@/features/ai-marketing-campaign-agent/model";
import {
  buildDeterministicSupportAgentPack,
  type SupportAgentBuilderInput,
} from "@/features/ai-support-agent-builder/model";
import {
  buildDeterministicClientIntakePack,
  type ClientIntakeAgentInput,
} from "@/features/client-intake-lead-agent/model";
import {
  buildDeterministicNoCodeWorkflowPack,
  type NoCodeWorkflowPlannerInput,
} from "@/features/no-code-workflow-agent-planner/model";
import {
  buildDeterministicWhatsappInstagramPack,
  type WhatsappInstagramStudioInput,
} from "@/features/whatsapp-instagram-ai-agent-studio/model";
import { buildDeterministicGeoPromptMatrix } from "@/features/ai-brand-visibility-prompt-generator/model";

async function upgradePackWithByok<T extends object>(
  base: T,
  system: string,
  userPayload: unknown,
): Promise<{ pack: T; provider: string }> {
  if (!getActiveByokCredentials()) {
    return { pack: base, provider: "deterministic" };
  }
  try {
    const { data, provider } = await generateByokJson<Partial<T>>({
      system,
      user: JSON.stringify(userPayload).slice(0, 14000),
      schemaHint: `Return a JSON object preserving the exact keys and types of this template (upgrading the copy with sharper, deeper, non-generic insights):\n${JSON.stringify(base).slice(0, 5000)}`,
      maxTokens: 4500,
      nativeFetch,
    });
    if (data && typeof data === "object") {
      return { pack: { ...base, ...data }, provider };
    }
  } catch {
    /* clean deterministic fallback */
  }
  return { pack: base, provider: "deterministic" };
}

export function registerAiCitationGeoAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/ai-citation-geo-agent", async (body) => {
    const fallback = buildDeterministicGeoCitationPack(body as unknown as GeoCitationInput);
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are an AI Search & Generative Engine Optimization (GEO) architect. Upgrade the directAnswerDefinitionHtml, comparisonFactMatrixMarkdown, and quotablePassages using ONLY grounded facts from the user's input.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerSeoOptimizerAiAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/seo-optimizer-ai-agent", async (body) => {
    const fallback = buildDeterministicSeoOptimizerPack(body as unknown as SeoOptimizerAgentInput);
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are an autonomous Principal SEO Engineer. Upgrade this optimization pack with concrete, high-impact title/meta/heading rewrites and prioritized fixes.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerSerpContentGapAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/serp-content-gap-agent", async (body) => {
    const fallback = buildDeterministicSerpContentGapPack(body as unknown as SerpContentGapInput);
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are a SERP Competitive Intelligence & Information Gain Strategist. Upgrade the detectedIntentSummary, missingSubtopicGaps, peopleAlsoAskBlocks, and compiledOutrankBlueprintMarkdown.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerOnPageRepairAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/on-page-repair-agent", async (body) => {
    const fallback = buildDeterministicOnPageRepairPack(body as unknown as OnPageRepairInput);
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are a Technical & On-Page SEO Repair Agent. Upgrade the repair actions and rewrites while preserving exact output structure.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerOmnichannelMarketingAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/omnichannel-marketing-agent", async (body) => {
    const fallback = buildDeterministicOmnichannelPack(body as unknown as OmnichannelMarketingInput);
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are an Omnichannel Growth Marketing Director. Upgrade the campaign angles, channel assets, and compiledCampaignBundleMarkdown.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerAiMarketingCampaignAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/ai-marketing-campaign-agent", async (body) => {
    const fallback = buildDeterministicMarketingCampaignPack(
      body as unknown as MarketingCampaignAgentInput,
    );
    const { pack, provider } = await upgradePackWithByok(
      fallback,
      "You are a Full-Funnel AI Marketing Strategist. Upgrade the campaign messaging, audience hooks, and execution plan.",
      body,
    );
    return jsonResponse({ pack, provider });
  });
}

export function registerAiSupportAgentBuilderHandler(): void {
  registerPortableApiHandler("/api/ai-tools/ai-support-agent-builder", async (body) => {
    const pack = buildDeterministicSupportAgentPack(body as unknown as SupportAgentBuilderInput);
    return jsonResponse({ pack, provider: "deterministic" });
  });
}

export function registerClientIntakeLeadAgentHandler(): void {
  registerPortableApiHandler("/api/ai-tools/client-intake-lead-agent", async (body) => {
    const pack = buildDeterministicClientIntakePack(body as unknown as ClientIntakeAgentInput);
    return jsonResponse({ pack, provider: "deterministic" });
  });
}

export function registerNoCodeWorkflowAgentPlannerHandler(): void {
  registerPortableApiHandler("/api/ai-tools/no-code-workflow-agent-planner", async (body) => {
    const pack = buildDeterministicNoCodeWorkflowPack(
      body as unknown as NoCodeWorkflowPlannerInput,
    );
    return jsonResponse({ pack, provider: "deterministic" });
  });
}

export function registerWhatsappInstagramAiAgentStudioHandler(): void {
  registerPortableApiHandler("/api/ai-tools/whatsapp-instagram-ai-agent-studio", async (body) => {
    const pack = buildDeterministicWhatsappInstagramPack(
      body as unknown as WhatsappInstagramStudioInput,
    );
    return jsonResponse({ pack, provider: "deterministic" });
  });
}

export function registerAiBrandVisibilityPromptGeneratorHandler(): void {
  registerPortableApiHandler(
    "/api/ai-tools/ai-brand-visibility-prompt-generator",
    async (body) => {
      const fallback = buildDeterministicGeoPromptMatrix(body as never);
      const { pack, provider } = await upgradePackWithByok(
        fallback,
        "You are an AI Brand Visibility & GEO Specialist. Generate realistic, non-branded buyer discovery prompts across ChatGPT, Perplexity, Claude, and Google AI Overviews.",
        body,
      );
      return jsonResponse({ pack, provider });
    },
  );
}

export function registerAiModeLlmSeoTrackerHandler(): void {
  registerPortableApiHandler("/api/ai-tools/ai-mode-llm-seo-tracker", async (body) => {
    const targetQuery = String(body.targetQuery || body.keyword || "your target query").trim();
    const fallbackAudit = {
      headline: `AI Mode & LLM Citation Upgrade Plan for "${targetQuery}"`,
      powerAnswerRewrite: `${targetQuery} is best addressed by leading with a direct, verifiable 45-word answer capsule backed by concrete benchmarks, named entities, and clear comparison criteria so AI Overviews and LLM engines can extract and cite your passage cleanly.`,
      entityGapFixes: [
        `Add a 40-60 word answer-first summary immediately below the H1 explicitly defining ${targetQuery}.`,
        "Include a 3-column HTML comparison table contrasting key criteria, benchmarks, and trade-offs.",
        "Cite verifiable first-party metrics, methodology details, and author credentials in the top 30% of the page.",
      ],
      comparisonRowMarkdown: `| Dimension | Generic Page | AI-Citation Ready Page |\n|---|---|---|\n| Opening Answer | Buried after intro fluff | 45-word standalone definition |\n| Evidence | Vague claims | Concrete metrics & named entities |`,
    };
    if (!getActiveByokCredentials()) {
      return jsonResponse({ ok: true, audit: fallbackAudit });
    }
    try {
      const { data } = await generateByokJson<typeof fallbackAudit>({
        system:
          "You are a Google AI Mode & LLM Search Citation Auditor. Return a concise, high-impact GEO upgrade plan based strictly on the supplied page data.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `{ "headline": "10-180 chars", "powerAnswerRewrite": "40-550 chars", "entityGapFixes": ["fix 1", "fix 2", "fix 3"], "comparisonRowMarkdown": "markdown table" }`,
        maxTokens: 2200,
        nativeFetch,
      });
      if (data?.headline && data?.powerAnswerRewrite) {
        return jsonResponse({ ok: true, audit: { ...fallbackAudit, ...data } });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ ok: true, audit: fallbackAudit });
  });
}

export function registerClaudeCopilotSeoAnalyzerHandler(): void {
  registerPortableApiHandler("/api/ai-tools/claude-copilot-seo-analyzer", async (body) => {
    const kw = String(body.targetKeyword || body.keyword || "your topic").trim();
    const fallbackUpgrade = {
      optimizedTitle: `${kw}: Practical Framework & Benchmarks`.slice(0, 62),
      optimizedMetaDescription: `Master ${kw} with step-by-step frameworks, verified benchmarks, and actionable checklists designed for search rankings and AI citations.`.slice(0, 158),
      powerAnswerBlock: `${kw} succeeds when you align direct searcher intent, clean heading hierarchy, and verifiable proof points in the opening section so both human readers and AI answer engines can extract clear answers immediately.`,
      recommendedH2s: [
        `What ${kw} Actually Requires Today`,
        `Step-by-Step Implementation Framework`,
        `Key Benchmarks & Common Pitfalls to Avoid`,
        `Verification Checklist & Next Actions`,
      ],
    };
    if (!getActiveByokCredentials()) {
      return jsonResponse({ ok: true, upgrade: fallbackUpgrade });
    }
    try {
      const { data } = await generateByokJson<typeof fallbackUpgrade>({
        system:
          "You are an SEO & AI Search Optimization Editor. Produce an optimized title (max 62 chars), meta description (130-158 chars), a 45-60 word power answer block, and 4 sharp H2 headings.",
        user: JSON.stringify(body).slice(0, 12000),
        schemaHint: `{ "optimizedTitle": "20-65 chars", "optimizedMetaDescription": "120-162 chars", "powerAnswerBlock": "40-500 chars", "recommendedH2s": ["H2 1", "H2 2", "H2 3", "H2 4"] }`,
        maxTokens: 2200,
        nativeFetch,
      });
      if (data?.optimizedTitle && Array.isArray(data?.recommendedH2s)) {
        return jsonResponse({ ok: true, upgrade: { ...fallbackUpgrade, ...data } });
      }
    } catch {
      /* fallback */
    }
    return jsonResponse({ ok: true, upgrade: fallbackUpgrade });
  });
}
