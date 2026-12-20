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
          "doitwithai.tools",
        ],
        slogan: homepage.brandSlogan,
        url: `${origin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/icons/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        description: homepage.description,
        email: SITE_PROFILE_FACTS.contact.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: SITE_PROFILE_FACTS.contact.email,
          url: SITE_PROFILE_FACTS.contact.form,
          availableLanguage: ["English"],
        },
        knowsAbout: [
          "Search Engine Optimization",
          "AI Search Optimization",
          "Answer Engine Optimization (AEO)",
          "Generative Engine Optimization (GEO)",
          "Authority Content Marketing",
          "Technical SEO Audits",
          "On-Page SEO Optimization",
          "Multi-Channel Content Distribution",
        ],
        sameAs: SITE_PROFILE_FACTS.social.map(([, url]) => url),
        founder: { "@id": person },
      },
      {
        "@type": "Person",
        "@id": person,
        name: SITE_PROFILE_FACTS.author.name,
        url: SITE_PROFILE_FACTS.author.page,
        jobTitle: "Founder & AI SEO Strategist",
        description: SITE_PROFILE_FACTS.author.description,
        sameAs: [
          SITE_PROFILE_FACTS.author.portfolio,
          "https://github.com/sufi0900",
        ],
        worksFor: { "@id": organization },
        knowsAbout: [
          "AI SEO",
          "Content Strategy",
          "Technical SEO",
          "Generative Engine Optimization",
          "Next.js Web Development",
        ],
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
        name: "Do It With AI Studio — Brand-Personalized SEO & Content Workflow Preview",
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
        alternateName: [
          "DoItWithAI Studio",
          "Do It With AI SEO & Content Studio",
        ],
        url: `${origin}/studio`,
        description:
          "Authority-first AI SEO and Content Studio connected to your live website, sitemap, and Google Search Console. Unifies keyword research, brand-personalized E-E-A-T article writing, custom AI visuals and SVG infographics, 1-click WordPress Gutenberg publishing, On-Page/Technical/Off-Page SEO audits, 10-channel social and email distribution, an editorial planner, and 950+ engineered SEO prompts.",
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "AI SEO & Content Marketing Studio",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Modern web browser.",
        screenshot: heroPosterUrl,
        softwareHelp: {
          "@type": "WebPage",
          url: `${origin}/guides`,
        },
        audience: {
          "@type": "BusinessAudience",
          audienceType:
            "Founders, Content Marketers, SEO Specialists, Bloggers, and Digital Agencies",
        },
        featureList: [
          "Website, Sitemap, Brand Voice & Author Profile Sync",
          "Live Google Search Console Performance, Striking-Distance & CTR Diagnostics",
          "Keyword Research, Search Intent & Topical Cluster Discovery",
          "Brand-Personalized AI Content Writer with Live SERP Competitor Research & Verified Citations",
          "Built-In AI Photography, Featured 1200x630 Covers & Editable SVG Infographics",
          "1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads",
          "On-Page SEO & AI Search (AEO/GEO) Content Optimization Workbench",
          "Technical SEO, Schema Markup & Core Web Vitals Audit Workbench",
          "Off-Page SEO, Backlink Gap & Digital PR Outreach Workbench",
          "10-Channel Social Media, Carousel & Short-Form Video Repurposing Studio",
          "Brand-Matched Email Newsletter Studio & Editorial Content Planner",
          "DoIt AI Copilot Workspace & 950+ Engineered SEO and Marketing Prompt Vault",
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
          offers: [
            {
              "@type": "Offer",
              name: "Free Plan",
              price: "0",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Starter Plan",
              price: "9",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Pro Plan",
              price: "19",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Agency Plan",
              price: "49",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
          ],
        },
        creator: { "@id": organization },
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
        dateModified: "2026-12-20",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#hero-heading", "#hero-description"],
        },
        mainEntity: { "@id": studioApp },
        hasPart: [
          { "@id": `${origin}/#featured-tools` },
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
