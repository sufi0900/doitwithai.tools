// features/articles/legacy/SeoAndSchemaWrapper.js
import React from "react";
import { urlForImage } from "@/sanity/lib/image";
import { resolveR2AssetUrl } from "@/lib/asset-url";

const SITE_URL = "https://doitwithai.tools";
const AUTHOR_URL = `${SITE_URL}/author/sufian-mustafa`;
const AUTHOR_ID = `${AUTHOR_URL}#person`;
const ORG_ID = `${SITE_URL}#organization`;
const WEBSITE_ID = `${SITE_URL}#website`;

const AUTHOR_SAME_AS = [
  "https://www.linkedin.com/in/sufian-mustafa/",
  "https://x.com/SufianWebDev",
  "https://github.com/sufi0900",
  "https://dev.to/sufian",
  "https://medium.com/@sufianmustafa0900",
  "https://substack.com/@sufianai",
  "https://sufianmustafa.com/",
];

const ORG_SAME_AS = [
  "https://x.com/doitwithaitools",
  "https://www.facebook.com/profile.php?id=61579751720695&mibextid=ZbWKwL",
  "https://www.linkedin.com/company/do-it-with-ai-tools",
  "https://www.pinterest.com/doitwithai/",
  "https://www.tiktok.com/@doitwithai.tools",
  "https://www.youtube.com/@doitwithaitools",
  "https://www.instagram.com/doitwithaitools/",
];

const BREADCRUMB_NAME_MAP = {
  seo: "AI in SEO",
  coding: "AI in Coding",
  aitool: "AI Tools",
  makemoney: "AI Learn & Earn",
  news: "AI News",
  freeairesources: "Free AI Resources",
};

const BREADCRUMB_PATH_MAP = {
  seo: "/ai-seo",
  coding: "/ai-code",
  aitool: "/ai-tools",
  makemoney: "/ai-learn-earn",
  news: "/ai-news",
  freeairesources: "/free-ai-resources",
};

