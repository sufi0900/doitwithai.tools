import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioQuotaAvailable, consumeStudioQuotaOrReject } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES, canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { NextResponse } from "next/server";
import { logAiAgentTurn } from "@/lib/studio/ai-eval-logger.server";
import { z } from "zod";
import {
  ALL_LIVE_TOOLS,
  FOUNDER_MASTER_KNOWLEDGE,
  findMatchingArticles,
  findMatchingPrompts,
  findMatchingTools,
  findMatchingVisualsWithSanity,
} from "@/features/do-it-ai/server-knowledge";
import {
  checkStudioRateLimit,
  executeStudioGroundedSearch,
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  formatSiteBrainSystemBlock,
  loadCanonicalSiteBrain,
} from "@/lib/studio/site-brain.server";
import {
  formatSelectiveVaultPromptBlock,
  retrieveSelectiveBrandKnowledge,
} from "@/lib/studio/knowledge-vault.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const requestSchema = z.object({
  message: z.string().min(2).max(2500),
  threadSummary: z.string().max(1000).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .max(8)
    .default([]),
  siteContext: z
    .object({
      siteId: z.string().max(120).optional(),
      name: z.string().max(160).optional(),
      url: z.string().max(500).optional(),
      niche: z.string().max(300).optional(),
      audience: z.string().max(300).optional(),
      sitemapCount: z.number().optional(),
      seoScore: z.number().optional(),
      topKeywords: z.array(z.string().max(120)).max(12).optional(),
      openAuditIssues: z.array(z.string().max(200)).max(6).optional(),
    })
    .optional(),
  workspaceSnapshot: z
    .object({
      articleCount: z.number().int().min(0).default(0),
      articles: z
        .array(
          z.object({
            id: z.string().max(120),
            title: z.string().max(200),
            keyword: z.string().max(120).optional(),
            score: z.number().optional(),
            wordCount: z.number().optional(),
            status: z.string().max(40).optional(),
          }),
        )
        .max(10)
        .default([]),
      keywordCount: z.number().int().min(0).default(0),
      plannerCount: z.number().int().min(0).default(0),
      plannerItems: z
        .array(
          z.object({
            title: z.string().max(180),
            keyword: z.string().max(120).optional(),
            status: z.string().max(40).optional(),
          }),
        )
        .max(6)
        .default([]),
      pageOptimizationCount: z.number().int().min(0).default(0),
    })
    .optional(),
  selectedItemContext: z
    .object({
      kind: z.enum(["article", "social", "email"]),
      id: z.string().max(120),
      title: z.string().max(220),
      channel: z.string().max(60).optional(),
      content: z.string().max(4000),
    })
    .optional(),
});

const copilotReplySchema = z.object({
  reply: z.string().min(20).max(4600),
  updatedThreadSummary: z.string().max(900).optional(),
  improvedCopy: z
    .object({
      label: z.string().min(2).max(90),
      text: z.string().min(10).max(2800),
    })
    .optional(),
  selectableItems: z
    .array(
      z.object({
        kind: z.enum(["article", "social", "email"]),
        articleId: z.string().min(1).max(120),
        title: z.string().min(2).max(180),
        channel: z.string().max(40).optional(),
      }),
    )
    .max(4)
    .default([]),
  dashboardActions: z
    .array(
      z.object({
        label: z.string().min(3).max(70),
        href: z.string().min(7).max(220),
        description: z.string().max(120).optional(),
      }),
    )
    .max(3)
    .default([]),
  recommendedToolSlugs: z.array(z.string().max(80)).max(4).default([]),
  followUps: z.array(z.string().min(6).max(120)).min(2).max(3),
});

const ALLOWED_STUDIO_PREFIXES = [
  "/studio/overview",
  "/studio/writer",
  "/studio/keywords",
  "/studio/on-page",
  "/studio/technical",
  "/studio/off-page",
  "/studio/social",
  "/studio/email",
  "/studio/planner",
  "/studio/vault",
];

