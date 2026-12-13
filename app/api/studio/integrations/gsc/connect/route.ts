import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  createSignedOAuthState,
  getGoogleGscOAuthConfig,
  sanitizeReturnPath,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const connectGscSchema = z.object({
  siteId: z.string().uuid(),
  returnTo: z.string().max(240).optional(),
});

const GSC_READONLY_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-gsc-connect",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many Google Search Console connection requests. Retry shortly.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = connectGscSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "A valid siteId is required.", 400);
  }

  const { data: siteRow, error: siteErr } = await auth.supabase
    .from("studio_sites")
    .select("id")
    .eq("id", parsed.data.siteId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (siteErr || !siteRow) {
    return studioErrorResponse("NOT_FOUND", "Studio site not found.", 404);
  }

  const { clientId, clientSecret, redirectUri } = getGoogleGscOAuthConfig(request.url);
  if (!clientId || !clientSecret) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Google Search Console OAuth is not configured on the server yet (missing GOOGLE_GSC_CLIENT_ID / GOOGLE_GSC_CLIENT_SECRET).",
      503,
    );
  }

  const state = await createSignedOAuthState({
    userId: auth.userId,
    siteId: parsed.data.siteId,
    returnTo: sanitizeReturnPath(parsed.data.returnTo, "/studio/on-page"),
  });

  const authParams = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GSC_READONLY_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });

  return NextResponse.json(
    {
      ok: true,
      authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${authParams.toString()}`,
    },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
