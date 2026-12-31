import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

const createLogSchema = z.object({
  profileId: z.string().uuid(),
  platformId: z.string().min(1).max(32).default("all"),
  entryType: z
    .enum(["experiment", "algorithm_shift", "skill_learned", "milestone", "gsc_win"])
    .default("experiment"),
  title: z.string().min(3).max(180),
  whatITested: z.string().max(2000).optional().default(""),
  keyTakeaway: z.string().min(3).max(2000),
  metricImpact: z.string().max(240).optional().default(""),
  proofUrl: z.string().max(400).optional().default(""),
  linkedBlogUrl: z.string().max(400).optional().default(""),
  linkedSocialUrl: z.string().max(400).optional().default(""),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-logs-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many requests.", 429, {
      retryable: true,
      retryAfterSec: 60,
    });
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = createLogSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid experiment log payload.",
      400,
    );
  }

  const { data: prof } = await auth.supabase
    .from("social_tracker_profiles")
    .select("id")
    .eq("id", parsed.data.profileId)
    .eq("user_id", auth.userId)
    .maybeSingle();
  if (!prof) {
    return studioErrorResponse("NOT_FOUND", "Growth profile not found.", 404);
  }

  const { data, error } = await auth.supabase
    .from("social_tracker_logs")
    .insert({
      profile_id: parsed.data.profileId,
      user_id: auth.userId,
      platform_id: parsed.data.platformId.trim().toLowerCase(),
      entry_type: parsed.data.entryType,
      title: parsed.data.title.trim(),
      what_i_tested: parsed.data.whatITested.trim(),
      key_takeaway: parsed.data.keyTakeaway.trim(),
      metric_impact: parsed.data.metricImpact.trim(),
      proof_url: parsed.data.proofUrl.trim(),
      linked_blog_url: parsed.data.linkedBlogUrl.trim(),
      linked_social_url: parsed.data.linkedSocialUrl.trim(),
      is_published: parsed.data.isPublished,
    })
    .select("*")
    .single();

  if (error || !data) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not save experiment log.", 502);
  }

  return NextResponse.json(
    { ok: true, log: data },
    { status: 201, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) return studioErrorResponse("INVALID_INPUT", "id is required.", 400);

  const { error } = await auth.supabase
    .from("social_tracker_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not delete log entry.", 502);
  }

  return NextResponse.json(
    { ok: true, deletedId: id },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
