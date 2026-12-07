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
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  message: z.string().min(2).max(2500),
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
});

const copilotReplySchema = z.object({
  reply: z.string().min(20).max(4000),
  improvedCopy: z
    .object({
      label: z.string().min(2).max(90),
      text: z.string().min(10).max(2400),
    })
    .optional(),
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
  if (!ALLOWED_STUDIO_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}?`) || clean.startsWith(`${prefix}/`))) {
    return null;
  }
  return clean;
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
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
    const matchedVisuals = await findMatchingVisualsWithSanity(body.message, 3).catch(
      () => [],
    );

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
        followUps: [
          "Which 3 blog articles should I write first for my site?",
          "How do I improve my On-Page SEO score above 85/100?",
          "Show me my current articles and which one to update first.",
        ],
      });
    }

    const validToolSlugSet = new Set(ALL_LIVE_TOOLS.map((t) => t.slug));

    const { data } = await generateStudioStructured({
      schema: copilotReplySchema,
      schemaName: "studio_doit_ai_reply",
      maxOutputTokens: 2400,
      timeoutMs: 30_000,
      temperature: 0.35,
      systemPrompt: `You are **DoIt AI**, the intelligent, site-aware SEO, content, and growth agent inside DoItWithAI Studio.

You combine two knowledge layers:
1. **User's Live Workspace Snapshot (Read-Only)**: Their connected website (domain, niche, audience, sitemap count, SEO score, audit issues), their saved articles (exact count, titles, scores, word counts, IDs), tracked keywords, and editorial planner items.
2. **DoItWithAI's Knowledge Base**: Verified published guides/blogs, live SEO & AI tools, and copyable prompts supplied in the context.

Strict Rules:
- **Voice & Identity**: Speak naturally as **DoIt AI**. NEVER mention the founder's personal name; refer to site guides naturally (e.g., "For a deeper breakdown, read our [AI SEO guide](/guides/...)").
- **Read-Only Safety**: You can read and summarize workspace counts/items, suggest improvements, and provide ready-to-copy rewrites in \`improvedCopy\`, plus direct \`dashboardActions\` navigation buttons. NEVER claim you directly edited or saved changes inside the user's dashboard—tell them to copy/paste or open the relevant Studio workbench.
- **High-Craft Formatting**: Write clear, scannable Markdown with concise headings (\`###\`), short bullets with **bold lead-ins**, and natural inline links to \`matchedGuides\` when relevant. Zero generic filler.
- **Dashboard Navigation**: Populate \`dashboardActions\` (1–3 items) using ONLY valid Studio routes:
  - \`/studio/writer\` (or \`/studio/writer?mode=editor&articleId=<id>\` using exact IDs from \`workspaceSnapshot.articles\`)
  - \`/studio/keywords\`, \`/studio/on-page\`, \`/studio/technical\`, \`/studio/off-page\`, \`/studio/social\`, \`/studio/email\`, \`/studio/planner\`, \`/studio/overview\`, \`/studio/vault\`
- **Verified Tools Only**: Only include tool slugs from \`availableTools\` in \`recommendedToolSlugs\`.
- Return valid JSON only.`,
      userPrompt: JSON.stringify({
        userQuestion: body.message,
        recentHistory: body.history.slice(-6),
        connectedWebsite: body.siteContext || null,
        workspaceSnapshot: body.workspaceSnapshot || null,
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
          .slice(0, 1600),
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

    return NextResponse.json({
      ok: true,
      reply: data.reply,
      improvedCopy: data.improvedCopy,
      dashboardActions: safeActions,
      recommendedTools,
      recommendedArticles: formattedArticles,
      recommendedPrompts: matchedPrompts.slice(0, 2).map((p) => ({
        id: p.id,
        title: p.title,
        prompt: p.prompt,
      })),
      recommendedVisuals: formattedVisuals,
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
