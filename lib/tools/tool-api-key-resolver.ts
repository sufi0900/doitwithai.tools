/**
 * Phase V2-2 — Default Platform API Key + Optional BYOK Override Resolver
 *
 * Guarantees every AI tool inside Website Builder works out-of-the-box using
 * the platform's own server-side API key (matching `/tools/*`), while allowing
 * users to optionally override it with their own BYOK key.
 */

export type ToolApiProvider = "gemini" | "openai" | "openrouter";

export type ToolApiKeySource = "byok" | "platform-default" | "missing";

export interface ResolvedToolApiCredential {
  ok: boolean;
  provider: ToolApiProvider | null;
  apiKey: string | null;
  source: ToolApiKeySource;
  errorMessage?: string;
}

export interface ResolveToolApiKeyInput {
  /** Optional user-supplied BYOK key from header or request body */
  userApiKey?: string | null;
  /** Optional user-preferred provider when supplying a BYOK key */
  preferredProvider?: ToolApiProvider | null;
}

function cleanKey(value?: string | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length >= 10 ? trimmed : null;
}

function detectProviderFromKey(key: string): ToolApiProvider {
  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-or-")) return "openrouter";
  return "openai";
}

/**
 * Resolves the active API credential for Website Builder tool execution:
 * 1. If a valid user BYOK key is supplied, use it (`source: "byok"`).
 * 2. Otherwise, fall back automatically to the platform's configured server
 *    environment keys (`source: "platform-default"`).
 * Never rejects a request simply because the user did not supply a BYOK key.
 */
export function resolveWebsiteToolApiCredential(
  input: ResolveToolApiKeyInput = {}
): ResolvedToolApiCredential {
  const byok = cleanKey(input.userApiKey);
  if (byok) {
    return {
      ok: true,
      provider: input.preferredProvider ?? detectProviderFromKey(byok),
      apiKey: byok,
      source: "byok",
    };
  }

  // Platform default keys (checked in the same priority order as `/tools/*`)
  const geminiKey =
    cleanKey(process.env.GEMINI_API_KEY) ??
    cleanKey(process.env.GOOGLE_GENERATIVE_AI_API_KEY) ??
    cleanKey(process.env.GOOGLE_API_KEY);
  if (geminiKey) {
    return {
      ok: true,
      provider: "gemini",
      apiKey: geminiKey,
      source: "platform-default",
    };
  }

  const openaiKey = cleanKey(process.env.OPENAI_API_KEY);
  if (openaiKey) {
    return {
      ok: true,
      provider: "openai",
      apiKey: openaiKey,
      source: "platform-default",
    };
  }

  const openrouterKey = cleanKey(process.env.OPENROUTER_API_KEY);
  if (openrouterKey) {
    return {
      ok: true,
      provider: "openrouter",
      apiKey: openrouterKey,
      source: "platform-default",
    };
  }

  return {
    ok: false,
    provider: null,
    apiKey: null,
    source: "missing",
    errorMessage:
      "No server-side default API key is configured on this deployment. Add a key in environment settings or enter an optional BYOK key.",
  };
}

/**
 * Extracts an optional BYOK key from standard Website Builder request headers
 * or JSON payload without ever requiring one.
 */
export function extractOptionalByokKey(
  headers: Headers,
  body?: Record<string, unknown> | null
): string | null {
  const headerKey =
    headers.get("x-user-api-key") ??
    headers.get("x-byok-api-key") ??
    headers.get("x-gemini-api-key") ??
    headers.get("x-openai-api-key");

  if (cleanKey(headerKey)) return cleanKey(headerKey);

  if (body && typeof body === "object") {
    const candidate =
      body.userApiKey ?? body.byokApiKey ?? body.apiKey ?? body.customApiKey;
    if (typeof candidate === "string") {
      return cleanKey(candidate);
    }
  }

  return null;
}
