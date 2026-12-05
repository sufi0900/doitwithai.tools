import { z } from "zod";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/features/website-builder/lib/supabase/server";
import { hasSupabaseConfig } from "@/features/website-builder/lib/supabase/config";
import { resolveRequestSubjectKey } from "@/lib/studio/quotas.server";
import {
  getStudioGeminiKeys,
  isStudioUnlimitedTesting,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  COMPOSABLE_CREDIT_COSTS,
  COMPOSABLE_PLAN_POLICIES,
  evaluateComposableCreditAccess,
  type ComposableCreditAction,
  type ComposablePlanTier,
  type CreditCheckDecision,
} from "./credit-policy";
import {
  buildRateLimitHeaders,
  checkComposableRateLimit,
} from "./rate-limiter";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface ComposableMeteringRequestMeta {
  planTier?: unknown;
  creditsUsedThisMonth?: number;
  freeInitialDraftsUsed?: number;
  confirmedByUser?: boolean;
}

let cachedMeteringMetaSchema: z.ZodType<ComposableMeteringRequestMeta> | null =
  null;

/**
 * Lazy schema for optional billing/confirmation fields attached to composable
 * AI requests. Avoids top-level Zod builds for Worker cold-start budget.
 */
export function getComposableMeteringMetaSchema(): z.ZodType<ComposableMeteringRequestMeta> {
  if (cachedMeteringMetaSchema) return cachedMeteringMetaSchema;
  cachedMeteringMetaSchema = z.object({
    planTier: z.unknown().optional(),
    creditsUsedThisMonth: z.number().finite().min(0).max(100_000).optional(),
    freeInitialDraftsUsed: z.number().finite().min(0).max(10_000).optional(),
    confirmedByUser: z.boolean().optional(),
  });
  return cachedMeteringMetaSchema;
}

export function extractComposableMeteringMeta(
  rawBody: unknown,
): ComposableMeteringRequestMeta {
  const parsed = getComposableMeteringMetaSchema().safeParse(rawBody);
  return parsed.success ? parsed.data : {};
}

/**
 * Resolves the Gemini API key cleanly across Cloudflare Preview studio bindings
 * and standard Gemini environment variables.
 */
export function resolveComposableGeminiApiKey(): string {
  const studioKey = getStudioGeminiKeys()[0];
  if (studioKey) return studioKey;
  return (
    process.env.STUDIO_GEMINI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    ""
  );
}

async function resolveMeteringAccount(
  request: Request,
) {
  if (!hasSupabaseConfig) return undefined;
  const authHeader = request.headers.get("authorization");
  const cookieHeader = request.headers.get("cookie");
  if (!authHeader && !cookieHeader?.includes("sb-")) {
    return undefined;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user || data.user.is_anonymous) {
      return undefined;
    }
    const { data: entitlement } = await supabase.from("studio_user_entitlements")
      .select("plan_tier,period_end").eq("user_id", data.user.id).maybeSingle();
    const expired = entitlement?.period_end && Date.parse(entitlement.period_end) <= Date.now();
    const plan = expired ? "free" : entitlement?.plan_tier;
    const tier: ComposablePlanTier = plan === "pro_creator" ? plan
      : plan === "pro_plus" || plan === "agency" ? "pro_plus" : "free";
    return { userId: data.user.id, tier };
  } catch {
    return undefined;
  }
}

export type ComposableMeteringOutcome =
  | {
      allowed: true;
      planTier: ComposablePlanTier;
      unlimitedTesting: boolean;
      subjectKey: string;
      userId?: string;
      decision: CreditCheckDecision;
      rateLimitHeaders: Record<string, string>;
      recordDebit: (details: {
        modelUsed: string;
        metadata?: Record<string, unknown>;
      }) => Promise<{ recorded: boolean }>;
    }
  | {
      allowed: false;
      status: 402 | 409 | 429;
      headers: Record<string, string>;
      body: {
        ok: false;
        code: "rate_limited" | "confirmation_required" | "insufficient_credits";
        error: string;
        retryAfterSeconds?: number;
        requiresConfirmation?: boolean;
        confirmationMessage?: string;
        upgradeRecommended?: boolean;
        creditsRequired?: number;
        remainingBefore?: number;
        remainingAfter?: number;
        planTier: ComposablePlanTier;
      };
    };

/**
 * Unified Phase C6 rate-limit, credit-policy, and Supabase ledger enforcement
 * for Composable Website Builder AI endpoints.
 */
