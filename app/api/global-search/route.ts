import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import type { GlobalSearchItem } from "@/lib/search/types";

const searchClient = client.withConfig({
  useCdn: true,
  perspective: "published",
  timeout: 7000,
});

const ARTICLE_ROUTE_MAP: Record<string, [string, string]> = {
  seo: ["ai-seo", "SEO Guide"],
  aitool: ["ai-tools", "AI Tool Guide"],
  coding: ["ai-code", "Build with AI"],
  makemoney: ["ai-learn-earn", "Learn & Earn"],
};

const GLOBAL_SANITY_SEARCH_QUERY = `{
  "articles": *[
    _type in ["seo", "aitool", "coding", "makemoney"] &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    (title match $pattern || overview match $pattern)
  ] | order(publishedAt desc) [0...10] {
    _id,
    _type,
    title,
    "slug": slug.current,
    overview
  },
  "resources": *[
    _type == "freeResources" &&
    !(_id in path("drafts.**")) &&
    (title match $pattern || overview match $pattern || resourceFormat match $pattern)
  ] | order(coalesce(isHomePageFeature, false) desc, publishedAt desc) [0...6] {
    _id,
    title,
    overview,
    "format": resourceFormat,
    resourceLink
  }
}`;

interface SanityArticleHit {
  _id: string;
  _type: string;
  title?: string;
  slug?: string;
  overview?: string;
}

interface SanityResourceHit {
  _id: string;
  title?: string;
  overview?: string;
  format?: string;
  resourceLink?: string;
}

function safeInternalOrExternalHref(link?: string): {
  href: string;
  external: boolean;
} {
  if (!link || typeof link !== "string") {
    return { href: "/free-ai-resources", external: false };
  }
  if (link.startsWith("/")) {
    return { href: link, external: false };
  }
  try {
    const parsed = new URL(link);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { href: parsed.href, external: true };
    }
  } catch {
    // fallback below
  }
  return { href: "/free-ai-resources", external: false };
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.trim().slice(0, 100);

  if (query.length < 2) {
    return NextResponse.json(
      { results: [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  }

  try {
    // Sanitize GROQ wildcard characters so user input is always safe
    const safeTerm = query.replace(/[*?\\"]/g, " ").trim();
    if (!safeTerm) {
      return NextResponse.json({ results: [] });
    }

    const pattern = `*${safeTerm}*`;
    const data = await searchClient.fetch<{
      articles?: SanityArticleHit[];
      resources?: SanityResourceHit[];
    }>(GLOBAL_SANITY_SEARCH_QUERY, { pattern });

    const articleResults: GlobalSearchItem[] = (data?.articles ?? [])
      .filter((a) => Boolean(a.title && a.slug))
      .map((a) => {
        const [segment, badge] =
          ARTICLE_ROUTE_MAP[a._type] || ARTICLE_ROUTE_MAP.seo;
        return {
          id: `article-${a._id}`,
          title: a.title || "Untitled Article",
          description:
            a.overview ||
            `Read this ${badge.toLowerCase()} on Do It With AI Tools.`,
          href: `/${segment}/${a.slug}`,
          type: "article",
          badge,
        };
      });

    const resourceResults: GlobalSearchItem[] = (data?.resources ?? [])
      .filter((r) => Boolean(r.title))
      .map((r) => {
        const target = safeInternalOrExternalHref(r.resourceLink);
        return {
          id: `resource-${r._id}`,
          title: r.title || "Free AI Resource",
          description:
            r.overview ||
            "Free downloadable AI template, prompt, or checklist.",
          href: target.href,
          external: target.external,
          type: "resource",
          badge: r.format ? `Free ${r.format}` : "Free Resource",
        };
      });

    return NextResponse.json(
      { results: [...articleResults, ...resourceResults] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("[global-search] Sanity search failed:", error);
    return NextResponse.json(
      { results: [] },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