function slugifyHeading(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveSchemaImageUrl(mainImage) {
  if (!mainImage) return null;
  if (mainImage.localUrl) {
    const resolved = resolveR2AssetUrl(mainImage.localUrl);
    return resolved.startsWith("http") ? resolved : `${SITE_URL}${resolved}`;
  }
  if (mainImage.asset) {
    try {
      return urlForImage(mainImage).url();
    } catch {
      return null;
    }
  }
  return null;
}

function buildArticleNode(data, canonicalUrl, imageUrl, readingTime, articleSection) {
  if (!data) return null;

  const headingStructure = Array.isArray(data.headings)
    ? data.headings
        .filter((h) => h?.text)
        .map((heading, index) => ({
          "@type": "WebPageElement",
          "@id": `${canonicalUrl}#heading-${index + 1}`,
          name: heading.text,
          cssSelector: heading.level,
        }))
    : [];

  const articleContentText = Array.isArray(data.content)
    ? data.content
        .map((block) =>
          block?._type === "block"
            ? (block.children || []).map((child) => child?.text || "").join("")
            : ""
        )
        .filter(Boolean)
        .join(" ")
    : "";

  const truncatedArticleBody =
    articleContentText.length > 750
      ? `${articleContentText.substring(0, 750).trim()}...`
      : articleContentText;

  const tagNames = Array.isArray(data.tags)
    ? data.tags.map((tag) => tag?.name).filter(Boolean)
    : [];

  return {
    "@type": ["Article", "TechArticle", "BlogPosting"],
    "@id": `${canonicalUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: data.title || data.metatitle,
    ...(data.metatitle && data.metatitle !== data.title
      ? { alternativeHeadline: data.metatitle }
      : {}),
    name: data.schematitle || data.title || data.metatitle,
    description: data.schemadesc || data.metadesc || data.overview,
    ...(data.overview ? { abstract: data.overview } : {}),
    articleSection,
    ...(truncatedArticleBody ? { articleBody: truncatedArticleBody } : {}),
    wordCount: data.wordCount || Math.round((readingTime || 5) * 250),
    ...(readingTime ? { timeRequired: `PT${readingTime}M` } : {}),
    ...(data.publishedAt ? { datePublished: data.publishedAt } : {}),
    ...(data._updatedAt || data.publishedAt
      ? { dateModified: data._updatedAt || data.publishedAt }
      : {}),
    ...(data._createdAt || data.publishedAt
      ? { dateCreated: data._createdAt || data.publishedAt }
      : {}),
    author: { "@id": AUTHOR_ID },
    publisher: { "@id": ORG_ID },
    ...(imageUrl
      ? {
          image: {
            "@type": "ImageObject",
            "@id": `${canonicalUrl}#primaryimage`,
            url: imageUrl,
            contentUrl: imageUrl,
            thumbnailUrl: imageUrl,
            width: 1200,
            height: 630,
            caption: data.mainImage?.alt || data.title || data.metatitle,
          },
        }
      : {}),
    url: canonicalUrl,
    isPartOf: { "@id": WEBSITE_ID },
    ...(headingStructure.length > 0 ? { hasPart: headingStructure } : {}),
    ...(tagNames.length > 0 ? { keywords: tagNames.join(", ") } : {}),
    about: {
      "@type": "Thing",
      name: articleSection,
      ...(articleSection?.toLowerCase().includes("seo")
        ? { sameAs: "https://en.wikipedia.org/wiki/Search_engine_optimization" }
        : {}),
    },
    ...(tagNames.length > 0
      ? {
          mentions: tagNames.map((name) => ({
            "@type": "Thing",
            name,
          })),
        }
      : {}),
    inLanguage: "en-US",
    isAccessibleForFree: true,
    copyrightYear: new Date(data.publishedAt || Date.now()).getUTCFullYear(),
    copyrightHolder: { "@id": ORG_ID },
    potentialAction: [
      { "@type": "ReadAction", target: [canonicalUrl] },
      { "@type": "ShareAction", target: [canonicalUrl] },
    ],
  };
}

function buildTableOfContentsNode(data, canonicalUrl) {
  if (!data || !Array.isArray(data.tableOfContents) || data.tableOfContents.length === 0) {
    return null;
  }

  const tocItems = [];
  let position = 1;

  data.tableOfContents.forEach((item) => {
    if (!item?.heading) return;
    const headingUrl = `${canonicalUrl}#${slugifyHeading(item.heading)}`;
    tocItems.push({
      "@type": "ListItem",
      position: position++,
      name: item.heading,
      url: headingUrl,
      item: {
        "@type": "WebPageElement",
        name: item.heading,
        url: headingUrl,
      },
    });

    if (Array.isArray(item.subheadings)) {
      item.subheadings.forEach((sub) => {
        if (!sub?.subheading) return;
        const subUrl = `${canonicalUrl}#${slugifyHeading(sub.subheading)}`;
        tocItems.push({
          "@type": "ListItem",
          position: position++,
          name: sub.subheading,
          url: subUrl,
          item: {
            "@type": "WebPageElement",
            name: sub.subheading,
            url: subUrl,
          },
        });
      });
    }
  });

  if (tocItems.length === 0) return null;

  return {
    "@type": "ItemList",
    "@id": `${canonicalUrl}#table-of-contents`,
    name: "Table of Contents",
    description: `Table of contents for ${data.title || data.metatitle}`,
    numberOfItems: tocItems.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: tocItems,
  };
}