export async function enforceComposableMetering(params: {
  request: Request;
  projectId: string;
  action: ComposableCreditAction;
  meta?: ComposableMeteringRequestMeta;
}): Promise<ComposableMeteringOutcome> {
  const unlimitedTesting = isStudioUnlimitedTesting();
  const account = await resolveMeteringAccount(params.request);
  const userId = account?.userId;
  const effectivePlanTier = unlimitedTesting ? "pro_plus" : account?.tier ?? "free";
  const subjectKey = resolveRequestSubjectKey(params.request, userId);

  const rateLimit = checkComposableRateLimit(subjectKey, effectivePlanTier);
  const rateLimitHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return {
      allowed: false,
      status: 429,
      headers: rateLimitHeaders,
      body: {
        ok: false,
        code: "rate_limited",
        error:
          "Too many AI builder requests in a short period — please wait a moment and try again.",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
        planTier: effectivePlanTier,
      },
    };
  }

  // In Cloudflare preview unlimited testing mode,
  // keep rate limiting active while allowing unlimited preview QA runs.
  if (unlimitedTesting) {
    const previewPolicy = COMPOSABLE_PLAN_POLICIES.pro_plus;
    return {
      allowed: true,
      planTier: "pro_plus",
      unlimitedTesting: true,
      subjectKey,
      userId,
      decision: {
        allowed: true,
        creditsRequired: 0,
        monthlyLimit: previewPolicy.monthlyCredits,
        remainingBefore: previewPolicy.monthlyCredits,
        remainingAfter: previewPolicy.monthlyCredits,
        requiresConfirmation: false,
        upgradeRecommended: false,
        reason: "Preview unlimited testing mode enabled.",
      },
      rateLimitHeaders,
      recordDebit: async () => ({ recorded: false }),
    };
  }

  const decision = evaluateComposableCreditAccess({
    planTier: effectivePlanTier,
    action: params.action,
    creditsUsedThisMonth: params.meta?.creditsUsedThisMonth ?? 0,
    freeInitialDraftsUsed: params.meta?.freeInitialDraftsUsed ?? 0,
    confirmedByUser: params.meta?.confirmedByUser ?? false,
  });

  if (!decision.allowed) {
    if (decision.requiresConfirmation) {
      return {
        allowed: false,
        status: 409,
        headers: rateLimitHeaders,
        body: {
          ok: false,
          code: "confirmation_required",
          error: decision.confirmationMessage || decision.reason,
          requiresConfirmation: true,
          confirmationMessage: decision.confirmationMessage,
          creditsRequired: decision.creditsRequired,
          remainingBefore: decision.remainingBefore,
          remainingAfter: decision.remainingAfter,
          planTier: effectivePlanTier,
        },
      };
    }

    return {
      allowed: false,
      status: 402,
      headers: rateLimitHeaders,
      body: {
        ok: false,
        code: "insufficient_credits",
        error: decision.reason,
        upgradeRecommended: decision.upgradeRecommended,
        creditsRequired: decision.creditsRequired,
        remainingBefore: decision.remainingBefore,
        remainingAfter: decision.remainingAfter,
        planTier: effectivePlanTier,
      },
    };
  }

  const recordDebit = async ({
    modelUsed,
    metadata = {},
  }: {
    modelUsed: string;
    metadata?: Record<string, unknown>;
  }): Promise<{ recorded: boolean }> => {
    const costToDebit = decision.creditsRequired;
    if (costToDebit <= 0 || !userId || !UUID_RE.test(userId)) {
      return { recorded: false };
    }
    try {
      const service = createSupabaseServiceClient();
      if (!service) return { recorded: false };
      const { data, error } = await service.rpc("debit_composable_ai_credits", {
        p_user_id: userId,
        p_project_id: params.projectId,
        p_plan_tier: effectivePlanTier,
        p_action_type: params.action,
        p_credits_cost: costToDebit,
        p_monthly_limit: decision.monthlyLimit,
        p_model_used: modelUsed,
        p_metadata: metadata,
      });
      return { recorded: !error && Array.isArray(data) && data[0]?.allowed === true };
    } catch {
      return { recorded: false };
    }
  };

  return {
    allowed: true,
    planTier: effectivePlanTier,
    unlimitedTesting,
    subjectKey,
    userId,
    decision,
    rateLimitHeaders,
    recordDebit,
  };
}

export function getComposableCreditActionCost(
  action: ComposableCreditAction,
): number {
  return COMPOSABLE_CREDIT_COSTS[action];
}
