import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  COMPOSABLE_CREDIT_COSTS,
  COMPOSABLE_PLAN_POLICIES,
  normalizeComposablePlanTier,
} from "@/lib/billing/credit-policy";
import {
  PUBLIC_STUDIO_PLANS,
  STUDIO_PLAN_POLICIES,
  type StudioQuotaAction,
} from "@/lib/billing/studio-plans";
import {
  consumeStudioQuotaOrReject,
  getStudioQuotaSnapshotForUser,
  getStudioServiceRoleClient,
} from "@/lib/billing/studio-entitlements.server";
import { getUnreadStudioNotifications } from "@/lib/billing/entitlement-events.server";
import {
  getAuthenticatedStudioSupabase,
  getVerifiedStudioPlan,
} from "@/lib/studio/supabase-auth.server";
import {
  PLAN_ENTITLEMENTS,
  UNLIMITED_TESTING_ENTITLEMENTS,
  enforceStudioQuota,
  resolveStudioUnlimitedTesting,
} from "@/lib/studio/quotas.server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  const unlimitedTesting = resolveStudioUnlimitedTesting(request);

  // Zero-trust: never trust query ?tier= for user entitlements
  if ("reason" in auth) {
    const fallbackPolicy = COMPOSABLE_PLAN_POLICIES.free;
    return NextResponse.json(
      {
        authenticated: false,
        tier: "free",
        unlimitedTesting: false,
        entitlements: PLAN_ENTITLEMENTS.free,
        plans: PUBLIC_STUDIO_PLANS,
        studioSnapshot: null,
        composableCredits: {
          planTier: fallbackPolicy.tier,
          label: fallbackPolicy.label,
          monthlyCredits: fallbackPolicy.monthlyCredits,
          initialDraftFreeAllowance: fallbackPolicy.initialDraftFreeAllowance,
          manualEditingUnlimited: fallbackPolicy.manualEditingUnlimited,
          zeroTokenShortcutsUnlimited: fallbackPolicy.zeroTokenShortcutsUnlimited,
          allowLlmAgentEdits: fallbackPolicy.allowLlmAgentEdits,
          actionCosts: COMPOSABLE_CREDIT_COSTS,
          unlimitedTesting: false,
        },
      },
      { headers: privateResponseHeaders },
    );
  }

  const admin = getStudioServiceRoleClient();
  const [snapshot, unreadNotifications] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    admin ? getUnreadStudioNotifications(admin, auth.userId) : Promise.resolve([]),
  ]);
  const effectiveUnlimited =
    snapshot.planTier === "unlimited" || (!snapshot.enforcementEnabled && unlimitedTesting);

  const composableTier = normalizeComposablePlanTier(
    effectiveUnlimited || snapshot.planTier === "agency"
      ? "pro_plus"
      : snapshot.planTier === "pro"
        ? "pro_creator"
        : "free",
  );
  const composablePolicy = COMPOSABLE_PLAN_POLICIES[composableTier];

  return NextResponse.json(
    {
      authenticated: true,
      tier: snapshot.planTier,
      unlimitedTesting: effectiveUnlimited,
      entitlements: effectiveUnlimited
        ? UNLIMITED_TESTING_ENTITLEMENTS
        : {
            tier: snapshot.planTier,
            label: STUDIO_PLAN_POLICIES[snapshot.planTier].label,
            maxSites: snapshot.policy.limits.maxSites,
            monthlyArticles: snapshot.policy.limits.articles,
            dailySnapshots: snapshot.planTier === "free" ? 5 : 50,
            customCnameAllowed:
              snapshot.planTier === "pro" ||
              snapshot.planTier === "agency" ||
              snapshot.planTier === "unlimited",
          },
      plans: PUBLIC_STUDIO_PLANS,
      studioSnapshot: snapshot,
      unreadNotifications,
      composableCredits: {
        planTier: composablePolicy.tier,
        label: composablePolicy.label,
        monthlyCredits: composablePolicy.monthlyCredits,
        initialDraftFreeAllowance: composablePolicy.initialDraftFreeAllowance,
        manualEditingUnlimited: composablePolicy.manualEditingUnlimited,
        zeroTokenShortcutsUnlimited: composablePolicy.zeroTokenShortcutsUnlimited,
        allowLlmAgentEdits: composablePolicy.allowLlmAgentEdits,
        actionCosts: COMPOSABLE_CREDIT_COSTS,
        unlimitedTesting: effectiveUnlimited,
      },
    },
    { headers: privateResponseHeaders },
  );
}

const ALLOWED_V2_ACTIONS = new Set<StudioQuotaAction>([
  "article",
  "visual",
  "inline_edit",
  "keyword_run",
  "social_post",
  "newsletter",
  "seo_audit_onpage",
  "seo_audit_tech",
  "seo_audit_offpage",
  "copilot_msg",
  "prompt_run",
]);

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      amount?: number;
      domain?: string;
    };

    if (body.action && ALLOWED_V2_ACTIONS.has(body.action as StudioQuotaAction)) {
      const result = await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: body.action as StudioQuotaAction,
        amount: typeof body.amount === "number" ? body.amount : 1,
        domain: typeof body.domain === "string" ? body.domain : null,
      });
      return NextResponse.json(result, {
        status: result.httpStatus,
        headers: privateResponseHeaders,
      });
    }

    // Legacy snapshot fallback
    const planTier = await getVerifiedStudioPlan(auth);
    const result = await enforceStudioQuota({
      request,
      action: "snapshot",
      planTier,
      userId: auth.userId,
    });

    return NextResponse.json(result, {
      status: result.allowed ? 200 : 429,
      headers: privateResponseHeaders,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify studio quota." },
      { status: 400, headers: privateResponseHeaders },
    );
  }
}
