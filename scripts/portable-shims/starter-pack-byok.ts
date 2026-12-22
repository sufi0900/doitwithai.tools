/**
 * Offline Starter Pack — Unified Browser BYOK Client
 * Supports Google Gemini, OpenAI, Groq, and OpenRouter directly from the browser
 * (including file:// offline HTML files) with keys stored in localStorage.
 */

export type ByokProvider = "gemini" | "openai" | "groq" | "openrouter";

export interface ByokSettings {
  provider: ByokProvider;
  apiKeys: Record<ByokProvider, string>;
  models: Record<ByokProvider, string>;
}

export const BYOK_STORAGE_KEY = "doitwithai_starter_pack_byok_v1";

export const PROVIDER_META: Record<
  ByokProvider,
  {
    label: string;
    defaultModel: string;
    placeholder: string;
    keyUrl: string;
    keyUrlLabel: string;
    note: string;
  }
> = {
  gemini: {
    label: "Google Gemini",
    defaultModel: "gemini-3.8-flash",
    placeholder: "AIzaSy...",
    keyUrl: "https://aistudio.google.com/app/apikey",
    keyUrlLabel: "Get free Gemini key →",
    note: "Generous free tier. Recommended default for all AI SEO tools.",
  },
  groq: {
    label: "Groq",
    defaultModel: "llama-3.3-70b-versatile",
    placeholder: "gsk_...",
    keyUrl: "https://console.groq.com/keys",
    keyUrlLabel: "Get free Groq key →",
    note: "Ultra-fast inference with a generous free tier.",
  },
  openai: {
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    placeholder: "sk-...",
    keyUrl: "https://platform.openai.com/api-keys",
    keyUrlLabel: "OpenAI API keys →",
    note: "Direct browser calls using your OpenAI billing balance.",
  },
  openrouter: {
    label: "OpenRouter",
    defaultModel: "google/gemini-3.8-flash",
    placeholder: "sk-or-v1-...",
    keyUrl: "https://openrouter.ai/keys",
    keyUrlLabel: "OpenRouter keys →",
    note: "Access 100+ models (Claude, GPT, Gemini, Llama) with one key.",
  },
};

export function getDefaultByokSettings(): ByokSettings {
  return {
    provider: "gemini",
    apiKeys: {
      gemini: "",
      openai: "",
      groq: "",
      openrouter: "",
    },
    models: {
      gemini: PROVIDER_META.gemini.defaultModel,
      openai: PROVIDER_META.openai.defaultModel,
      groq: PROVIDER_META.groq.defaultModel,
      openrouter: PROVIDER_META.openrouter.defaultModel,
    },
  };
}

export function loadByokSettings(): ByokSettings {
  const defaults = getDefaultByokSettings();
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    const provider: ByokProvider =
      parsed.provider && parsed.provider in PROVIDER_META
        ? parsed.provider
        : defaults.provider;
    const mergedModels = {
      ...defaults.models,
      ...(parsed.models || {}),
    };
    // Auto-migrate retired Gemini 2.5 Flash defaults to Gemini 3.8 Flash
    if (!mergedModels.gemini || mergedModels.gemini === "gemini-2.5-flash") {
      mergedModels.gemini = PROVIDER_META.gemini.defaultModel;
    }
    if (!mergedModels.openrouter || mergedModels.openrouter === "google/gemini-2.5-flash") {
      mergedModels.openrouter = PROVIDER_META.openrouter.defaultModel;
    }
    return {
      provider,
      apiKeys: {
        ...defaults.apiKeys,
        ...(parsed.apiKeys || {}),
      },
      models: mergedModels,
    };
  } catch {
    return defaults;
  }
}

export function saveByokSettings(settings: ByokSettings): void {
  try {
    window.localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent("starter-pack-byok-changed"));
  } catch {
    /* ignore storage quota errors */
  }
}