function sanitizeDashboardHref(rawHref: string): string | null {
  const clean = (rawHref || "").trim();
  if (!clean.startsWith("/studio/")) return null;
  if (
    !ALLOWED_STUDIO_PREFIXES.some(
      (prefix) =>
        clean === prefix ||
        clean.startsWith(`${prefix}?`) ||
        clean.startsWith(`${prefix}/`),
    )
  ) {
    return null;
  }
  return clean;
}

function shouldTriggerLiveWebResearch(
  message: string,
  hasSelectedItem: boolean,
): boolean {
  if (hasSelectedItem) return false;
  const q = message.toLowerCase();
  if (
    /^(how many|list my|show my|open my|navigate|improve my|rewrite my|fix my|edit my)\b/.test(
      q.trim(),
    )
  ) {
    return false;
  }
  return /\b(2025|2026|2027|latest|recent|current|update|algorithm|core update|competitor|serp|ranking|ai overview|ai overviews|google search|perplexity|chatgpt search|geo|ai visibility|stats|statistics|benchmark|trend|trends|regulation|policy|best practice)\b/i.test(
    q,
  );
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth)
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  const startedAt = Date.now();
  let capturedQuery = "";
  try {
    const limit = await checkStudioRateLimit(request, "studio-brand-copilot", {
      dailyLimit: 150,
      burstLimit: 20,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "DoIt AI rate limit reached. Please retry in a moment." },
        { status: 429 },
      );
    }

    const rawJson = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const sanitizedPayload: Record<string, unknown> = {
      ...rawJson,
      message: typeof rawJson.message === "string" ? rawJson.message.trim().slice(0, 2500) : "",
      ...(typeof rawJson.threadSummary === "string"
        ? { threadSummary: rawJson.threadSummary.slice(0, 1000) }
        : {}),
      history: Array.isArray(rawJson.history)
        ? rawJson.history.slice(-8).map((item: unknown) => {
            const rec = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
            return {
              role: rec.role === "assistant" ? "assistant" : "user",
              content: typeof rec.content === "string" ? rec.content.slice(0, 3900) : "",
            };
          })
        : [],
      ...(rawJson.selectedItemContext && typeof rawJson.selectedItemContext === "object"
        ? {
            selectedItemContext: {
              ...(rawJson.selectedItemContext as Record<string, unknown>),
              content:
                typeof (rawJson.selectedItemContext as Record<string, unknown>).content === "string"
                  ? ((rawJson.selectedItemContext as Record<string, unknown>).content as string).slice(0, 3900)
                  : "",
            },
          }
        : {}),
    };
    const body = requestSchema.parse(sanitizedPayload);
    capturedQuery = body.message;
    const moderation = moderateStudioInput({
      texts: [body.message, body.selectedItemContext?.content],
      route: "/api/studio/copilot",
      userId: auth.userId,
    });
    if (!moderation.allowed) {
      return NextResponse.json(
        { ok: false, code: moderation.code, error: moderation.message },
        { status: 422 },
      );
    }
    const copilotQuota = await checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "copilot_msg",
      domain: body.siteContext?.url || null,
    });
    if (!copilotQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: copilotQuota.reason || "QUOTA_EXCEEDED",
          error: copilotQuota.message,
          quotaExceeded: true,
          upgradeTarget: copilotQuota.upgradeTarget,
          used: copilotQuota.used,
          limit: copilotQuota.limit,
          periodEnd: copilotQuota.periodEnd,
        },
        { status: copilotQuota.httpStatus },
      );
    }
    const matchedTools = findMatchingTools(body.message, 6);
    const matchedPrompts = findMatchingPrompts(body.message, 3);
    const matchedArticles = findMatchingArticles(body.message, 3);

    const runLiveSearch =
      canUseLiveWebSerpResearch(copilotQuota.planTier) &&
      shouldTriggerLiveWebResearch(
        body.message,
        Boolean(body.selectedItemContext),
      );

    const [matchedVisuals, liveSearch] = await Promise.all([
      findMatchingVisualsWithSanity(body.message, 4).catch(() => []),
      runLiveSearch
        ? executeStudioGroundedSearch({
            query: `${body.message}${body.siteContext?.niche ? ` ${body.siteContext.niche.slice(0, 80)}` : ""}`.slice(
              0,
              220,
            ),
            brief: body.siteContext?.name
              ? `SEO and growth advice for ${body.siteContext.name} (${body.siteContext.url || ""})`
              : "Current SEO, AI visibility, and digital marketing best practices",
            timeoutMs: 8_000,
          }).catch(() => null)
        : Promise.resolve(null),
    ]);

    const liveWebSources = (liveSearch?.groundedSources || [])
      .filter(
        (s) =>
          s.url &&
          /^https?:\/\//i.test(s.url) &&
          !/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect/i.test(
            s.url,
          ),
      )
      .slice(0, 3)
      .map((s) => ({
        title: s.title || s.url,
        url: s.url,
      }));

    const formattedArticles = matchedArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      url: a.url,
      summary: a.summary,
      image: a.image || "",
      badge: a.badge || "Do It With AI Tools",
      category: a.category || "SEO Guide",
      ctaLabel: a.ctaLabel || "Read the step-by-step guide",
    }));

    const formattedVisuals = matchedVisuals
      .filter((v) => Boolean(v.src || v.url))
      .slice(0, 4)
      .map((v) => ({
        id: v.id,
        title: v.title,
        imageUrl: v.src || v.url,
        caption: v.caption || v.alt || v.title,
        category: v.category || "Visual Framework",
        articleUrl: v.pageHref || "/guides",
      }));

    const formattedPrompts = matchedPrompts.slice(0, 2).map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category || "SEO Prompt",
      task: p.task || "",
      prompt: p.prompt,
      hubUrl: p.hubUrl || "/prompts",
    }));

    const workspaceHighlights = body.workspaceSnapshot
      ? {
          siteName: body.siteContext?.name || "Your Workspace",
          articleCount: body.workspaceSnapshot.articleCount,
          keywordCount: body.workspaceSnapshot.keywordCount,
          seoScore: body.siteContext?.seoScore,
          sitemapCount: body.siteContext?.sitemapCount,
        }
      : undefined;

    if (!isStudioAiConfigured()) {
      await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: "copilot_msg",
        domain: body.siteContext?.url || null,
      }).catch(() => null);
      const articleCount = body.workspaceSnapshot?.articleCount ?? 0;
      return NextResponse.json({
        ok: true,
        reply: `### Workspace Overview for ${body.siteContext?.name || "Your Site"}\n\nYou currently have **${articleCount} saved article${articleCount === 1 ? "" : "s"}** and **${body.workspaceSnapshot?.keywordCount ?? 0} tracked keywords**.\n\n- Start with **${matchedTools[0]?.name || "On-Page AI SEO Analyzer"}** to pinpoint quick wins.\n- Open **Content Writer** to draft or refine your next pillar article.`,
        workspaceHighlights,
        dashboardActions: [
          {
            label: "Open Content Writer",
            href: "/studio/writer",
            description: "Draft, edit, and optimize long-form articles",
          },
          {
            label: "Open On-Page SEO",
            href: "/studio/on-page",
            description: "Audit titles, headings, schema, and NLP coverage",
          },
        ],
        recommendedTools: matchedTools.slice(0, 4).map((t) => ({
          slug: t.slug,
          name: t.name,
          shortDescription: t.shortDescription,
          category: t.category,
          href: t.href,
        })),
        recommendedArticles: formattedArticles,
        recommendedPrompts: formattedPrompts,
        recommendedVisuals: formattedVisuals,
        liveWebSources,
        followUps: [
          "Which 3 blog articles should I write first for my site?",
          "How do I improve my On-Page SEO score above 85/100?",
          "Show me my current articles and which one to update first.",
        ],
      });
    }

    const validToolSlugSet = new Set(ALL_LIVE_TOOLS.map((t) => t.slug));
    const validArticleIdSet = new Set(
      (body.workspaceSnapshot?.articles || []).map((a) => a.id),
    );
    const shouldRefreshSummary =
      body.history.length >= 6 || Boolean(body.threadSummary);

    const copilotOutputTokens = Math.min(
      2400,
      Math.max(
        1400,
        STUDIO_PLAN_POLICIES[copilotQuota.planTier].guardrails.maxCopilotOutputTokens + 400,
      ),
    );
    const copilotSiteBrain = body.siteContext?.siteId || body.siteContext?.url || body.siteContext?.name
      ? await loadCanonicalSiteBrain({
          supabase: auth.supabase,
          userId: auth.userId,
          siteId: body.siteContext?.siteId,
          siteUrl: body.siteContext?.url,
          fallback: {
            siteName: body.siteContext?.name,
            niche: body.siteContext?.niche,
            audience: body.siteContext?.audience,
          },
        }).catch(() => null)
      : null;

    const copilotVaultSiteId =
      body.siteContext?.siteId ||
      (copilotSiteBrain?.siteId && copilotSiteBrain.siteId !== "studio-site"
        ? copilotSiteBrain.siteId
        : "");
    const copilotVaultPolicy = STUDIO_PLAN_POLICIES[copilotQuota.planTier];
    const copilotVaultChunks = copilotVaultSiteId
      ? await retrieveSelectiveBrandKnowledge({
          supabase: auth.supabase,
          userId: auth.userId,
          siteId: copilotVaultSiteId,
          queryText: body.message.slice(0, 400),
          matchCount: 4,
          minSimilarity: 0.44,
          useVector: copilotVaultPolicy.features.knowledgeVaultHybridVectorRag,
          useServiceRoleRpc: false,
        }).catch(() => [])
      : [];
    const copilotVaultBlock =
      copilotVaultChunks.length > 0
        ? formatSelectiveVaultPromptBlock({
            chunks: copilotVaultChunks,
            maxTokens: 900,
            mode: "copilot",
          }).promptBlock
        : "";

    const siteBrainBlock = [
      copilotSiteBrain ? formatSiteBrainSystemBlock(copilotSiteBrain) : "",
      copilotVaultBlock,
    ]
      .filter(Boolean)
      .join("\n\n");
    const wrappedSiteBrainBlock = siteBrainBlock ? `\n\n${siteBrainBlock}\n` : "";

    const { data } = await generateStudioStructured({
      schema: copilotReplySchema,
      schemaName: "studio_doit_ai_reply_v4",
      maxOutputTokens: copilotOutputTokens,
      timeoutMs: 12_000,
      deadline: AbortSignal.timeout(24_000),
      temperature: 0.35,
      systemPrompt: `You are **DoIt AI**, the flagship, site-aware SEO, content, and growth agent inside DoItWithAI Studio.${wrappedSiteBrainBlock}

You fuse three grounded layers:
1. **User's Live Workspace (Read-Only)**: Connected website Brand DNA, audit issues, saved articles index (count, titles, scores, word counts, exact IDs), tracked keywords, planner items, and—when attached—\`selectedItemContext\` containing the full read-only text of a specific article, social post, or email newsletter.
2. **DoItWithAI's Master Knowledge Base**: Verified published guides/blogs, live tools, and copyable prompts supplied in context.
3. **Live Web Grounding** (when \`liveWebResearch\` is present): Current 2026 web facts and authority references.

Strict Rules:
- **4-Layer Natural Response Framework (Always Helpful First, Never Pushy)**:
  1. **Direct Expert Answer First**: Deliver thorough, practical, magazine-grade Markdown structured with numbered \`###\` headings (e.g., \`### 1. ...\`, \`### 2. ...\`), concrete frameworks, thresholds, and crisp bullet points with **bold lead-ins**. Whether the user asks a broad digital marketing/branding question (e.g., brand colors, common marketing mistakes) or a specific SEO/GSC question (e.g., Impressions vs. CTR, keyword clustering), teach and solve it genuinely first.
  2. **Brand DNA & Workspace Personalization**: When \`connectedWebsite\` or \`workspaceSnapshot\` is present, naturally apply the advice to their actual niche, audience, tracked keywords, saved articles, or open audit issues—without fabricating metrics that are not in context.
  3. **Natural Studio Workflow Guidance**: Only where it genuinely helps the user execute the next step, suggest 1–2 relevant Studio workspaces via \`dashboardActions\` (never force a pitch if the question is purely conceptual).
  4. **Contextual Guides & Free Tools**: Naturally weave 1–2 clickable Markdown links from \`matchedGuides\` (e.g., \`[Guide Title](/guides/...)\`) or \`availableTools\` (e.g., \`[Tool Name](/tools/...)\`) inside sentences where they help verify or apply a step.
  - **Capability Guardrail**: You are a text-based SEO, content, social, email, and brand strategist—you do not directly render raw PNG/HD graphics or Midjourney images. If a user asks you to generate an image or infographic file, give them a sharp structured creative brief/copy outline and naturally direct them to **Content Writer** (\`/studio/writer\`) or the [Blog Section Infographic Generator](/tools/blog-section-infographic-generator).
  - NEVER mention the founder's personal name; speak naturally as **DoIt AI**.
- **Read-Only Safety**: NEVER claim you edited or saved changes inside the user's dashboard.
  - If \`selectedItemContext\` IS provided: analyze the exact content and return a ready-to-paste upgraded version in \`improvedCopy\`.
  - If the user asks to improve/rewrite a specific article, social post, or email newsletter WITHOUT \`selectedItemContext\` attached, ask which one they want to improve and populate \`selectableItems\` (up to 4 items using exact \`articleId\` values from \`workspaceSnapshot.articles\` plus \`kind\`: \`"article" | "social" | "email"\` and optional \`channel\`).
- **Rolling Thread Memory**: ${
        shouldRefreshSummary
          ? "Update `updatedThreadSummary` in 2-3 compact sentences capturing ongoing goals, items reviewed, and agreed strategy."
          : "You may omit `updatedThreadSummary` on short threads."
      }
- **Dashboard Navigation Cards**: Populate \`dashboardActions\` (1–3 items, each with \`label\`, valid \`href\`, and short 6–12 word \`description\`) using ONLY valid Studio routes:
  - \`/studio/writer\` (or \`/studio/writer?mode=editor&articleId=<id>\` using exact IDs from \`workspaceSnapshot.articles\`)
  - \`/studio/keywords\`, \`/studio/on-page\`, \`/studio/technical\`, \`/studio/off-page\`, \`/studio/social\`, \`/studio/email\`, \`/studio/planner\`, \`/studio/overview\`, \`/studio/vault\`
- **Verified Tools Only**: Only include tool slugs from \`availableTools\` in \`recommendedToolSlugs\`.
- Return valid JSON only.`,
      userPrompt: JSON.stringify({
        userQuestion: body.message,
        priorThreadSummary: body.threadSummary || null,
        recentHistory: body.history.slice(-6),
        connectedWebsite: body.siteContext || null,
        workspaceSnapshot: body.workspaceSnapshot || null,
        selectedItemContext: body.selectedItemContext || null,
        liveWebResearch: liveSearch?.groundedSummary
          ? {
              summary: liveSearch.groundedSummary.slice(0, 1200),
              sources: liveWebSources,
            }
          : null,
        availableTools: matchedTools.map((t) => ({
          slug: t.slug,
          name: t.name,
          href: t.href,
          purpose: t.shortDescription,
        })),
        matchedGuides: formattedArticles.map((a) => ({
          title: a.title,
          url: a.url,
          summary: a.summary,
        })),
        seoMethodologyExcerpt: String(FOUNDER_MASTER_KNOWLEDGE || "")
          .replace(/Sufian\s+Mustafa/gi, "DoItWithAI")
          .slice(0, 1500),
      }),
    });

    const verifiedToolSlugs = Array.from(
      new Set([
        ...data.recommendedToolSlugs.filter((s) => validToolSlugSet.has(s)),
        ...matchedTools.slice(0, 2).map((t) => t.slug),
      ]),
    ).slice(0, 4);

    const recommendedTools = verifiedToolSlugs
      .map((slug) => ALL_LIVE_TOOLS.find((t) => t.slug === slug))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        slug: t.slug,
        name: t.name,
        shortDescription: t.shortDescription,
        category: t.category,
        href: t.href,
      }));

    const safeActions = (data.dashboardActions || [])
      .map((a) => {
        const href = sanitizeDashboardHref(a.href);
        return href
          ? { label: a.label, href, description: a.description || "" }
          : null;
      })
      .filter(
        (a): a is { label: string; href: string; description: string } =>
          Boolean(a),
      )
      .slice(0, 3);

    const safeSelectableItems = (data.selectableItems || [])
      .filter((item) => validArticleIdSet.has(item.articleId))
      .slice(0, 4);

    await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "copilot_msg",
      domain: body.siteContext?.url || null,
    }).catch(() => null);

    const evalLogId = logAiAgentTurn({
      agentType: "studio_ai",
      routePath: "/api/studio/copilot",
      request,
      userId: auth.userId,
      userQuery: body.message,
      aiReply: data.reply,
      latencyMs: Date.now() - startedAt,
      status: "ok",
      contextMeta: {
        siteName: body.siteContext?.name || null,
        hasSelectedItem: Boolean(body.selectedItemContext),
        usedLiveSearch: Boolean(liveSearch?.groundedSummary),
        recommendedToolCount: recommendedTools.length,
      },
    });

    return NextResponse.json({
      ok: true,
      evalLogId,
      reply: data.reply,
      updatedThreadSummary: data.updatedThreadSummary,
      workspaceHighlights,
      improvedCopy: data.improvedCopy,
      selectableItems: safeSelectableItems,
      dashboardActions: safeActions,
      recommendedTools,
      recommendedArticles: formattedArticles,
      recommendedPrompts: formattedPrompts,
      recommendedVisuals: formattedVisuals,
      liveWebSources,
      followUps: data.followUps,
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" ||
        err.name === "AbortError" ||
        /timed out|abort|deadline/i.test(err.message));
    const errMsg =
      err instanceof z.ZodError
        ? "Your message or chat context was too long or incomplete. Please shorten your prompt and try again."
        : isTimeout
          ? "DoIt AI took too long to respond. Your message credit was not charged — please retry."
          : err instanceof Error
            ? err.message
            : "DoIt AI could not complete that reply.";
    if (capturedQuery) {
      logAiAgentTurn({
        agentType: "studio_ai",
        routePath: "/api/studio/copilot",
        request,
        userId: auth.userId,
        userQuery: capturedQuery,
        aiReply: errMsg,
        latencyMs: Date.now() - startedAt,
        status: "error",
        errorCode: isTimeout ? "COPILOT_TIMEOUT" : "COPILOT_ERROR",
      });
    }
    return NextResponse.json(
      {
        ok: false,
        code: isTimeout
          ? "COPILOT_TIMEOUT"
          : err instanceof z.ZodError
            ? "INVALID_COPILOT_REQUEST"
            : "COPILOT_UNAVAILABLE",
        error: errMsg,
      },
      { status: isTimeout ? 504 : err instanceof z.ZodError ? 400 : 503 },
    );
  }
}
