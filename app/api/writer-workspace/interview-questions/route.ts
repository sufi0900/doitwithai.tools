import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import { generateStudioStructured } from "@/lib/studio/studio-llm-gateway.server";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import {
  formatSiteBrainSystemBlock,
  loadCanonicalSiteBrain,
} from "@/lib/studio/site-brain.server";
import type { AuthorityInterviewQuestion } from "@/lib/studio/knowledge-vault.types";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const requestSchema = z.object({
  keyword: z.string().trim().min(2).max(180),
  topic: z.string().trim().max(260).optional(),
  siteId: z.string().trim().max(120).optional(),
  siteUrl: z.string().trim().max(500).optional(),
  siteName: z.string().trim().max(160).optional(),
  niche: z.string().trim().max(260).optional(),
  language: z.string().trim().max(60).optional(),
});

const llmQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        angle: z.enum([
          "field_take",
          "real_proof",
          "common_mistake",
          "geo_angle",
          "decision_shortcut",
        ]),
        label: z.string().min(3).max(48),
        question: z.string().min(18).max(210),
        placeholder: z.string().min(10).max(160),
      }),
    )
    .min(3)
    .max(5),
});

function buildDeterministicInterviewQuestions(
  keyword: string,
  count: number,
): AuthorityInterviewQuestion[] {
  const kw = keyword.trim();
  const base: AuthorityInterviewQuestion[] = [
    {
      id: "iq-1",
      angle: "field_take",
      label: "First-Hand Take",
      question: `What conventional advice about "${kw}" have you seen fail—or outperform—in real projects?`,
      placeholder: "e.g., Most guides recommend X, but in our tests Y worked noticeably better because...",
    },
    {
      id: "iq-2",
      angle: "real_proof",
      label: "Real Proof / Example",
      question: `Do you have a real client outcome, metric, or specific before/after example related to "${kw}"?`,
      placeholder: "e.g., On a client site last quarter, changing X lifted results from A to B in 30 days...",
    },
    {
      id: "iq-3",
      angle: "common_mistake",
      label: "Costly Mistake",
      question: `What is the #1 mistake practitioners or beginners make when tackling "${kw}"?`,
      placeholder: "e.g., Skipping step X or over-optimizing Y before validating...",
    },
    {
      id: "iq-4",
      angle: "geo_angle",
      label: "2027 Edge / Nuance",
      question: `What recent shift or nuance around "${kw}" are top search results still missing right now?`,
      placeholder: "e.g., Competitors still ignore how AI search / modern buyers evaluate...",
    },
    {
      id: "iq-5",
      angle: "decision_shortcut",
      label: "Quick Win",
      question: `If a reader only implements ONE action on "${kw}" today, what delivers the fastest impact?`,
      placeholder: "e.g., Audit your top 5 pages first and fix...",
    },
  ];
  return base.slice(0, Math.max(3, Math.min(count, 5)));
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in required.", 401);
  }

  let body: z.infer<typeof requestSchema>;
  try {
    body = requestSchema.parse(await request.json());
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Provide a target keyword (2–180 characters).", 422);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  const questionCount = policy.limits.authorityInterviewQuestions || 4;

  const cacheSeed = `${auth.userId}:${body.siteId || body.siteUrl || "default"}:${body.keyword.toLowerCase()}:${questionCount}`;
  const kvKey = `studio:interview:v1:${createHash("sha256").update(cacheSeed).digest("hex").slice(0, 24)}`;
  const cached = await readStudioKvJson<AuthorityInterviewQuestion[]>(kvKey).catch(() => null);
  if (cached && cached.length >= 3) {
    return NextResponse.json(
      { ok: true, questions: cached, cached: true },
      { headers: privateResponseHeaders },
    );
  }

  const brain = await loadCanonicalSiteBrain({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId: body.siteId,
    siteUrl: body.siteUrl,
    fallback: {
      siteName: body.siteName,
      niche: body.niche,
      focusTopic: body.keyword,
    },
  }).catch(() => null);

  const fallback = buildDeterministicInterviewQuestions(body.keyword, questionCount);

  try {
    const { data } = await generateStudioStructured({
      schema: llmQuestionsSchema,
      schemaName: "authority_interview_questions",
      systemPrompt: `You are a Senior Investigative Editor interviewing a subject-matter expert for 60 seconds before ghostwriting an authoritative article.
Generate EXACTLY ${questionCount} crisp, specific, non-generic interview questions tailored strictly to the target keyword and the expert's business context.
Goal: Draw out lived experience, contrarian field observations, real metrics/examples, costly mistakes, and nuances that generic AI articles miss.
Rules:
- Every question MUST directly reference concepts specific to the keyword (never generic filler like "Tell me about your topic").
- Keep each question concise (1 sentence, conversational, easy to answer in 15 seconds by typing or speaking).
- Provide a realistic concrete example placeholder for each question.
${brain ? `\n${formatSiteBrainSystemBlock(brain)}` : ""}`,
      userPrompt: JSON.stringify({
        targetKeyword: body.keyword,
        topic: body.topic || body.keyword,
        questionCount,
        language: body.language || "English",
      }),
      maxOutputTokens: 700,
      temperature: 0.35,
      compact: true,
      deadline: AbortSignal.timeout(10_000),
    });

    const parsed = llmQuestionsSchema.parse(data);
    const questions: AuthorityInterviewQuestion[] = parsed.questions
      .slice(0, questionCount)
      .map((q, idx) => ({
        id: `iq-${idx + 1}`,
        angle: q.angle,
        label: q.label,
        question: q.question,
        placeholder: q.placeholder,
      }));

    await writeStudioKvJson(kvKey, questions, 86_400).catch(() => {});
    return NextResponse.json(
      { ok: true, questions, cached: false },
      { headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      { ok: true, questions: fallback, cached: false, fallback: true },
      { headers: privateResponseHeaders },
    );
  }
}
