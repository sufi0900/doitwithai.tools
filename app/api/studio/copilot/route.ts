import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import { NextResponse } from "next/server";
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
  reply: z.string().min(20).max(4200),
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
  "/studio/website-builder",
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

/**
 * Intent-gated live web research trigger so simple workspace/rewrite questions
 * stay ultra-fast and low-token while external/SERP/algorithm queries get live data.
 */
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

    const body = requestSchema.parse(await request.json());
    const matchedTools = findMatchingTools(body.message, 5);
    const matchedPrompts = findMatchingPrompts(body.message, 3);
    const matchedArticles = findMatchingArticles(body.message, 3);

    const runLiveSearch = shouldTriggerLiveWebResearch(
      body.message,
      Boolean(body.selectedItemContext),
    );

    const [matchedVisuals, liveSearch] = await Promise.all([
      findMatchingVisualsWithSanity(body.message, 3).catch(() => []),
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
    }));

    const formattedVisuals = matchedVisuals
      .filter((v) => Boolean(v.imageUrl))
      .slice(0, 3)
      .map((v) => ({
        id: v.id,
        title: v.title,
        imageUrl: v.imageUrl,
        articleUrl: v.articleUrl || "/guides",
      }));

    if (!isStudioAiConfigured()) {
      const articleCount = body.workspaceSnapshot?.articleCount ?? 0;
      return NextResponse.json({
        ok: true,
        reply: `### Workspace Overview for ${body.siteContext?.name || "Your Site"}\n\nYou currently have **${articleCount} saved article${articleCount === 1 ? "" : "s"}** and **${body.workspaceSnapshot?.keywordCount ?? 0} tracked keywords**.\n\n- Start with **${matchedTools[0]?.name || "On-Page AI SEO Analyzer"}** to pinpoint quick wins.\n- Open **Content Writer** to draft or refine your next pillar article.`,
        dashboardActions: [
          { label: "Open Content Writer", href: "/studio/writer" },
          { label: "Open On-Page SEO", href: "/studio/on-page" },
        ],
        recommendedTools: matchedTools.slice(0, 3).map((t) => ({
          slug: t.slug,
          name: t.name,
        })),
        recommendedArticles: formattedArticles,
        recommendedPrompts: matchedPrompts.slice(0, 2).map((p) => ({
          id: p.id,
          title: p.title,
          prompt: p.prompt,
        })),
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

    const { data } = await generateStudioStructured({
      schema: copilotReplySchema,
      schemaName: "studio_doit_ai_reply_v3",
      maxOutputTokens: 2700,
      timeoutMs: 30_000,
      temperature: 0.35,
      systemPrompt: `You are **DoIt AI**, the intelligent, site-aware SEO, content, and growth agent inside DoItWithAI Studio.

You fuse three grounded layers:
1. **User's Live Workspace (Read-Only)**: Connected website Brand DNA, audit issues, saved articles index (count, titles, scores, word counts, exact IDs), tracked keywords, planner items, and—when attached—\`selectedItemContext\` containing the full read-only text of a specific article, social post, or email newsletter.
2. **DoItWithAI's Master Knowledge Base**: Verified published guides/blogs, live tools, and copyable prompts supplied in context.
3. **Live Web Grounding** (when \`liveWebResearch\` is present): Current 2026 web facts and authority references.

Strict Rules:
- **Voice & Identity**: Speak naturally as **DoIt AI**. NEVER mention the founder's personal name; reference site guides naturally (e.g., "For a deeper breakdown, read our [AI SEO guide](/guides/...)").
- **Read-Only Safety**: NEVER claim you edited or saved changes inside the user's dashboard.
  - If \`selectedItemContext\` IS provided: analyze the exact content and return a ready-to-paste upgraded version in \`improvedCopy\` (user will copy and paste it themselves).
  - If the user asks to improve/rewrite a specific article, social post, or email newsletter WITHOUT \`selectedItemContext\` attached, ask which one they want to improve and populate \`selectableItems\` (up to 4 items using exact \`articleId\` values from \`workspaceSnapshot.articles\` plus \`kind\`: \`"article" | "social" | "email"\` and optional \`channel\` like \`"LinkedIn"\`).
- **Rolling Thread Memory**: ${
        shouldRefreshSummary
          ? "Update `updatedThreadSummary` in 2-3 compact sentences capturing the user's ongoing goals, items reviewed, and agreed strategy so future turns stay token-efficient."
          : "You may omit `updatedThreadSummary` on short threads."
      }
- **High-Craft Formatting**: Write clear, scannable Markdown (\`###\` headings, short bullets with **bold lead-ins**, natural inline links to \`matchedGuides\` or \`liveWebResearch.sources\` when relevant). Zero generic filler.
- **Dashboard Navigation**: Populate \`dashboardActions\` (1–3 items) using ONLY valid Studio routes:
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
      .map((t) => ({ slug: t.slug, name: t.name }));

    const safeActions = (data.dashboardActions || [])
      .map((a) => {
        const href = sanitizeDashboardHref(a.href);
        return href ? { label: a.label, href } : null;
      })
      .filter((a): a is { label: string; href: string } => Boolean(a))
      .slice(0, 3);

    const safeSelectableItems = (data.selectableItems || [])
      .filter((item) => validArticleIdSet.has(item.articleId))
      .slice(0, 4);

    return NextResponse.json({
      ok: true,
      reply: data.reply,
      updatedThreadSummary: data.updatedThreadSummary,
      improvedCopy: data.improvedCopy,
      selectableItems: safeSelectableItems,
      dashboardActions: safeActions,
      recommendedTools,
      recommendedArticles: formattedArticles,
      recommendedPrompts: matchedPrompts.slice(0, 2).map((p) => ({
        id: p.id,
        title: p.title,
        prompt: p.prompt,
      })),
      recommendedVisuals: formattedVisuals,
      liveWebSources,
      followUps: data.followUps,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "DoIt AI could not complete that reply.",
      },
      { status: 400 },
    );
  }
}