export function getActiveByokCredentials(): {
  provider: ByokProvider;
  apiKey: string;
  model: string;
} | null {
  const s = loadByokSettings();
  const activeKey = (s.apiKeys[s.provider] || "").trim();
  if (activeKey.length >= 10) {
    return {
      provider: s.provider,
      apiKey: activeKey,
      model: (s.models[s.provider] || PROVIDER_META[s.provider].defaultModel).trim(),
    };
  }
  // Fallback: if another provider has a saved key, use it automatically
  for (const p of ["gemini", "groq", "openai", "openrouter"] as ByokProvider[]) {
    const k = (s.apiKeys[p] || "").trim();
    if (k.length >= 10) {
      return {
        provider: p,
        apiKey: k,
        model: (s.models[p] || PROVIDER_META[p].defaultModel).trim(),
      };
    }
  }
  return null;
}

export function requestOpenByokModal(): void {
  try {
    window.dispatchEvent(new CustomEvent("starter-pack-open-byok"));
  } catch {
    /* noop */
  }
}

function extractBalancedJson(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

export async function generateByokJson<T = unknown>(params: {
  system: string;
  user: string;
  schemaHint?: string;
  maxTokens?: number;
  nativeFetch?: typeof window.fetch;
}): Promise<{ data: T; provider: ByokProvider; model: string }> {
  const creds = getActiveByokCredentials();
  if (!creds) {
    requestOpenByokModal();
    throw new Error(
      "Add your free Google Gemini, Groq, OpenAI, or OpenRouter API key in the API Keys button (top right) to run AI generation offline.",
    );
  }

  const doFetch = params.nativeFetch || window.fetch.bind(window);
  const maxTokens = params.maxTokens ?? 4096;
  const fullSystem = [
    params.system,
    "CRITICAL OUTPUT FORMAT: Return ONLY a single valid JSON object matching the requested schema. Do not wrap in markdown code fences or add commentary outside the JSON.",
    params.schemaHint ? `REQUIRED JSON SHAPE:\n${params.schemaHint}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  let rawText = "";

  if (creds.provider === "gemini") {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      creds.model,
    )}:generateContent?key=${encodeURIComponent(creds.apiKey)}`;
    const res = await doFetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: fullSystem }] },
        contents: [{ role: "user", parts: [{ text: params.user }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: maxTokens,
          responseMimeType: "application/json",
        },
      }),
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = `Gemini API error (${res.status})`;
      try {
        const j = JSON.parse(text) as { error?: { message?: string } };
        if (j.error?.message) msg = j.error.message;
      } catch {
        /* ignore */
      }
      throw new Error(msg);
    }
    const parsed = JSON.parse(text) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    rawText =
      parsed.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("") || "";
  } else {
    const endpoint =
      creds.provider === "openai"
        ? "https://api.openai.com/v1/chat/completions"
        : creds.provider === "groq"
          ? "https://api.groq.com/openai/v1/chat/completions"
          : "https://openrouter.ai/api/v1/chat/completions";

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${creds.apiKey}`,
    };
    if (creds.provider === "openrouter") {
      headers["HTTP-Referer"] = "https://doitwithai.tools";
      headers["X-Title"] = "Offline AI SEO Starter Pack";
    }

    const res = await doFetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: creds.model,
        temperature: 0.3,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: fullSystem },
          { role: "user", content: params.user },
        ],
      }),
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = `${PROVIDER_META[creds.provider].label} API error (${res.status})`;
      try {
        const j = JSON.parse(text) as { error?: { message?: string } };
        if (j.error?.message) msg = j.error.message;
      } catch {
        /* ignore */
      }
      throw new Error(msg);
    }
    const parsed = JSON.parse(text) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    rawText = parsed.choices?.[0]?.message?.content || "";
  }

  if (!rawText.trim()) {
    throw new Error("The AI provider returned an empty response. Please try again.");
  }

  const jsonStr = extractBalancedJson(rawText);
  try {
    return {
      data: JSON.parse(jsonStr) as T,
      provider: creds.provider,
      model: creds.model,
    };
  } catch {
    throw new Error(
      "The AI provider returned malformed JSON. Try again or switch to Gemini 2.5 Flash / GPT-4o-mini in API Keys.",
    );
  }
}
