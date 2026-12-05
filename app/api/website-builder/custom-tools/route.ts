import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase, getOwnedBuilderSite } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const submitToolSchema = z.object({
  siteId: z.string().max(120).optional(),
  toolName: z.string().min(3).max(120),
  desiredSlug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/i, "Slug may only contain letters, numbers, and hyphens."),
  category: z.string().min(2).max(60).default("Utility"),
  sourceFramework: z
    .enum(["html-js", "react-tsx", "nextjs", "python-script", "other"])
    .default("html-js"),
  description: z.string().min(10).max(600),
  /** Raw source code stored strictly as inert text for admin review (never eval'd) */
  sourceCode: z.string().min(20).max(150_000),
});

/**
 * Custom Tool Code Submission & Review Status API (Intent B).
 * Stores user-submitted tool code safely in `public.builder_custom_tool_submissions`
 * for admin security inspection & Next.js conversion before unlocking in the catalog.
 */
export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  const { data, error } = await auth.supabase
    .from("builder_custom_tool_submissions")
    .select(
      "id, site_id, tool_name, desired_slug, category, source_framework, description, status, approved_tool_slug, reviewer_notes, created_at, updated_at",
    )
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load custom tool submissions.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, submissions: data ?? [] },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "builder-custom-tool-submit",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many tool submissions right now. Please wait a moment.",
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

  try {
    const body = submitToolSchema.parse(await request.json());
    if (body.siteId && !await getOwnedBuilderSite(auth, body.siteId)) {
      return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
    }

    const { data, error } = await auth.supabase
      .from("builder_custom_tool_submissions")
      .insert({
        user_id: auth.userId,
        site_id: body.siteId || null,
        tool_name: body.toolName.trim(),
        desired_slug: body.desiredSlug.toLowerCase().trim(),
        category: body.category.trim(),
        source_framework: body.sourceFramework,
        description: body.description.trim(),
        source_code: body.sourceCode,
        status: "pending_review",
      })
      .select("id, tool_name, desired_slug, status, created_at")
      .single();

    if (error || !data) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not submit your custom tool right now.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        submission: data,
        message:
          "Submitted for security review & Next.js conversion. Once approved, it will unlock automatically in your Tools Catalog.",
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid custom tool submission.",
      400,
      { retryable: false },
    );
  }
}