function buildBreadcrumbNode(data, canonicalUrl, basePath, schemaType) {
  if (!data) return null;

  const specificBreadcrumbName = BREADCRUMB_NAME_MAP[schemaType] || "Category";
  const specificBreadcrumbUrl = BREADCRUMB_PATH_MAP[schemaType] || `/${basePath}`;

  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: specificBreadcrumbName,
        item: `${SITE_URL}${specificBreadcrumbUrl}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: data.schematitle || data.title || data.metatitle,
        item: canonicalUrl,
      },
    ],
  };
}

function buildFaqNode(data, canonicalUrl) {
  if (!data || !Array.isArray(data.faqs) || data.faqs.length === 0) {
    return null;
  }

  const validFaqs = data.faqs.filter((faq) => faq?.question && faq?.answer);
  if (validFaqs.length === 0) return null;

  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: validFaqs.map((faq, index) => ({
      "@type": "Question",
      "@id": `${canonicalUrl}#faq-${index + 1}`,
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        "@id": `${canonicalUrl}#faq-answer-${index + 1}`,
        text: faq.answer,
        author: { "@id": AUTHOR_ID },
      },
    })),
  };
}

function buildWebPageNode(data, canonicalUrl, imageUrl) {
  if (!data) return null;

  return {
    "@type": "WebPage",
    "@id": canonicalUrl,
    url: canonicalUrl,
    name: data.metatitle || data.title,
    description: data.metadesc || data.overview,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": `${canonicalUrl}#article` },
    ...(imageUrl
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            "@id": `${canonicalUrl}#primaryimage`,
            url: imageUrl,
          },
        }
      : {}),
    ...(data.publishedAt ? { datePublished: data.publishedAt } : {}),
    ...(data._updatedAt || data.publishedAt
      ? { dateModified: data._updatedAt || data.publishedAt }
      : {}),
    author: { "@id": AUTHOR_ID },
    publisher: { "@id": ORG_ID },
    mainContentOfPage: { "@type": "WebPageElement", cssSelector: "main" },
    breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "h2", ".overview"],
    },
  };
}

function buildWebSiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "DoItWithAI.tools",
    alternateName: ["DoItWithAITools", "Do It With AI"],
    description:
      "Authority-first AI SEO & Content Studio with Brand DNA authoring, live Search Console workflows, and 100+ free browser SEO tools.",
    inLanguage: "en-US",
    publisher: { "@id": ORG_ID },
    potentialAction: [
      {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    ],
  };
}

function buildOrganizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "DoItWithAI.tools",
    legalName: "DoItWithAI.tools",
    alternateName: ["DoItWithAITools", "Do It With AI"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}#logo`,
      url: `${SITE_URL}/logoForHeader.png`,
      width: 512,
      height: 512,
      caption: "DoItWithAI.tools Logo",
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logoForHeader.png`,
    },
    description:
      "Authority-first AI Content & SEO Studio uniting Brand DNA authoring, live Google Search Console sync, On-Page/Technical/Off-Page SEO workbenches, and 100+ free browser SEO tools.",
    foundingDate: "2024",
    founder: { "@id": AUTHOR_ID },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "sufianmustafa0900@gmail.com",
        url: `${SITE_URL}/contact`,
        areaServed: "Worldwide",
        availableLanguage: ["en"],
      },
    ],
    sameAs: ORG_SAME_AS,
    knowsAbout: [
      "Artificial Intelligence",
      "AI SEO",
      "Search Engine Optimization",
      "Answer Engine Optimization (AEO)",
      "Generative Engine Optimization (GEO)",
      "Content Marketing",
      "Structured Data (JSON-LD)",
    ],
  };
}

function buildPersonNode() {
  return {
    "@type": "Person",
    "@id": AUTHOR_ID,
    name: "Sufian Mustafa",
    url: AUTHOR_URL,
    jobTitle: "Founder, Full-Stack Developer & AI SEO Strategist",
    worksFor: { "@id": ORG_ID },
    knowsAbout: [
      "Search Engine Optimization (SEO)",
      "Technical SEO",
      "Answer Engine Optimization (AEO)",
      "Generative Engine Optimization (GEO)",
      "Keyword Research & Topical Clustering",
      "On-Page SEO & CTR Optimization",
      "Structured Data (JSON-LD)",
      "AI Content Strategy",
      "Full-Stack Web Engineering (Next.js, TypeScript)",
    ],
    sameAs: AUTHOR_SAME_AS,
  };
}

function buildHowToNode(data, canonicalUrl, imageUrl, readingTime) {
  if (!data || !data.articleType || !["howto", "tutorial"].includes(data.articleType)) {
    return null;
  }
  if (!Array.isArray(data.tableOfContents) || data.tableOfContents.length === 0) {
    return null;
  }

  return {
    "@type": "HowTo",
    "@id": `${canonicalUrl}#howto`,
    name: data.title || data.metatitle,
    description: data.metadesc || data.overview,
    ...(imageUrl ? { image: { "@type": "ImageObject", url: imageUrl } } : {}),
    estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
    step: data.tableOfContents
      .filter((item) => item?.heading)
      .map((item, index) => ({
        "@type": "HowToStep",
        name: item.heading,
        text: item.heading,
        position: index + 1,
        url: `${canonicalUrl}#${slugifyHeading(item.heading)}`,
      })),
    ...(readingTime ? { totalTime: `PT${readingTime}M` } : {}),
    author: { "@id": AUTHOR_ID },
  };
}

