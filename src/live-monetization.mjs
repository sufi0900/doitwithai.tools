export const monetizationUuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const allowedPlanTiers = new Set(["free", "starter", "pro", "agency", "unlimited"]);
export const allowedEntitlementStatuses = new Set(["active", "trialing", "past_due", "paused", "canceled", "scheduled_cancel", "revoked"]);
export const allowedAiProviders = new Set(["gemini", "openai", "bedrock", "anthropic", "openrouter", "cloudflare", "fal", "other"]);
export const allowedAiLanes = new Set(["free_lane", "paid_lane", "fallback"]);
export const allowedAiKeyStatuses = new Set(["active", "paused", "disabled"]);

async function callMonetizationRpc(env, rpc, parameters, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) {
    throw new Error("Monetization control configuration is incomplete.");
  }

  return fetcher(`${ADMIN_SUPABASE_URL}/rest/v1/rpc/${rpc}`, {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify(parameters ?? {}),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
}

function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Encrypts a provider API key using the exact v1 AES-256-GCM envelope
 * expected by doitwithai.tools lib/ai/key-router.server.ts.
 */
export async function encryptProviderKeySecret(plaintextKey, vaultSecret) {
  const cleanKey = typeof plaintextKey === "string" ? plaintextKey.trim() : "";
  const cleanSecret = typeof vaultSecret === "string" ? vaultSecret.trim() : "";
  if (!cleanKey || cleanKey.length > 512) {
    throw new Error("Provider API key must be between 1 and 512 characters.");
  }
  if (!cleanSecret || cleanSecret.length < 16) {
    throw new Error("STUDIO_KEY_VAULT_SECRET must be configured (min 16 chars).");
  }

  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(cleanSecret));
  const aesKey = await crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    encoder.encode(cleanKey),
  );
  return `v1:${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(encrypted))}`;
}

export async function fetchLiveMonetizationOverview(env, fetcher = globalThis.fetch) {
  const res = await callMonetizationRpc(env, "studio_admin_monetization_overview_v1", {}, fetcher);
  if (res.status === 404) {
    return {
      configured: false,
      migrationRequired: true,
      tiers: {
        totalUsers: 0,
        paidActive: 0,
        freeUsers: 0,
        starter: 0,
        pro: 0,
        agency: 0,
        unlimited: 0,
        paddleActive: 0,
        adminOverrides: 0,
        pastDue: 0,
        estimatedMrrUsd: 0,
      },
      monthlyUsage: {
        periodKey: new Date().toISOString().slice(0, 7),
        articles: 0,
        inlineEdits: 0,
        visuals: 0,
        keywordRuns: 0,
        socialPosts: 0,
        newsletters: 0,
        seoAudits: 0,
        copilotMsgs: 0,
        activeQuotaUsers: 0,
      },
      domainWatchlist: [],
      aiKeys: [],
    };
  }
  if (!res.ok) throw new Error("Monetization overview request failed.");
  const data = await res.json();
  return { configured: true, migrationRequired: false, ...data };
}

export async function fetchLiveUserBilling(env, userId, fetcher = globalThis.fetch) {
  if (!monetizationUuidPattern.test(userId ?? "")) {
    throw new Error("Invalid user ID.");
  }
  const res = await callMonetizationRpc(
    env,
    "studio_admin_get_user_billing_v1",
    { p_target_user_id: userId.toLowerCase() },
    fetcher,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("User billing lookup failed.");
  return res.json();
}

export async function cancelCreemSubscriptionIfConfigured(env, subscriptionId, fetcher = globalThis.fetch) {
  const apiKey = typeof env?.CREEM_API_KEY === "string" ? env.CREEM_API_KEY.trim() : "";
  const subId = typeof subscriptionId === "string" ? subscriptionId.trim() : "";
  if (!apiKey || !subId) {
    return { attempted: false, cancelled: false, reason: !apiKey ? "CREEM_API_KEY_NOT_CONFIGURED" : "NO_SUBSCRIPTION_ID" };
  }
  const baseUrl = String(env?.CREEM_TEST_MODE ?? "").toLowerCase() === "true"
    ? "https://test-api.creem.io"
    : "https://api.creem.io";
  try {
    const res = await fetcher(`${baseUrl}/v1/subscriptions/${encodeURIComponent(subId)}/cancel`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ mode: "immediate" }),
      signal: AbortSignal.timeout(7000),
    });
    return { attempted: true, cancelled: res.ok, status: res.status };
  } catch {
    return { attempted: true, cancelled: false, reason: "NETWORK_ERROR" };
  }
}

