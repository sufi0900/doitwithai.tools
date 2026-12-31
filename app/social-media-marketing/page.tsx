import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { loadPublicTrackerProfileByHandle } from "@/lib/social-tracker/data.server";
import { PLATFORM_RUBRICS, VERIFICATION_TIER_META } from "@/lib/social-tracker/platforms";
import {
  SOCIAL_HUB_ARTICLES,
  SOCIAL_HUB_UPCOMING_SERIES,
} from "@/lib/social-hub/articles";
import { PublicTrackerDashboard } from "@/features/social-tracker/PublicTrackerDashboard";

export const revalidate = 120;

const CANONICAL = "https://doitwithai.tools/social-media-marketing";

export const metadata: Metadata = {
  title:
    "Social Media Marketing 2027: Live Verified Growth Tracker, Playbooks & Tools | Do It With AI",
  description:
    "Real-world social media marketing in 2027 backed by a live cryptographically verified 14-platform + Google Search Console growth ledger, platform-native playbooks, 340+ prompts, and free AI tools.",
  keywords: [
    "social media marketing 2027",
    "platform native social media strategy",
    "verified social media growth tracker",
    "multi-platform organic reach 2027",
    "social media marketing playbooks",
    "social media authority tracker",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Social Media Marketing 2027: Live Verified Tracker & Platform-Native Playbooks",
    description:
      "Follow a transparent, SHA-256 verified 2027 multi-platform social growth experiment alongside Google Search Console progress—or launch your own free tracker inside Studio.",
    url: CANONICAL,
    type: "website",
  },
};

const FREE_SOCIAL_TOOLS = [
  {
    title: "Blog to LinkedIn Carousel",
    desc: "Convert long-form articles into swipeable native LinkedIn PDF slide outlines.",
    href: "/tools/blog-to-linkedin-carousel",
  },
  {
    title: "Blog to Newsletter",
    desc: "Turn SEO guides into owned Substack and email issues with high click-to-open rates.",
    href: "/tools/blog-to-newsletter",
  },
  {
    title: "AI Citation Readiness Checker",
    desc: "Verify whether AI answer engines and search crawlers can cite your brand cleanly.",
    href: "/tools/ai-citation-readiness-checker",
  },
  {
    title: "SEO Content Brief Generator",
    desc: "Build the pillar asset behind every 14-channel social distribution sprint.",
    href: "/tools/seo-content-brief-generator",
  },
  {
    title: "Featured Snippet Optimizer",
    desc: "Structure answer blocks that win Google Position 0 and AI Overview citations.",
    href: "/tools/featured-snippet-optimizer",
  },
  {
    title: "Browse All 124+ Free AI Tools",
    desc: "Explore our full library of SEO, GEO, copywriting, and visual distribution utilities.",
    href: "/tools",
  },
];

const HUB_FAQS = [
  {
    question: "What makes social media marketing different in 2027?",
    answer:
      "In 2027, generic copy-pasted cross-posting and pure link dumps receive minimal organic distribution. Algorithms prioritize platform-native retention signals (saves, replies, outbound clicks, watch completion) combined with verifiable human proof, while Google and AI search engines cross-reference brand mentions across social communities.",
  },
  {
    question: "How do I know the growth metrics shown on this 2027 tracker are real?",
    answer:
      "Every connected channel displays an explicit verification tier (API Verified, Ownership + Feed Verified, Identity + Proof Audited, or Self-Reported). All snapshots are chained with SHA-256 hashes in a publicly downloadable JSON/CSV audit ledger, and open-API platforms include a live rate-limited 'Verify Live Now' check.",
  },
  {
    question: "Can I track my own social media accounts and Google Search Console for free?",
    answer:
      "Yes. Sign in to Do It With AI Studio and open Growth Tracker (/studio/growth). Free accounts include Google Search Console tracking, up to 3 social platforms, fair Dual-Axis scoring (Authority Level + Growth Momentum), and your own verifiable public proof page.",
  },
  {
    question: "How does the tracker stay fair for a 0-follower beginner vs. a 100K creator?",
    answer:
      "Every account locks an immutable Day-0 baseline with a Google Search Console-style toggle (Absolute Scale vs. +Δ Since Day 0) and separates Authority Level (log10 scale) from Growth Momentum (Log-Damped Fair Growth Index = Δ / log10(start + 10)).",
  },
];