function buildSoftwareApplicationNode(data, canonicalUrl, imageUrl) {
  if (!data || !data.displaySettings?.isSoftwareReview) {
    return null;
  }

  return {
    "@type": "SoftwareApplication",
    "@id": `${canonicalUrl}#software`,
    name: data.title || data.metatitle,
    description: data.metadesc || data.overview,
    url: canonicalUrl,
    applicationCategory: "SEO Software",
    operatingSystem: "Web Browser",
    inLanguage: "en-US",
    isAccessibleForFree: true,
    creator: { "@id": ORG_ID },
    ...(data.publishedAt ? { datePublished: data.publishedAt } : {}),
    ...(data._updatedAt || data.publishedAt
      ? { dateModified: data._updatedAt || data.publishedAt }
      : {}),
    ...(imageUrl ? { screenshot: { "@type": "ImageObject", url: imageUrl } } : {}),
    featureList:
      data.tags?.map((tag) => tag?.name).filter(Boolean) || [
        "SEO",
        "Content Optimization",
        "Keyword Research",
      ],
  };
}

/**
 * Server-rendered JSON-LD @graph component for all article routes.
 * Emits raw <script type="application/ld+json"> directly into SSR HTML so both
 * Googlebot and non-JS AI crawlers (GPTBot, PerplexityBot, ClaudeBot) parse
 * the full entity graph on first HTML pass.
 */
export default function SeoAndSchemaWrapper({
  data,
  params,
  schemaType,
  basePath,
  articleSection,
}) {
  const currentSlug = params?.slug;
  if (!currentSlug) return null;

  const canonicalUrl = `${SITE_URL}/${basePath}/${currentSlug}`;
  const imageUrl = resolveSchemaImageUrl(data?.mainImage);
  const readingTime =
    data?.readTime?.minutes ||
    (data ? Math.ceil((data.wordCount || 1000) / 250) : null);

  const graph = [
    buildWebSiteNode(),
    buildOrganizationNode(),
    buildPersonNode(),
    buildWebPageNode(data, canonicalUrl, imageUrl),
    buildArticleNode(data, canonicalUrl, imageUrl, readingTime, articleSection),
    buildBreadcrumbNode(data, canonicalUrl, basePath, schemaType),
    buildTableOfContentsNode(data, canonicalUrl),
    buildFaqNode(data, canonicalUrl),
    buildHowToNode(data, canonicalUrl, imageUrl, readingTime),
    buildSoftwareApplicationNode(data, canonicalUrl, imageUrl),
  ].filter(Boolean);

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  return (
    <script
      id="article-schema-graph"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