export async function setLiveUserPlan(env, payload, fetcher = globalThis.fetch) {
  const userId = typeof payload?.userId === "string" ? payload.userId.trim().toLowerCase() : "";
  const planTier = typeof payload?.planTier === "string" ? payload.planTier.trim().toLowerCase() : "";
  const status = typeof payload?.status === "string" ? payload.status.trim().toLowerCase() : "active";
  const note = typeof payload?.note === "string" ? payload.note.trim().slice(0, 400) : null;
  const clearOverride = payload?.clearOverride === true;
  const cancelCreemSub = payload?.cancelCreemSub === true;

  if (!monetizationUuidPattern.test(userId) || !allowedPlanTiers.has(planTier) || !allowedEntitlementStatuses.has(status)) {
    throw new Error("Invalid plan override payload.");
  }

  const res = await callMonetizationRpc(
    env,
    "studio_admin_set_user_plan_v1",
    {
      p_target_user_id: userId,
      p_plan_tier: planTier,
      p_status: status,
      p_admin_actor: "owner",
      p_note: note || null,
      p_clear_override: clearOverride,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not update user plan.");
  const data = await res.json();

  if (cancelCreemSub && data?.provider_subscription_id) {
    const creemCancel = await cancelCreemSubscriptionIfConfigured(env, data.provider_subscription_id, fetcher);
    return { ...data, creemCancel };
  }
  return data;
}

export async function adjustLiveUserQuota(env, payload, fetcher = globalThis.fetch) {
  const userId = typeof payload?.userId === "string" ? payload.userId.trim().toLowerCase() : "";
  const resetMonthly = payload?.resetMonthly === true;
  const bonusArticles = Number.isInteger(payload?.bonusArticles) ? payload.bonusArticles : 0;
  const bonusVisuals = Number.isInteger(payload?.bonusVisuals) ? payload.bonusVisuals : 0;

  if (
    !monetizationUuidPattern.test(userId) ||
    bonusArticles < 0 || bonusArticles > 500 ||
    bonusVisuals < 0 || bonusVisuals > 1500
  ) {
    throw new Error("Invalid quota adjustment payload.");
  }

  const res = await callMonetizationRpc(
    env,
    "studio_admin_adjust_user_quota_v1",
    {
      p_target_user_id: userId,
      p_reset_monthly: resetMonthly,
      p_bonus_articles: bonusArticles,
      p_bonus_visuals: bonusVisuals,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not adjust user quota.");
  return res.json();
}

export async function saveLiveAiKey(env, payload, fetcher = globalThis.fetch) {
  const provider = typeof payload?.provider === "string" ? payload.provider.trim().toLowerCase() : "";
  const lane = typeof payload?.lane === "string" ? payload.lane.trim().toLowerCase() : "";
  const label = typeof payload?.label === "string" ? payload.label.trim() : "";
  const apiKey = typeof payload?.apiKey === "string" ? payload.apiKey.trim() : "";
  const modelOverride = typeof payload?.modelOverride === "string" ? payload.modelOverride.trim().slice(0, 120) : null;
  const priority = Number.isInteger(payload?.priority) ? Math.max(1, Math.min(payload.priority, 1000)) : 10;
  const monthlyBudgetUsd = typeof payload?.monthlyBudgetUsd === "number" && Number.isFinite(payload.monthlyBudgetUsd) && payload.monthlyBudgetUsd >= 0
    ? payload.monthlyBudgetUsd
    : null;
  const rpmLimit = Number.isInteger(payload?.rpmLimit) && payload.rpmLimit > 0 ? payload.rpmLimit : null;
  const rpdLimit = Number.isInteger(payload?.rpdLimit) && payload.rpdLimit > 0 ? payload.rpdLimit : null;

  if (
    !allowedAiProviders.has(provider) ||
    !allowedAiLanes.has(lane) ||
    label.length < 2 || label.length > 120 ||
    apiKey.length < 8 || apiKey.length > 512
  ) {
    throw new Error("Invalid AI key payload.");
  }

  const vaultSecret = env.STUDIO_KEY_VAULT_SECRET ?? "";
  const encryptedSecret = await encryptProviderKeySecret(apiKey, vaultSecret);

  const res = await callMonetizationRpc(
    env,
    "studio_admin_upsert_ai_key_v1",
    {
      p_provider: provider,
      p_lane: lane,
      p_label: label,
      p_encrypted_secret: encryptedSecret,
      p_model_override: modelOverride || null,
      p_priority: priority,
      p_monthly_budget_usd: monthlyBudgetUsd,
      p_rpm_limit: rpmLimit,
      p_rpd_limit: rpdLimit,
    },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not save encrypted AI key.");
  return res.json();
}

export async function toggleLiveAiKey(env, payload, fetcher = globalThis.fetch) {
  const keyId = typeof payload?.keyId === "string" ? payload.keyId.trim().toLowerCase() : "";
  const status = typeof payload?.status === "string" ? payload.status.trim().toLowerCase() : "";

  if (!monetizationUuidPattern.test(keyId) || !allowedAiKeyStatuses.has(status)) {
    throw new Error("Invalid AI key status payload.");
  }

  const res = await callMonetizationRpc(
    env,
    "studio_admin_toggle_ai_key_v1",
    { p_key_id: keyId, p_status: status },
    fetcher,
  );
  if (!res.ok) throw new Error("Could not update AI key status.");
  return res.json();
}

export async function deleteLiveUser(env, payload, fetcher = globalThis.fetch) {
  const userId = typeof payload?.userId === "string" ? payload.userId.trim().toLowerCase() : "";
  const clearDomainUsage = payload?.clearDomainUsage !== false;
  const cancelCreemSub = payload?.cancelCreemSub === true;

  if (!monetizationUuidPattern.test(userId)) {
    throw new Error("Invalid user ID.");
  }

  let creemCancel = null;
  if (cancelCreemSub) {
    try {
      const billing = await fetchLiveUserBilling(env, userId, fetcher);
      const subId = billing?.entitlement?.providerSubscriptionId;
      if (subId) {
        creemCancel = await cancelCreemSubscriptionIfConfigured(env, subId, fetcher);
      }
    } catch {
      // Non-blocking: proceed with deletion even if Creem lookup transiently fails
    }
  }

  const res = await callMonetizationRpc(
    env,
    "studio_admin_delete_user_v1",
    {
      p_target_user_id: userId,
      p_clear_domain_usage: clearDomainUsage,
    },
    fetcher,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Could not delete user account.");
  const data = await res.json();
  if (!data) return null;
  return creemCancel ? { ...data, creemCancel } : data;
}
