import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { todayIsoDate } from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";

const createFaqSchema = z.object({
  profileId: z.string().uuid(),
  platformId: z.string().min(1).max(32).default("all"),
  question: z.string().min(5).max(300),
  answer: z.string().min(10).max(2500),
  linkedBlogUrl: z.string().max(400).optional().default(""),
  isPublished: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-faqs-post",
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

  const parsed = createFaqSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid FAQ payload.",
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
    .from("social_tracker_faqs")
    .insert({
      profile_id: parsed.data.profileId,
      user_id: auth.userId,
      platform_id: parsed.data.platformId.trim().toLowerCase(),
      question: parsed.data.question.trim(),
      answer: parsed.data.answer.trim(),
      learned_date: todayIsoDate(),
      linked_blog_url: parsed.data.linkedBlogUrl.trim(),
      is_published: parsed.data.isPublished,
    })
    .select("*")
    .single();

  if (error || !data) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not save FAQ.", 502);
  }

  return NextResponse.json(
    { ok: true, faq: data },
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
    .from("social_tracker_faqs")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not delete FAQ.", 502);
  }

  return NextResponse.json(
    { ok: true, deletedId: id },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
