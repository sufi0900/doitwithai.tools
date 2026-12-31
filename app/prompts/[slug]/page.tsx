import TopicClusterPromptArticle from "@/features/prompts/TopicClusterPromptArticle";
import InfographicVizPromptArticle from "@/features/prompts/InfographicVizPromptArticle";
import LinkedinB2bPromptArticle from "@/features/prompts/LinkedinB2bPromptArticle";
import LinkBuildingPromptArticle from "@/features/prompts/LinkBuildingPromptArticle";
import TechnicalSeoPromptArticle from "@/features/prompts/TechnicalSeoPromptArticle";
import AiSearchPromptArticle from "@/features/prompts/AiSearchPromptArticle";
import LocalSeoPromptArticle from "@/features/prompts/LocalSeoPromptArticle";
import OnPageWritingPromptArticle from "@/features/prompts/OnPageWritingPromptArticle";
import VideoScriptPromptArticle from "@/features/prompts/VideoScriptPromptArticle";
import RepurposingPromptArticle from "@/features/prompts/RepurposingPromptArticle";
import KeywordPromptArticle from "@/features/prompts/KeywordPromptArticle";
import IntentPromptArticle from "@/features/prompts/IntentPromptArticle";
import MetaPromptArticle from "@/features/prompts/MetaPromptArticle";
import PromptStudioPromoCard from "@/features/prompts/PromptStudioPromoCard";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2 } from "lucide-react";
import PromptBuilder from "@/features/prompts/PromptBuilder";
import { promptCategories } from "@/features/prompts/catalog";
import {
  findPromptDetail,
  promptDetails,
  promptPath,
  publishedPrompts,
} from "@/features/prompts/details";
import styles from "@/features/prompts/prompts.module.css";
const origin = "https://doitwithai.tools";
export const dynamicParams = true;
export function generateStaticParams() {
  return publishedPrompts.map((prompt) => ({
    slug: promptDetails[prompt.id].slug,
  }));
}
export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const item = findPromptDetail(params.slug);
  if (!item) return {};
  const { detail, prompt } = item;
  const cover = detail.cover;
  const description = detail.description || prompt.description;
  return {
    metadataBase: new URL(origin),
    title: `${detail.title} | Do It With AI Tools`,
    description,
    keywords: prompt.tags,
    alternates: { canonical: `${origin}${promptPath(prompt.id)}` },
    robots: { index: detail.ready, follow: true },
    openGraph: {
      title: detail.title,
      description,
      url: `${origin}${promptPath(prompt.id)}`,
      type: detail.ready ? "article" : "website",
      images: [
        {
          url: cover?.src || "/prompts/opengraph-image",
          width: cover?.width || 1200,
          height: cover?.height || 630,
          alt: cover?.alt || "SEO and content writing prompts",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: detail.title,
      description,
      images: [cover?.src || "/prompts/opengraph-image"],
    },
  };
}
const PROMPT_GLOSSARY_BRIDGE: Record<
  string,
  { href: string; label: string; context: string }
> = {
  "ai-search-aeo-geo": {
    href: "/digital-marketing-ai-glossary#compare-seo-aeo-geo",
    label: "Compare SEO vs. AEO vs. GEO & AI Search Terms (2027 Glossary)",
    context:
      "Plain-English definitions of AEO, GEO, AI Overviews, query fan-out, RAG, grounding, and llms.txt.",
  },
  "technical-seo-audit-schema": {
    href: "/digital-marketing-ai-glossary#category-seo-fundamentals",
    label: "Technical SEO, JSON-LD @graph & Core Web Vitals Definitions",
    context:
      "Quick reference for LCP, INP, CLS, SSR vs. CSR, canonicals, robots.txt, and structured data.",
  },
  "keyword-research": {
    href: "/digital-marketing-ai-glossary#term-search-intent",
    label: "Keyword Research, Search Intent & Topical Authority Glossary",
    context:
      "Clear breakdowns of search intent, long-tail keywords, KD, topical maps, and GSC striking-distance queries.",
  },
  "search-intent": {
    href: "/digital-marketing-ai-glossary#term-search-intent",
    label: "Search Intent, SERP & Funnel Terminology (2027 Glossary)",
    context:
      "Connect TOFU/MOFU/BOFU intent stages directly to keyword formats and conversion goals.",
  },
  "topic-clustering-authority": {
    href: "/digital-marketing-ai-glossary#term-topical-map",
    label: "Topical Maps, Topic Clusters & Cannibalization Definitions",
    context:
      "Reference definitions for pillar pages, entity SEO, internal linking, and cannibalization checks.",
  },
  "on-page-seo-writing": {
    href: "/digital-marketing-ai-glossary#category-content-ux-cro",
    label: "E-E-A-T, Information Gain & On-Page SEO Definitions",
    context:
      "Explore plain-English explanations of E-E-A-T, SME proof, claim verification, SXO, and CRO.",
  },
  "meta-title": {
    href: "/digital-marketing-ai-glossary#term-meta-title-description",
    label: "Meta Title, CTR & SERP Snippet Terminology (2027 Glossary)",
    context:
      "Understand how title tags, organic CTR, H1 hierarchy, and zero-click search interact.",
  },
  "linkedin-personal-branding": {
    href: "/digital-marketing-ai-glossary#category-social-video-email",
    label: "Social Media, EGC & Distribution Metrics Glossary",
    context:
      "Plain-English definitions of EGC, hooks, reach vs. impressions, engagement rate, and Open Graph tags.",
  },
  "youtube-video-scripts": {
    href: "/digital-marketing-ai-glossary#term-youtube-seo",
    label: "YouTube SEO, Watch Time & Video Retention Glossary",
    context:
      "Master AVD, audience retention, completion rate, hooks, and short-form discovery metrics.",
  },
  "content-repurposing": {
    href: "/digital-marketing-ai-glossary#category-social-video-email",
    label: "Social, Video, Newsletter & Deliverability Glossary",
    context:
      "Reference terms covering SMM, SMO, ESPs, SPF/DKIM/DMARC, UTMs, and cross-channel distribution.",
  },
  "infographic-data-visualization": {
    href: "/digital-marketing-ai-glossary#category-content-ux-cro",
    label: "Structured Content, UX & WCAG Accessibility Glossary",
    context:
      "Explore definitions for structured content, WCAG alt text, readability, and link-earning assets.",
  },
  "link-building-digital-pr": {
    href: "/digital-marketing-ai-glossary#term-digital-pr",
    label: "Backlinks, Unlinked Mentions & Digital PR Glossary",
    context:
      "Understand referring domains, link earning, Digital PR, anchor text, and unlinked brand mentions.",
  },
  "local-seo-gbp": {
    href: "/digital-marketing-ai-glossary#term-local-seo-gbp",
    label: "Local SEO, Google Business Profile & NAP Definitions",
    context:
      "Quick definitions of GBP local ranking signals, NAP consistency, and LocalBusiness schema.",
  },
};

function PromptGlossaryBridge({ promptId }: { promptId: string }) {
  const item = PROMPT_GLOSSARY_BRIDGE[promptId] || {
    href: "/digital-marketing-ai-glossary",
    label: "2027 Digital Marketing, SEO & AI Glossary (369 Terms + Free PDF)",
    context:
      "Plain-English definitions across SEO, AEO/GEO, GA4, LLMs, RAG, AI Agents, MCP & APIs.",
  };

  return (
    <div className="bg-white pb-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <aside
          aria-label="Companion 2027 Glossary reference"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4361EE] dark:border-[#5271FF]/35 dark:text-[#9aabff]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
                Companion 2027 Reference · 369 Terms + Free PDF
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {item.context}
              </p>
            </div>
          </div>
          <Link
            href={item.href}
            prefetch={false}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#5271FF]/35 bg-white px-4 py-2 text-xs font-bold text-[#4361EE] transition hover:bg-[#5271FF] hover:text-white dark:border-[#5271FF]/45 dark:bg-[#0B1222] dark:text-[#9aabff] dark:hover:bg-[#5271FF] dark:hover:text-white"
          >
            Open Glossary Section
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default function PromptDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const item = findPromptDetail(params.slug);
  if (!item) notFound();
  const { prompt, detail } = item;
  const category = promptCategories.find((c) => c.id === prompt.category);
  const url = `${origin}${promptPath(prompt.id)}`;
  const related = publishedPrompts
    .filter((p) => p.id !== prompt.id)
    .sort(
      (a, b) =>
        Number(b.category === prompt.category) -
        Number(a.category === prompt.category),
    )
    .slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: origin },
          {
            "@type": "ListItem",
            position: 2,
            name: "AI prompts",
            item: `${origin}/prompts`,
          },
          { "@type": "ListItem", position: 3, name: detail.title, item: url },
        ],
      },
      ...(detail.ready
        ? [
            {
              "@type": "Article",
              "@id": `${url}#article`,
              headline: detail.title,
              ...(detail.publishedAt
                ? {
                    datePublished: detail.publishedAt,
                    dateModified: detail.publishedAt,
                  }
                : {}),
              ...(detail.cover
                ? { image: new URL(detail.cover.src, origin).href }
                : {}),
              description: detail.description || prompt.description,
              url,
              mainEntityOfPage: url,
              isPartOf: {
                "@type": "CollectionPage",
                "@id": `${origin}/prompts#page`,
                url: `${origin}/prompts`,
              },
              about: prompt.tags,
              author: {
                "@type": "Person",
                "@id": `${origin}/author/sufian-mustafa#person`,
                name: "Sufian Mustafa",
                url: `${origin}/author/sufian-mustafa`,
              },
              publisher: {
                "@type": "Organization",
                "@id": `${origin}#organization`,
                name: "Do It With AI Tools",
                url: origin,
                logo: {
                  "@type": "ImageObject",
                  url: `${origin}/doitwithai-logo-square.png`,
                },
              },
            },
          ]
        : []),
    ],
  };
  if (prompt.id === "keyword-research")
    return (
      <>
        <KeywordPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "content-repurposing")
    return (
      <>
        <RepurposingPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "youtube-video-scripts")
    return (
      <>
        <VideoScriptPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "on-page-seo-writing")
    return (
      <>
        <OnPageWritingPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "local-seo-gbp")
    return (
      <>
        <LocalSeoPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "ai-search-aeo-geo")
    return (
      <>
        <AiSearchPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "technical-seo-audit-schema")
    return (
      <>
        <TechnicalSeoPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "link-building-digital-pr")
    return (
      <>
        <LinkBuildingPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "linkedin-personal-branding")
    return (
      <>
        <LinkedinB2bPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "infographic-data-visualization")
    return (
      <>
        <InfographicVizPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "topic-clustering-authority")
    return (
      <>
        <TopicClusterPromptArticle schema={schema} />
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "search-intent")
    return (
      <>
        <IntentPromptArticle schema={schema} />
        <div className="bg-white pb-6 dark:bg-slate-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <PromptStudioPromoCard promptId="search-intent" />
          </div>
        </div>
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  if (prompt.id === "meta-title")
    return (
      <>
        <MetaPromptArticle schema={schema} />
        <div className="bg-white pb-6 dark:bg-slate-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <PromptStudioPromoCard promptId="meta-title" />
          </div>
        </div>
        <PromptGlossaryBridge promptId={prompt.id} />
      </>
    );
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <div className={styles.wrap}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/prompts">Prompts</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{prompt.title}</span>
        </nav>
        {!detail.ready ? (
          <p className={styles.previewNotice}>
            <strong>Design preview.</strong> This sample is not a finished
            guide. The full guide is being prepared.
          </p>
        ) : null}
        <header className={styles.detailHero}>
          <div>
            <p className={styles.eyebrow}>{category?.name} · PROMPT WORKFLOW</p>
            <h1>{detail.title}</h1>
            <p className={styles.lead}>{detail.overview}</p>
            <div className={styles.heroActions}>
              <a href="#customize" className={styles.primary}>
                Customize the prompt <ArrowUpRight size={16} />
              </a>
              <a href="#worked-example" className={styles.textLink}>
                See the example
              </a>
            </div>
            <p className={styles.heroNote}>
              {detail.ready
                ? "By Sufian Mustafa · Includes an illustrative example"
                : "Upcoming guide preview · Illustrative example"}
            </p>
          </div>
          <aside className={styles.detailOutcome}>
            <span className={styles.eyebrow}>YOUR WORKING RESULT</span>
            <h2>{prompt.outcome}</h2>
            <p>
              Bring your context. Compare the output. Keep the final decision
              yours.
            </p>
            <div className={styles.tags}>
              {prompt.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </aside>
        </header>
        <nav className={styles.detailNav} aria-label="On this page">
          <a href="#customize">Prompt builder</a>
          <a href="#steps">How to use it</a>
          <a href="#worked-example">Worked example</a>
          <a href="#review">Review checklist</a>
        </nav>
        <section id="customize" className={styles.detailSection}>
          <p className={styles.eyebrow}>THE WORKBENCH</p>
          <h2>Make the prompt fit your task</h2>
          <p>
            Fill in your details, or load the example to see how the inputs
            shape the instructions.
          </p>
          <div className={styles.workspace}>
            <PromptBuilder prompt={prompt} example={detail.example} />
          </div>
        </section>
        <div className={styles.detailColumns}>
          <article>
            <section id="steps" className={styles.detailSection}>
              <p className={styles.eyebrow}>FROM CONTEXT TO A USEFUL DRAFT</p>
              <h2>How to use this workflow</h2>
              <ol className={styles.detailSteps}>
                {detail.steps.map((step, i) => (
                  <li key={step}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </section>
            <section id="worked-example" className={styles.detailSection}>
              <p className={styles.eyebrow}>AN ILLUSTRATIVE EXAMPLE</p>
              <h2>See the input and a possible result</h2>
              <p>
                This example explains the workflow. It is not a recorded model
                test or a promise of identical output.
              </p>
              <dl className={styles.exampleInputs}>
                {Object.entries(detail.example).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className={styles.exampleOutput}>
                <h3>A possible result</h3>
                <p>{detail.output}</p>
              </div>
              <p>{detail.exampleNote}</p>
            </section>
            {detail.ready ? (
              <section className={styles.detailSection}>
                <h2>When the first title is not right</h2>
                <p>
                  A polished title can still miss the page’s purpose. Compare
                  each option with the page summary before changing its wording.
                </p>
                <p>
                  If every option feels generic, add the specific example,
                  method, or audience that makes your page useful.
                </p>
                <div className={styles.exampleOutput}>
                  <h3>A follow-up prompt</h3>
                  <p>
                    Review this title against the page summary above: [paste
                    title]. Identify vague wording, unsupported claims, and
                    missing context. Suggest two clearer alternatives using only
                    the supplied facts. Explain what each revision changes.
                  </p>
                </div>
                <p>
                  Keep the same conversation so your assistant has the original
                  context. Ask for a factual correction before asking for more
                  creative wording.
                </p>
                <h3>Check meaning before length</h3>
                <p>
                  Character counts help compare options, but letters occupy
                  different widths. A short-looking title can still take more
                  display space than expected.
                </p>
                <p>
                  Use the SERP Simulator to inspect the result. Search displays
                  vary, and Google may show a different title for a query.
                </p>
                <Link
                  className={styles.textLink}
                  href="/tools/serp-rich-result-preview-generator"
                >
                  Preview the title in SERP Simulator <ArrowUpRight size={16} />
                </Link>
                <p>
                  <a href="https://developers.google.com/search/docs/appearance/title-link">
                    Read Google’s guidance on title links
                  </a>
                </p>
              </section>
            ) : null}
            <section className={styles.detailSection}>
              <h2>Common mistakes to avoid</h2>
              <ul className={styles.detailList}>
                {detail.mistakes.map((mistake) => (
                  <li key={mistake}>{mistake}</li>
                ))}
              </ul>
            </section>
          </article>
          <aside id="review" className={styles.reviewAside}>
            <div className={styles.detailOutcome}>
              <p className={styles.eyebrow}>BEFORE YOU PUBLISH</p>
              <h2>Review the result</h2>
              <ul className={styles.reviewList}>
                {prompt.checks.map((check) => (
                  <li key={check}>
                    <CheckCircle2 size={17} aria-hidden="true" />
                    {check}
                  </li>
                ))}
              </ul>
              <Link className={styles.primary} href={prompt.tool.href}>
                {prompt.tool.name}
                <ArrowUpRight size={16} />
              </Link>
              <p className={styles.heroNote}>
                Check the output against your real content. A prompt cannot
                guarantee rankings.
              </p>
            </div>
          </aside>
        </div>
        <section className={styles.detailSection}>
          <div className={styles.sectionHeading}>
            <h2>Keep building your workflow</h2>
            <Link className={styles.textLink} href="/prompts">
              <ArrowLeft size={16} />
              All prompt workflows
            </Link>
          </div>
          <div className={styles.stepGrid}>
            {related.map((p) => (
              <article key={p.id}>
                <p className={styles.eyebrow}>
                  {promptDetails[p.id].ready
                    ? "PROMPT GUIDE"
                    : "UPCOMING GUIDE PREVIEW"}
                </p>
                <h3>
                  <Link href={promptPath(p.id)}>{p.title}</Link>
                </h3>
                <p>{p.description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
