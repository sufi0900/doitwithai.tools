import React from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { loadSignedEmbedPayload } from "@/lib/social-tracker/embed.server";
import { isOriginAllowedForEmbed } from "@/lib/social-tracker/scoring";
import { EmbedGrowthWidgetClient } from "@/features/social-tracker/EmbedGrowthWidgetClient";
import type { GrowthTimeRange } from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verified Growth Tracker Embed | Do It With AI",
  robots: {
    index: false,
    follow: false,
  },
};

const VALID_RANGES = new Set<GrowthTimeRange>(["7d", "30d", "90d", "365d", "all"]);

export default async function EmbedGrowthWidgetPage({
  params,
  searchParams,
}: {
  params: { widgetId: string };
  searchParams?: { range?: string; theme?: string };
}) {
  const rawRange = (searchParams?.range || "").toLowerCase();
  const rangeOverride = VALID_RANGES.has(rawRange as GrowthTimeRange)
    ? (rawRange as GrowthTimeRange)
    : null;
  const forcedTheme =
    searchParams?.theme === "dark"
      ? "dark"
      : searchParams?.theme === "light"
        ? "light"
        : null;

  const payload = await loadSignedEmbedPayload({
    widgetId: params.widgetId,
    rangeOverride,
  });

  if (!payload) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
        This verified Growth Tracker widget is inactive or could not be found.
      </div>
    );
  }

  // Enforce owner domain lock when embedded on an external host
  const reqHeaders = headers();
  const referer = reqHeaders.get("referer");
  if (!isOriginAllowedForEmbed(referer, payload.widget.allowedDomains)) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-center text-xs text-amber-800 dark:text-amber-300">
        This verified Growth Tracker widget is restricted to authorized domains by its owner.
      </div>
    );
  }

  return (
    <div className="p-1 sm:p-2">
      <EmbedGrowthWidgetClient
        initialPayload={payload}
        forcedTheme={forcedTheme}
      />
    </div>
  );
}
