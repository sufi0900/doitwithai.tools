import { NextResponse } from "next/server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import {
  buildSocialQuotaSummary,
  getMonthlySocialPublishUsage,
} from "@/lib/studio/integrations/social-entitlements.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const ALLOWED_PROVIDERS = new Set([
  "wordpress",
  "gsc",
  "linkedin",
  "x",
  "instagram",
  "facebook",
  "threads",
  "youtube",
  "tiktok",
  "bluesky",
  "pinterest",
  "reddit",
  "buffer",
  "metricool",
  "ghost",
  "webflow",
  "shopify",
  "webhook",
]);

export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-integrations-list",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many integration requests. Retry shortly.",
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

  const { searchParams } = new URL(request.url);
  const siteId = (searchParams.get("siteId") || "").trim();

  let query = auth.supabase
    .from("studio_site_integrations")
    .select("id, site_id, provider, status, account_label, site_url, metadata, last_synced_at, created_at, updated_at")
    .eq("user_id", auth.userId)
    .order("updated_at", { ascending: false });

  if (siteId) {
    query = query.eq("site_id", siteId);
  }

  const [{ data, error }, quota, socialUsage] = await Promise.all([
    query,
    getStudioQuotaSnapshotForUser(auth.userId).catch(() => null),
    getMonthlySocialPublishUsage(auth.userId).catch(() => ({
      monthKey: "",
      publishes: 0,
      videoUploads: 0,
    })),
  ]);
  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load site integrations right now.",
      502,
      { retryable: true },
    );
  }

  const list = data ?? [];
  const connectedSocialProviders = list
    .filter((i) => i.status === "connected")
    .map((i) => String(i.provider || "").toLowerCase());

  const socialQuota = quota
    ? buildSocialQuotaSummary({
        tier: quota.planTier,
        enforcementEnabled: quota.enforcementEnabled,
        connectedProvidersOrdered: connectedSocialProviders,
        usage: socialUsage,
      })
    : null;

  return NextResponse.json(
    { ok: true, integrations: list, socialQuota },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function DELETE(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-integrations-delete",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many integration requests. Retry shortly.",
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

  const { searchParams } = new URL(request.url);
  const siteId = (searchParams.get("siteId") || "").trim();
  const provider = (searchParams.get("provider") || "").trim().toLowerCase();

  if (!siteId || !ALLOWED_PROVIDERS.has(provider)) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A valid siteId and provider are required to disconnect.",
      400,
    );
  }

  const { error } = await auth.supabase
    .from("studio_site_integrations")
    .delete()
    .eq("user_id", auth.userId)
    .eq("site_id", siteId)
    .eq("provider", provider);

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not disconnect integration right now.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, disconnected: provider, siteId },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