export default async function SocialMediaMarketing2027HubPage() {
  const founderTracker = await loadPublicTrackerProfileByHandle("sufian-mustafa");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${CANONICAL}#page`,
        url: CANONICAL,
        name: "Social Media Marketing 2027: Live Verified Tracker & Platform-Native Playbooks",
        description:
          "Live cryptographically verified 2027 multi-platform social media growth tracker, platform-native playbooks, 340+ social prompts, and free AI distribution tools.",
        isPartOf: {
          "@type": "WebSite",
          name: "Do It With AI Tools",
          url: "https://doitwithai.tools",
        },
        author: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/about",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
          { "@type": "ListItem", position: 2, name: "Social Media Marketing 2027", item: CANONICAL },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: HUB_FAQS.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-24 pb-20 text-slate-900 dark:bg-[#14171D] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
        {/* Hero Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 px-2.5 py-1 font-semibold text-[#3B5BDB] dark:border-[#4F6BFF]/30 dark:text-[#7E96FF]">
              <TrendingUp size={13} />
              <span>LIVE 2027 FIELD EXPERIMENT &amp; PLAYBOOK HUB</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={13} />
              <span>SHA-256 Verified · 14 Platforms + Google Search Console</span>
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Social Media Marketing 2027: Platform-Native Playbooks &amp; Live Verified Growth
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Most &ldquo;social media marketing 2027&rdquo; articles recycle generic predictions with zero proof. This hub documents a real, day-by-day 2027 organic authority build across 14 social platforms and Google Search Console—complete with verifiable API snapshots, honest algorithm failures, custom KPI rubrics, and free tools you can use to track your own growth.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/studio/growth"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B5BDB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
            >
              <Sparkles size={15} />
              <span>Track Your Own 2027 Growth Free</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/social-media-marketing/platform-native-social-media-distribution-playbook"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              <BookOpen size={15} />
              <span>Read Flagship Playbook #1</span>
            </Link>
            <Link
              href="/social-tracker/sufian-mustafa"
              className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
            >
              <span>Full Standalone Ledger</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </section>

        {/* Live Embedded User #1 Verified 2027 Tracker */}
        <section id="live-tracker" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Live 2027 Founder Proof Dashboard (User #1)
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Real metrics synced from inside Do It With AI Studio—never fabricated, never edited after hashing. Click <strong>Verify Live Now</strong> on open-API channels or download the SHA-256 ledger.
              </p>
            </div>
            <Link
              href="/studio/growth"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
            >
              <span>Launch your own tracker inside Studio</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {founderTracker ? (
            <PublicTrackerDashboard data={founderTracker} embedded />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
              Live 2027 Founder Tracker is initializing for Day 0 (January 1, 2027).{" "}
              <Link href="/studio/growth" className="font-semibold text-[#3B5BDB] underline dark:text-[#7E96FF]">
                Open Studio Growth Tracker
              </Link>{" "}
              to publish your live ledger.
            </div>
          )}
        </section>

        {/* Founder Origin Story (3 Years: Notepad HTML -> AI Content & Growth Studio) */}
        <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] lg:grid-cols-12 sm:p-8">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
              <Compass size={13} />
              <span>Why This 2027 Experiment Exists</span>
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              From Windows Notepad HTML to Shipping an AI Content Studio—Now Proving Organic Distribution in Public
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Three years ago I wrote my very first lines of HTML inside Windows Notepad. Over the next three years I engineered{" "}
              <Link href="/" className="font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]">
                DoItWithAI.tools
              </Link>{" "}
              from scratch into a full SaaS platform with 124+ free AI SEO utilities and an Authority-First AI Content Studio.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Most builders stop once the product ships—or hire generic agencies that blast identical posts everywhere. Starting January 1, 2027, I am studying every major social platform&apos;s algorithm, audience psychology, and content format from first principles and logging every experiment right here alongside live Google Search Console progress.
            </p>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.06] dark:bg-white/[0.02] lg:col-span-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              4 Non-Negotiable Anti-Fake Rules
            </h3>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {(Object.entries(VERIFICATION_TIER_META) as Array<[string, (typeof VERIFICATION_TIER_META)["api_verified"]]>).map(
                ([key, meta]) => (
                  <li key={key} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>
                      <strong className="text-slate-900 dark:text-white">{meta.label}:</strong>{" "}
                      {meta.description}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>

        {/* Flagship Playbook #1 + 2027 Field Series */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                2027 Platform-Native Playbooks &amp; Field Guides
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Actionable playbooks written directly from real campaign data, paired with our{" "}
                <Link href="/digital-marketing-ai-glossary" className="font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]">
                  2027 Digital Marketing &amp; AI Glossary
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {SOCIAL_HUB_ARTICLES.map((article) => (
              <article
                key={article.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] lg:col-span-7"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-md bg-[#3B5BDB]/10 px-2 py-0.5 text-[#3B5BDB] dark:text-[#7E96FF]">
                      FLAGSHIP PLAYBOOK #1
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {article.readMinutes} min read · Updated {article.updatedAt}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900 dark:text-white sm:text-xl">
                    <Link
                      href={`/social-media-marketing/${article.slug}`}
                      className="hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {article.metaDescription}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {article.keyTakeaways.slice(0, 3).map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                  <Link
                    href={`/social-media-marketing/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                  >
                    <span>Read Complete 2027 Playbook</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] lg:col-span-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                2027 Platform Deep-Dive Pipeline
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Each playbook publishes only after real field experiments are recorded in the ledger above.
              </p>
              <div className="mt-4 space-y-2.5">
                {SOCIAL_HUB_UPCOMING_SERIES.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200/80 p-3 dark:border-white/[0.06]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.platform}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 14-Platform 2027 Algorithm & KPI Rubric Matrix */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              2027 Algorithm Signals &amp; Custom KPI Rubrics (All 14 Platforms)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Every platform inside our Studio Growth Tracker is scored by the exact engagement, retention, or outbound-click metric that actually moves organic reach in 2027.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Verification Path</th>
                    <th className="px-4 py-3">2027 Primary Algorithm Signal</th>
                    <th className="px-4 py-3">Weighted Rubric (100%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {PLATFORM_RUBRICS.map((spec) => (
                    <tr key={spec.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {spec.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {VERIFICATION_TIER_META[spec.defaultTier].label}
                      </td>
                      <td className="max-w-xs px-4 py-3 text-slate-600 dark:text-slate-300">
                        {spec.algorithmFocus2027}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {spec.kpis.map((k) => `${k.shortLabel} ${k.weight}%`).join(" · ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Free Tools + 340+ Prompts Ecosystem Bridge */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Free Social Distribution Tools &amp; 340+ Prompt Playbooks
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Execute the 1-pillar-to-14-channel workflow faster using our free browser tools and curated prompt libraries.
              </p>
            </div>
            <Link
              href="/prompts"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
            >
              <Layers size={13} />
              <span>Explore All 340+ Prompt Libraries</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FREE_SOCIAL_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#3B5BDB]/50 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-[#4F6BFF]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#7E96FF]">
                    <Wrench size={14} />
                  </span>
                  <ArrowRight
                    size={14}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#3B5BDB] dark:group-hover:text-[#7E96FF]"
                  />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  {tool.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Social Media Marketing 2027 — Frequently Asked Questions
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {HUB_FAQS.map((faq) => (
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

        {/* Bottom Studio Conversion Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#3B5BDB]/30 bg-white p-6 dark:border-[#4F6BFF]/30 dark:bg-[#181C24] sm:p-8">
          <div className="max-w-2xl space-y-1.5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
              <BarChart3 size={18} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
              <span>Ready to Track Your Own 2027 Social &amp; Google Search Console Growth?</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Connect Google Search Console + up to 14 social platforms inside Do It With AI Studio, lock your Day-0 baseline, and publish a cryptographically verifiable public proof page.
            </p>
          </div>
          <Link
            href="/studio/growth"
            className="inline-flex items-center gap-2 rounded-xl bg-[#3B5BDB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
          >
            <span>Open Studio Growth Tracker</span>
            <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </main>
  );
}
