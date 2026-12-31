import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  getStudioQuotaSnapshotForUser,
  getStudioServiceRoleClient,
} from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

const CANONICAL_CHANNELS = new Map<string, string>([
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["linkedin", "LinkedIn"],
  ["linkedin_personal", "LinkedIn"],
  ["linkedin_company", "LinkedIn"],
  ["x", "X"],
  ["twitter", "X"],
  ["x (twitter)", "X"],
  ["threads", "Threads"],
  ["pinterest", "Pinterest"],
  ["youtube", "YouTube"],
  ["tiktok", "TikTok"],
  ["reddit", "Reddit"],
  ["quora", "Quora"],
  ["substack", "Substack"],
  ["medium", "Medium"],
  ["bluesky", "Bluesky"],
]);

function normalizeChannel(raw: string): string | null {
  const key = raw.trim().toLowerCase();
  return CANONICAL_CHANNELS.get(key) ?? null;
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  let rawChannels: unknown = [];
  try {
    const body = (await request.json()) as { channels?: unknown };
    rawChannels = body.channels;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  if (!Array.isArray(rawChannels) || rawChannels.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Select at least one social channel." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const normalized: string[] = [];
  for (const item of rawChannels) {
    if (typeof item !== "string") continue;
    const canonical = normalizeChannel(item);
    if (canonical && !normalized.includes(canonical)) {
      normalized.push(canonical);
    }
  }

  if (normalized.length === 0) {
    return NextResponse.json(
      { ok: false, error: "No valid social channels were provided." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const snapshot = await getStudioQuotaSnapshotForUser(auth.userId);
  const maxChannels = snapshot.policy.limits.socialChannelsMax;
  const isUnlimitedChannels =
    !snapshot.enforcementEnabled || snapshot.planTier === "unlimited" || maxChannels >= 13;

  if (!isUnlimitedChannels) {
    const existing = snapshot.selectedSocialChannels
      .map((c) => normalizeChannel(c) ?? c.trim())
      .filter(Boolean);

    const merged = [...existing];
    for (const ch of normalized) {
      if (!merged.some((e) => e.toLowerCase() === ch.toLowerCase())) {
        merged.push(ch);
      }
    }

    if (merged.length > maxChannels) {
      return NextResponse.json(
        {
          ok: false,
          code: "SOCIAL_CHANNEL_LIMIT_REACHED",
          selectedChannels: existing,
          maxChannels,
          error: `Your ${snapshot.policy.label} plan includes ${maxChannels} active social channels${existing.length > 0 ? ` (locked: ${existing.join(", ")})` : ""}. Upgrade to unlock more channels.`,
        },
        { status: 403, headers: privateResponseHeaders },
      );
    }

    const admin = getStudioServiceRoleClient();
    if (!admin) {
      return NextResponse.json(
        { ok: false, error: "Unable to save channel selection right now." },
        { status: 503, headers: privateResponseHeaders },
      );
    }

    const { error } = await admin
      .from("studio_user_entitlements")
      .update({ selected_social_channels: merged })
      .eq("user_id", auth.userId);

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Could not save your selected social channels." },
        { status: 500, headers: privateResponseHeaders },
      );
    }

    const updatedSnapshot = await getStudioQuotaSnapshotForUser(auth.userId);
    return NextResponse.json(
      {
        ok: true,
        selectedChannels: updatedSnapshot.selectedSocialChannels,
        maxChannels,
        studioSnapshot: updatedSnapshot,
      },
      { headers: privateResponseHeaders },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      selectedChannels: normalized,
      maxChannels: 10,
      studioSnapshot: snapshot,
    },
    { headers: privateResponseHeaders },
  );
}
