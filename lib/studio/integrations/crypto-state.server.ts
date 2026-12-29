import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { decryptProviderKey, encryptProviderKey } from "@/lib/ai/key-router.server";

export function readRuntimeEnv(keys: string[]): string {
  for (const key of keys) {
    const fromProcess = process.env[key];
    if (fromProcess && fromProcess.trim()) {
      return fromProcess.trim();
    }
  }
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    for (const key of keys) {
      const val = cfEnv?.[key];
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }
  } catch {
    // Non-Cloudflare runtime
  }
  return "";
}

export function getGoogleGscOAuthConfig(requestUrl: string): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  origin: string;
} {
  const clientId = readRuntimeEnv([
    "GOOGLE_GSC_CLIENT_ID",
    "GOOGLE_OAUTH_CLIENT_ID",
    "GOOGLE_CLIENT_ID",
  ]);
  const clientSecret = readRuntimeEnv([
    "GOOGLE_GSC_CLIENT_SECRET",
    "GOOGLE_OAUTH_CLIENT_SECRET",
    "GOOGLE_CLIENT_SECRET",
  ]);
  const configuredOrigin = readRuntimeEnv(["NEXT_PUBLIC_SITE_URL", "SITE_URL"]);
  const parsedRequest = new URL(requestUrl);
  const origin = (configuredOrigin || parsedRequest.origin).replace(/\/+$/, "");
  const redirectUri = `${origin}/api/studio/integrations/gsc/callback`;

  return { clientId, clientSecret, redirectUri, origin };
}

function getStateSigningSecret(): string {
  return readRuntimeEnv([
    "STUDIO_KEY_VAULT_SECRET",
    "SUPABASE_SERVICE_ROLE_KEY",
  ]);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const bin = atob(normalized + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function signHmacSha256(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return bytesToBase64Url(new Uint8Array(sig));
}

export interface SignedOAuthState {
  userId: string;
  siteId: string;
  returnTo: string;
  provider?: string;
  codeVerifier?: string;
  exp: number;
}

export async function createSignedOAuthState(
  payload: Omit<SignedOAuthState, "exp">,
  ttlSeconds = 600,
): Promise<string> {
  const secret = getStateSigningSecret();
  if (!secret) {
    throw new Error("STUDIO_KEY_VAULT_SECRET is not configured.");
  }
  const full: SignedOAuthState = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(full)));
  const sig = await signHmacSha256(encoded, secret);
  return `${encoded}.${sig}`;
}

export async function verifySignedOAuthState(
  token: string,
): Promise<SignedOAuthState | null> {
  const secret = getStateSigningSecret();
  if (!secret || !token || !token.includes(".")) return null;

  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  const expectedSig = await signHmacSha256(encoded, secret);
  if (expectedSig.length !== providedSig.length) return null;

  let diff = 0;
  for (let i = 0; i < expectedSig.length; i += 1) {
    diff |= expectedSig.charCodeAt(i) ^ providedSig.charCodeAt(i);
  }
  if (diff !== 0) return null;

  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(base64UrlToBytes(encoded)),
    ) as SignedOAuthState;
    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      typeof parsed.siteId !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function encryptIntegrationJson<T extends object>(value: T): Promise<string> {
  return encryptProviderKey(JSON.stringify(value));
}

export async function decryptIntegrationJson<T>(ciphertext: string): Promise<T> {
  const raw = await decryptProviderKey(ciphertext);
  return JSON.parse(raw) as T;
}

export function sanitizeReturnPath(raw: string | undefined, fallback = "/studio/on-page"): string {
  const candidate = (raw || "").trim();
  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }
  return candidate;
}
