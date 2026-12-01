import type { Metadata } from "next";
import { Render, type Data } from "@puckeditor/core";
import { ComposableSiteChrome, composableRenderConfig } from "@/features/website-builder/composable/registry";
import { getPublishedComposableSite } from "@/features/website-builder/composable/publication-reader";
import { LocalComposablePublicFallback } from "@/features/website-builder/composable/LocalComposablePublicFallback";
import { sanitizePuckData } from "@/features/website-builder/composable/schema";

export const revalidate = 3600;

type ComposableRouteParams = {
  slug: string;
  pagePath?: string[];
};

function resolvePageSlug(pagePath?: string[]): string {
  const segment = pagePath?.[0]?.trim().toLowerCase();
  return segment || "home";
}

export async function generateMetadata({
  params,
}: {
  params: ComposableRouteParams;
}): Promise<Metadata> {
  const site = await getPublishedComposableSite(params.slug);
  const pageSlug = resolvePageSlug(params.pagePath);
  if (!site) {
    return {
      title: "Composable Website — DoItWithAI Builder",
      robots: { index: false, follow: false },
    };
  }

  const page =
    site.pages.find((candidate) => candidate.slug === pageSlug) ??
    site.pages[0];
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://doitwithai.tools";
  const canonicalPath =
    page.slug === "home"
      ? `/c/${site.slug}`
      : `/c/${site.slug}/${page.slug}`;

  return {
    title: `${page.title} — ${site.name}`,
    description:
      page.seoDescription ||
      `${site.name} powered by DoItWithAI Composable Website Engine.`,
    alternates: { canonical: `${base}${canonicalPath}` },
  };
}

export default async function ComposablePublicSitePage({
  params,
}: {
  params: ComposableRouteParams;
}) {
  const site = await getPublishedComposableSite(params.slug);
  const pageSlug = resolvePageSlug(params.pagePath);

  if (!site) {
    return (
      <LocalComposablePublicFallback slug={params.slug} pageSlug={pageSlug} />
    );
  }

  const page =
    site.pages.find((candidate) => candidate.slug === pageSlug) ??
    site.pages[0];
  const safeData = sanitizePuckData(page.data);
  const hasExplicitHeader = safeData.content.some(
    (block) => block.type === "SiteHeader",
  );
  const hasExplicitFooter = safeData.content.some(
    (block) => block.type === "SiteFooter",
  );

  return (
    <ComposableSiteChrome
      site={site}
      activePageSlug={page.slug}
      hideDefaultHeader={hasExplicitHeader}
      hideDefaultFooter={hasExplicitFooter}
    >
      <Render config={composableRenderConfig} data={safeData as Data} />
    </ComposableSiteChrome>
  );
}
