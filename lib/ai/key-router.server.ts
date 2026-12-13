import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import type { StudioPlanTier } from "@/lib/billing/studio-plans";

export type AiKeyProvider =
  | "gemini"
  | "openai"
  | "anthropic"
  | "openrouter"
  | "cloudflare"
  | "fal"
  | "other";

export type AiTrafficLane = "free_lane" | "paid_lane" | "fallback";

export interface ResolvedProviderKey {
  keyId: string | null;
  provider: AiKeyProvider;
  lane: AiTrafficLane;
  apiKey: string;
  source: "vault" | "env";
}

function getVaultMasterSecret(): string {
  const fromProcess =
    process.env.STUDIO_KEY_VAULT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (fromProcess.trim()) return fromProcess.trim();
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    const raw = String(
      cfEnv?.STUDIO_KEY_VAULT_SECRET ?? cfEnv?.SUPABASE_SERVICE_ROLE_KEY ?? "",
    ).trim();
    if (raw) return raw;
  } catch {
    // Non-Workers environment
  }
  return "";
}

async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(secret);
  const digest = await crypto.subtle.digest("SHA-256", raw);
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export async function encryptProviderKey(plaintextKey: string): Promise<string> {
  const secret = getVaultMasterSecret();
  if (!secret) {
    throw new Error("STUDIO_KEY_VAULT_SECRET is not configured.");
  }
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintextKey.trim());
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );
  return `v1:${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(encrypted))}`;
}

export async function decryptProviderKey(ciphertext: string): Promise<string> {
  const secret = getVaultMasterSecret();
  if (!secret) {
    throw new Error("STUDIO_KEY_VAULT_SECRET is not configured.");
  }
  const parts = ciphertext.split(":");
  if (parts.length !== 3 || parts[0] !== "v1") {
    throw new Error("Unsupported encrypted key format.");
  }
  const iv = base64ToBytes(parts[1]);
  const data = base64ToBytes(parts[2]);
  const key = await deriveAesKey(secret);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    data as BufferSource,
  );
  return new TextDecoder().decode(decrypted);
}

export function maskApiKeyHint(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (trimmed.length <= 8) return "****";
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

function resolveEnvFallbackKey(provider: AiKeyProvider): string {
  const envMap: Record<AiKeyProvider, string[]> = {
    gemini: ["GEMINI_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY"],
    openai: ["OPENAI_API_KEY"],
    anthropic: ["ANTHROPIC_API_KEY"],
    openrouter: ["OPENROUTER_API_KEY"],
    cloudflare: ["CLOUDFLARE_API_TOKEN"],
    fal: ["FAL_KEY"],
    other: [],
  };
  for (const name of envMap[provider] ?? []) {
    const val = process.env[name]?.trim();
    if (val) return val;
  }
  return "";
}

/**
 * Resolves the highest-priority healthy API key for a given provider and user tier.
 * Free users route to `free_lane` -> `fallback`; Paid/Unlimited route to `paid_lane` -> `fallback`.
 * Gracefully falls back to environment variables when no vault keys are stored yet.
 */
export async function resolvePooledProviderKey(params: {
  provider: AiKeyProvider;
  planTier: StudioPlanTier;
  preferFallback?: boolean;
}): Promise<ResolvedProviderKey | null> {
  const primaryLane: AiTrafficLane =
    params.planTier === "free" ? "free_lane" : "paid_lane";
  const laneOrder: AiTrafficLane[] = params.preferFallback
    ? ["fallback", primaryLane]
    : [primaryLane, "fallback"];

  const admin = getStudioServiceRoleClient();
  if (admin) {
    try {
      const { data } = await admin
        .from("studio_ai_provider_keys")
        .select("id, provider, encrypted_key, lane, priority, monthly_budget_usd, spent_usd_micros")
        .eq("provider", params.provider)
        .eq("is_active", true)
        .in("lane", laneOrder)
        .order("priority", { ascending: true })
        .limit(12);

      if (Array.isArray(data) && data.length > 0) {
        for (const targetLane of laneOrder) {
          const candidate = data.find((row) => {
            if (row.lane !== targetLane) return false;
            const budget = row.monthly_budget_usd ? Number(row.monthly_budget_usd) * 1_000_000 : null;
            const spent = Number(row.spent_usd_micros ?? 0);
            return budget === null || spent < budget;
          });
          if (candidate?.encrypted_key) {
            const decrypted = await decryptProviderKey(String(candidate.encrypted_key));
            if (decrypted) {
              return {
                keyId: String(candidate.id),
                provider: params.provider,
                lane: targetLane,
                apiKey: decrypted,
                source: "vault",
              };
            }
          }
        }
      }
    } catch {
      // Fall through cleanly to environment key fallback
    }
  }

  const envKey = resolveEnvFallbackKey(params.provider);
  if (!envKey) return null;
  return {
    keyId: null,
    provider: params.provider,
    lane: primaryLane,
    apiKey: envKey,
    source: "env",
  };
}

export async function recordProviderKeyHealth(params: {
  keyId: string | null;
  had429?: boolean;
  spentUsdMicros?: number;
}): Promise<void> {
  if (!params.keyId) return;
  const admin = getStudioServiceRoleClient();
  if (!admin) return;
  try {
    const { data } = await admin
      .from("studio_ai_provider_keys")
      .select("spent_usd_micros, error_429_count")
      .eq("id", params.keyId)
      .maybeSingle();

    if (!data) return;
    const nowIso = new Date().toISOString();
    await admin
      .from("studio_ai_provider_keys")
      .update({
        spent_usd_micros:
          Number(data.spent_usd_micros ?? 0) +
          Math.max(0, Math.floor(params.spentUsdMicros ?? 0)),
        error_429_count:
          Number(data.error_429_count ?? 0) + (params.had429 ? 1 : 0),
        last_used_at: nowIso,
        ...(params.had429 ? { last_error_at: nowIso } : {}),
      })
      .eq("id", params.keyId);
  } catch {
    // Non-blocking health telemetry
  }
}
