export type ComposablePlanTier = "free" | "pro_creator" | "pro_plus";

export type ComposableCreditAction =
  | "manual_visual_edit"
  | "deterministic_shortcut"
  | "agent_section_edit"
  | "agent_multi_tool_batch"
  | "prompt_to_site_generate";

export interface ComposablePlanPolicy {
  tier: ComposablePlanTier;
  label: string;
  monthlyCredits: number;
  initialDraftFreeAllowance: number;
  manualEditingUnlimited: true;
  zeroTokenShortcutsUnlimited: true;
  allowLlmAgentEdits: boolean;
}

export const COMPOSABLE_PLAN_POLICIES: Record<
  ComposablePlanTier,
  ComposablePlanPolicy
> = {
  free: {
    tier: "free",
    label: "Free",
    monthlyCredits: 0,
    initialDraftFreeAllowance: 1,
    manualEditingUnlimited: true,
    zeroTokenShortcutsUnlimited: true,
    allowLlmAgentEdits: false,
  },
  pro_creator: {
    tier: "pro_creator",
    label: "Pro Creator",
    monthlyCredits: 100,
    initialDraftFreeAllowance: 1,
    manualEditingUnlimited: true,
    zeroTokenShortcutsUnlimited: true,
    allowLlmAgentEdits: true,
  },
  pro_plus: {
    tier: "pro_plus",
    label: "Pro Plus",
    monthlyCredits: 400,
    initialDraftFreeAllowance: 1,
    manualEditingUnlimited: true,
    zeroTokenShortcutsUnlimited: true,
    allowLlmAgentEdits: true,
  },
};

export const COMPOSABLE_CREDIT_COSTS: Record<ComposableCreditAction, number> = {
  manual_visual_edit: 0,
  deterministic_shortcut: 0,
  agent_section_edit: 1,
  agent_multi_tool_batch: 2,
  prompt_to_site_generate: 3,
};

export interface CreditCheckInput {
  planTier: ComposablePlanTier;
  action: ComposableCreditAction;
  creditsUsedThisMonth: number;
  freeInitialDraftsUsed?: number;
  confirmedByUser?: boolean;
}

export interface CreditCheckDecision {
  allowed: boolean;
  creditsRequired: number;
  monthlyLimit: number;
  remainingBefore: number;
  remainingAfter: number;
  requiresConfirmation: boolean;
  confirmationMessage?: string;
  upgradeRecommended: boolean;
  reason: string;
}

export function normalizeComposablePlanTier(raw: unknown): ComposablePlanTier {
  if (typeof raw !== "string") return "free";
  const value = raw.trim().toLowerCase();
  if (value === "pro_plus" || value === "pro-plus" || value === "agency" || value === "scale") {
    return "pro_plus";
  }
  if (value === "pro_creator" || value === "pro-creator" || value === "pro" || value === "creator") {
    return "pro_creator";
  }
  return "free";
}

/**
 * Pure policy evaluator for Phase C6 credit gating and pause-and-confirm safeguards.
 */
export function evaluateComposableCreditAccess(
  input: CreditCheckInput,
): CreditCheckDecision {
  const policy = COMPOSABLE_PLAN_POLICIES[input.planTier] ?? COMPOSABLE_PLAN_POLICIES.free;
  const used = Math.max(0, Math.floor(input.creditsUsedThisMonth || 0));
  const remainingBefore = Math.max(0, policy.monthlyCredits - used);
  const baseCost = COMPOSABLE_CREDIT_COSTS[input.action];

  // Manual visual editing & 0-token shortcuts are always free on every plan.
  if (baseCost === 0) {
    return {
      allowed: true,
      creditsRequired: 0,
      monthlyLimit: policy.monthlyCredits,
      remainingBefore,
      remainingAfter: remainingBefore,
      requiresConfirmation: false,
      upgradeRecommended: false,
      reason: "Zero-credit action (always free on all plans).",
    };
  }

  // Free plan: 1 initial prompt-to-site draft allowed, unlimited manual edits, LLM agent gated.
  if (policy.tier === "free") {
    const draftsUsed = Math.max(0, Math.floor(input.freeInitialDraftsUsed || 0));
    if (
      input.action === "prompt_to_site_generate" &&
      draftsUsed < policy.initialDraftFreeAllowance
    ) {
      return {
        allowed: true,
        creditsRequired: 0,
        monthlyLimit: policy.monthlyCredits,
        remainingBefore: 0,
        remainingAfter: 0,
        requiresConfirmation: false,
        upgradeRecommended: false,
        reason: "Covered by Free plan initial-draft allowance.",
      };
    }

    return {
      allowed: false,
      creditsRequired: baseCost,
      monthlyLimit: policy.monthlyCredits,
      remainingBefore: 0,
      remainingAfter: 0,
      requiresConfirmation: false,
      upgradeRecommended: true,
      reason:
        input.action === "prompt_to_site_generate"
          ? "Free initial draft already used. Upgrade to Pro Creator (100 credits/mo) or edit manually for free."
          : "AI Website Agent edits require Pro Creator (100 credits/mo) or Pro Plus (400 credits/mo). Manual visual editing and instant 0-token shortcuts remain free.",
    };
  }

  // Paid plan insufficient credits check.
  if (remainingBefore < baseCost) {
    return {
      allowed: false,
      creditsRequired: baseCost,
      monthlyLimit: policy.monthlyCredits,
      remainingBefore,
      remainingAfter: remainingBefore,
      requiresConfirmation: false,
      upgradeRecommended: policy.tier !== "pro_plus",
      reason: `Insufficient monthly AI credits (${remainingBefore} remaining, ${baseCost} required).`,
    };
  }

  const remainingAfter = remainingBefore - baseCost;
  const lowBalanceThreshold = Math.max(5, Math.ceil(policy.monthlyCredits * 0.1));
  const needsConfirm =
    !input.confirmedByUser &&
    (baseCost >= 3 || remainingAfter <= lowBalanceThreshold);

  if (needsConfirm) {
    return {
      allowed: false,
      creditsRequired: baseCost,
      monthlyLimit: policy.monthlyCredits,
      remainingBefore,
      remainingAfter,
      requiresConfirmation: true,
      confirmationMessage: `This action uses ${baseCost} AI credit(s) and leaves ${remainingAfter} of ${policy.monthlyCredits} credits this month. Confirm to proceed.`,
      upgradeRecommended: false,
      reason: "Pause-and-confirm safeguard triggered before high-cost or low-balance debit.",
    };
  }

  return {
    allowed: true,
    creditsRequired: baseCost,
    monthlyLimit: policy.monthlyCredits,
    remainingBefore,
    remainingAfter,
    requiresConfirmation: false,
    upgradeRecommended: false,
    reason: `Approved (${baseCost} credit${baseCost === 1 ? "" : "s"} debited).`,
  };
}
