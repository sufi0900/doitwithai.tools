import { publicToolError } from "@/lib/ai-tools/client-response";
import { getWebsiteAccessToken } from "@/lib/supabase/browser";
import type { SiteAssistantRequest, SiteAssistantResponse } from "./types";

export async function askSiteAssistant(
  input: SiteAssistantRequest,
  signal?: AbortSignal,
) {
  const token = await getWebsiteAccessToken().catch(() => null);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch("/api/ai-assistant/chat", {
    method: "POST",
    headers,
    body: JSON.stringify(input),
    signal,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      publicToolError(
        payload?.error?.message ||
          "The website assistant is unavailable. Please try again.",
        response.status,
      ),
    );
  }
  return payload as SiteAssistantResponse;
}
