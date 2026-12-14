import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { dismissStudioNotifications } from "@/lib/billing/entitlement-events.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  const admin = getStudioServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Service unavailable." },
      { status: 503, headers: privateResponseHeaders },
    );
  }

  let notificationId: string | null = null;
  try {
    const body = (await request.json()) as { notificationId?: string | null };
    if (typeof body?.notificationId === "string" && body.notificationId.trim()) {
      notificationId = body.notificationId.trim();
    }
  } catch {
    // Empty body dismisses all unread notifications for the user
  }

  const ok = await dismissStudioNotifications(admin, auth.userId, notificationId);
  return NextResponse.json({ ok }, { headers: privateResponseHeaders });
}
