import { SITE_PROFILE_FACTS } from "@/features/site-assistant/config";
import { resolveR2AssetUrl } from "@/lib/asset-url";
import { articlePath } from "./article-path";
import { homepage } from "./content";
import { tools, toolPath } from "@/features/tool-catalog/catalog";
import type { HomeArticle, HomeResource } from "./data";

const origin = "https://doitwithai.tools";

export function homepageSchema(
  articles: HomeArticle[],
  resources: HomeResource[],
) {
  const organization = `${origin}/#organization`;
  const person = `${origin}/author/sufian-mustafa#person`;
  const website = `${origin}/#website`;
  const webpage = `${origin}/#webpage`;
  const breadcrumb = `${origin}/#breadcrumb`;
  const heroImage = `${origin}/#hero-image`;
  const heroVideo = `${origin}/#hero-video`;
  const studioApp = `${origin}/studio#app`;
  const doitAiApp = `${origin}/do-it-ai#app`;

  const heroPosterUrl = resolveR2AssetUrl("/images/hero/studio-showcase-poster.webp");
  const heroVideoMp4Url = resolveR2AssetUrl("/images/hero/studio-showcase.mp4");

  const items = homepage.featuredToolSlugs
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: homepage.brand,
        alternateName: [
          "Do It With AI Tools",
          "DoItWithAI",
          "Do It AI",
          "AI do it",
          "doitwithai.tools",
        ],
        url: `${origin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/icons/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        description: homepage.description,
        sameAs: SITE_PROFILE_FACTS.social.map(([, url]) => url),
        founder: { "@id": person },
      },
      {
        "@type": "Person",
        "@id": person,
        name: "Sufian Mustafa",
        url: `${origin}/author/sufian-mustafa`,
      },
      {
        "@type": "WebSite",
        "@id": website,
        name: homepage.brand,
        alternateName: [
          "Do It With AI Tools",
          "DoItWithAI",
          "doitwithai.tools",
        ],
        description: homepage.description,
        url: `${origin}/`,
        publisher: { "@id": organization },
        inLanguage: "en-US",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${origin}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ImageObject",
        "@id": heroImage,
        url: heroPosterUrl,
        width: 1440,
        height: 960,
        caption: homepage.headline,
      },
      {
        "@type": "VideoObject",
        "@id": heroVideo,
        name: "Do It With AI Studio — Authority Content & SEO Workflow Preview",
        description: homepage.heroDescription,
        thumbnailUrl: heroPosterUrl,
        contentUrl: heroVideoMp4Url,
        uploadDate: "2026-12-09T00:00:00Z",
        publisher: { "@id": organization },
      },
      {
        "@type": "SoftwareApplication",
        "@id": studioApp,
        name: "Do It With AI Studio",
        url: `${origin}/studio`,
        description: homepage.heroDescription,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "AI Content Writing & SEO Software",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Modern web browser.",
        screenshot: heroPosterUrl,
        featureList: [
          "Brand DNA, Sitemap & Live Google Search Console Sync",
          "1-Click WordPress Gutenberg Publishing with Auto Media Library Uploads",
          "E-E-A-T Authority Content Writer",
          "Live SEO & Core Web Vitals Audits",
          "Custom AI Photography & Editable SVG Infographics",
          "10-Channel Social & Newsletter Distribution Studio",
        ],
        isAccessibleForFree: true,
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "49",
          offerCount: "4",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${origin}/pricing`,
        },
        creator: { "@id": organization },
        publisher: { "@id": organization },
      },
      {
        "@type": "WebApplication",
        "@id": doitAiApp,
        name: "Do It AI — Unified AI SEO & Content Workspace",
        alternateName: ["Do It AI", "AI do it", "Do it with AI Agent"],
        url: `${origin}/do-it-ai`,
        description:
          "Unified AI SEO agent and workspace connected to specialized SEO, content, and schema engines.",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": organization },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumb,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${origin}/`,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": webpage,
        name: homepage.title,
        headline: homepage.headline,
        description: homepage.description,
        url: `${origin}/`,
        isPartOf: { "@id": website },
        about: { "@id": organization },
        publisher: { "@id": organization },
        primaryImageOfPage: { "@id": heroImage },
        video: { "@id": heroVideo },
        breadcrumb: { "@id": breadcrumb },
        inLanguage: "en-US",
        dateModified: "2026-12-14",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#hero-heading", "#hero-description"],
        },
        mainEntity: [
          { "@id": studioApp },
          { "@id": `${origin}/#featured-tools` },
          { "@id": doitAiApp },
          ...(articles.length ? [{ "@id": `${origin}/#learning` }] : []),
          ...(resources.length ? [{ "@id": `${origin}/#resources` }] : []),
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${origin}/#featured-tools`,
        name: "Practical SEO and content tools",
        itemListElement: items.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t!.name,
          url: `${origin}${toolPath(t!.slug)}`,
        })),
      },
      ...(articles.length
        ? [
            {
              "@type": "ItemList",
              "@id": `${origin}/#learning`,
              name: "SEO and content guides",
              itemListElement: articles.map((a, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: a.title,
                url: `${origin}${articlePath(a)}`,
              })),
            },
          ]
        : []),
      ...(resources.length
        ? [
            {
              "@type": "ItemList",
              "@id": `${origin}/#resources`,
              name: "Free AI and SEO resources",
              itemListElement: resources.map((r, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: r.title,
                url: r.href?.startsWith("http")
                  ? r.href
                  : `${origin}${r.href || "/free-ai-resources"}`,
              })),
            },
          ]
        : []),
    ],
  };
}
