import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  aiQualityLoggingEnabled: z.boolean(),
});

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if (auth.ok === false) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  try {
    const { data, error } = await auth.supabase
      .from("user_privacy_preferences")
      .select("ai_quality_logging_enabled, updated_at")
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        {
          ok: true,
          aiQualityLoggingEnabled: true,
          retentionDays: 30,
          updatedAt: null,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        aiQualityLoggingEnabled:
          data ? data.ai_quality_logging_enabled !== false : true,
        retentionDays: 30,
        updatedAt: data?.updated_at ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        ok: true,
        aiQualityLoggingEnabled: true,
        retentionDays: 30,
        updatedAt: null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if (auth.ok === false) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  try {
    const raw = (await request.json()) as unknown;
    const parsed = updateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid privacy preference payload." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const { error } = await auth.supabase
      .from("user_privacy_preferences")
      .upsert(
        {
          user_id: auth.userId,
          ai_quality_logging_enabled: parsed.data.aiQualityLoggingEnabled,
          updated_at: now,
        },
        { onConflict: "user_id" },
      );

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Could not save privacy setting." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        aiQualityLoggingEnabled: parsed.data.aiQualityLoggingEnabled,
        retentionDays: 30,
        updatedAt: now,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
}
