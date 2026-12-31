import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  SOCIAL_HUB_ARTICLES,
  getSocialHubArticleBySlug,
} from "@/lib/social-hub/articles";

export function generateStaticParams() {
  return SOCIAL_HUB_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = getSocialHubArticleBySlug(params.slug);
  if (!article) {
    return {
      title: "Playbook Not Found | Do It With AI",
      robots: { index: false, follow: false },
    };
  }
  const canonical = `https://doitwithai.tools/social-media-marketing/${article.slug}`;
  return {
    title: article.metaTitle,
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: article.metaTitle,
      description: article.metaDescription,
      url: canonical,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default function SocialHubArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getSocialHubArticleBySlug(params.slug);
  if (!article) notFound();

  const canonical = `https://doitwithai.tools/social-media-marketing/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${canonical}#article`,
        headline: article.title,
        description: article.metaDescription,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        mainEntityOfPage: canonical,
        author: {
          "@type": "Person",
          name: article.authorName,
          url: "https://doitwithai.tools/about",
        },
        publisher: {
          "@type": "Organization",
          name: "Do It With AI Tools",
          url: "https://doitwithai.tools",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Social Media Marketing 2027",
            item: "https://doitwithai.tools/social-media-marketing",
          },
          { "@type": "ListItem", position: 3, name: article.title, item: canonical },
        ],
      },
      ...(article.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: article.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-24 pb-20 text-slate-900 dark:bg-[#14171D] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Link
            href="/social-media-marketing"
            className="inline-flex items-center gap-1.5 font-medium hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft size={13} />
            <span>Back to Social Media Marketing 2027 Hub</span>
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12} />
            <span>
              {article.readMinutes} min read · Updated {article.updatedAt}
            </span>
          </span>
        </div>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-0.5 text-[#3B5BDB] dark:text-[#7E96FF]">
              {article.category}
            </span>
            <span className="rounded-md border border-slate-200 px-2 py-0.5 text-slate-600 dark:border-white/10 dark:text-slate-300">
              {article.platformFocus}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {article.metaDescription}
          </p>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            By <strong className="text-slate-900 dark:text-white">{article.authorName}</strong> —{" "}
            {article.authorRole}
          </p>

          {/* Key Takeaways Box */}
          <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              <BookOpen size={13} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
              <span>Executive Summary</span>
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {article.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Table of Contents */}
        <nav
          aria-label="Playbook sections"
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            In This Playbook
          </p>
          <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-[#3B5BDB] dark:text-[#7E96FF]">
            {article.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:underline">
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Playbook Sections */}
        <div className="space-y-6">
          {article.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.callout && (
                <div className="mt-5 rounded-xl border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.06] p-4 dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/10">
                  <p className="text-xs font-semibold text-[#3B5BDB] dark:text-[#7E96FF]">
                    {section.callout.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {section.callout.body}
                  </p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Playbook FAQs */}
        {article.faqs.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-8">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {article.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-slate-200/80 p-4 dark:border-white/[0.06]"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Studio & Tool Links */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Sparkles size={16} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <span>Put This Playbook Into Practice</span>
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Track every platform and Google Search Console query inside Do It With AI Studio.
              </p>
            </div>
            <Link
              href="/studio/growth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
            >
              <span>Open Growth Tracker</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {article.relatedToolLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-200 dark:hover:border-[#4F6BFF] dark:hover:text-[#7E96FF]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
