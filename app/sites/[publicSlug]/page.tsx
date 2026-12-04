import type { Metadata } from "next";
import { PublishedSiteRendererV6 } from "@/features/website-builder/dashboard/PublishedSiteRendererV6";

export const metadata: Metadata = {
  title: "Published Website | DoItWithAI",
};

export default async function PublicPublishedSitePage({
  params,
}: {
  params: Promise<{ publicSlug: string }> | { publicSlug: string };
}) {
  const resolved = await Promise.resolve(params);
  return <PublishedSiteRendererV6 publicSlug={resolved.publicSlug} />;
}
