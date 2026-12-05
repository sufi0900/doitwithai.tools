import { createSupabasePublicClient } from "@/features/website-builder/lib/supabase/server";
import type { Metadata } from "next";
import { PublishedSiteRendererV6 } from "@/features/website-builder/dashboard/PublishedSiteRendererV6";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Published Website | DoItWithAI",
};

export default async function PublicPublishedSitePage({
  params,
}: {
  params: Promise<{ publicSlug: string }> | { publicSlug: string };
}) {
  const resolved = await Promise.resolve(params);
  const db = createSupabasePublicClient();
  const result = db && await db.from("builder_public_snapshots").select("document")
    .eq("kind", "builder_index").eq("slug", resolved.publicSlug).maybeSingle();
  return <PublishedSiteRendererV6 publicSlug={resolved.publicSlug} project={result?.data?.document ?? null} />;
}
