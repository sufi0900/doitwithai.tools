import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Globe,
  Layers,
  PenTool,
  Send,
  Wrench,
  X,
} from "lucide-react";

export interface HomepageFaqItem {
  question: string;
  answer: string;
}

export const HOMEPAGE_FAQS: HomepageFaqItem[] = [
  {
    question:
      "How is Do It With AI Studio different from ChatGPT or generic AI writers?",
    answer:
      "Blank AI chats start from zero on every prompt and produce generic drafts. Do It With AI Studio connects to your live website once—learning your voice, topics, existing pages, and search performance—so every article, internal link, visual, and SEO fix is built specifically for your business.",
  },
  {
    question: "What is included in the Free plan, and do I need a credit card?",
    answer:
      "You can start free with no credit card required. The Free plan renews every month and includes 1 connected website, 2 full SEO articles, 6 custom AI visuals, 2 keyword discovery runs, 4 social posts, 1 audit per SEO workbench, 15 Studio Copilot messages, and direct WordPress and Google Search Console sync.",
  },
  {
    question: "How does Studio personalize content to my brand and website?",
    answer:
      "When you connect your domain, Studio analyzes your site structure, tone, target audience, and existing URLs. It uses that real context to weave accurate internal links, match your brand voice, and avoid generic AI filler across articles, newsletters, and social posts.",
  },
  {
    question: "Can I publish directly to WordPress with images included?",
    answer:
      "Yes. Studio supports 1-click WordPress Gutenberg publishing with clean heading hierarchy, structured blocks, and automatic uploads for your 1200×630 featured cover image and in-article visuals directly to your WordPress Media Library.",
  },
  {
    question: "What SEO workflows are built into Do It With AI Studio?",
    answer:
      "Studio unites Keyword Research and topic clustering, an AI Content Writer with custom visuals, On-Page SEO optimization, Technical SEO and Core Web Vitals checks, Off-Page SEO and outreach tools, a 10-channel Social and Video repurposing hub, Email Newsletters, an Editorial Planner, and 950+ engineered prompts.",
  },
  {
    question: "Are the 100+ free SEO tools still available without a paid plan?",
    answer:
      "Yes. Our entire library of 100+ standalone browser SEO and content utilities—including meta tag pixel checkers, schema validators, keyword clustering, and readability tools—remains freely accessible anytime from the Tools directory.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Globe,
    title: "Connect your website once",
    description:
      "Sync your domain, existing pages, and search data so Studio understands your real voice, offers, and topical gaps from day one.",
  },
  {
    step: "02",
    icon: PenTool,
    title: "Research, write & optimize",
    description:
      "Uncover low-competition keywords, generate brand-personalized articles with custom visuals and real internal links, and fix SEO issues in one place.",
  },
  {
    step: "03",
    icon: Send,
    title: "Publish & grow everywhere",
    description:
      "Push clean articles straight to WordPress in one click and turn every piece into platform-native social posts and email newsletters.",
  },
];

const COMPARISON_ROWS = [
  {
    topic: "Brand voice & site context",
    blankChat: "Re-paste tone, offers, and product facts in every new chat tab",
    studio: "Website, tone, and existing pages stay synced automatically",
  },
  {
    topic: "Keyword & competitor research",
    blankChat: "Open 10 browser tabs to guess search intent and rival gaps",
    studio: "Live keyword clustering, search intent, and SERP briefs built in",
  },
  {
    topic: "Internal links & credibility",
    blankChat: "Hallucinated URLs and manual fact-checking on every draft",
    studio: "Real links from your own sitemap and verified citations woven in",
  },
  {
    topic: "Visuals & WordPress publishing",
    blankChat: "Hunt stock photos, fix broken HTML, and upload images by hand",
    studio: "Built-in AI visuals, SVG infographics, and 1-click WordPress publish",
  },
  {
    topic: "SEO audits & distribution",
    blankChat: "Pay for separate SEO tools and rewrite every social post manually",
    studio: "On-Page, Technical & Off-Page workbenches plus 10-channel distribution",
  },
];

const PRICING_TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "/mo forever",
    tagline: "Test the complete Studio loop on 1 website — renews monthly.",
    popular: false,
    ctaLabel: "Open Studio Free",
    ctaHref: "/studio",
    highlights: [
      "1 connected website",
      "2 full articles & 6 AI visuals / mo",
      "2 keyword runs & 1 audit per workbench",
      "WordPress & Search Console sync",
    ],
  },
  {
    name: "Starter",
    price: "$9",
    cadence: "/mo",
    tagline: "5× more writing, visuals, and keyword research for solo creators.",
    popular: false,
    ctaLabel: "View Starter Plan",
    ctaHref: "/pricing",
    highlights: [
      "1 connected website",
      "10 full articles & 30 AI visuals / mo",
      "15 keyword runs & 30 social posts / mo",
      "5 SEO audits per workbench & 125 Copilot msgs",
    ],
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "/mo",
    tagline: "Full Studio unlocked with Live Google SERP research & 10 channels.",
    popular: true,
    ctaLabel: "Get Pro Access",
    ctaHref: "/pricing",
    highlights: [
      "3 connected websites",
      "25 full articles & 75 AI visuals / mo",
      "Live Google SERP research & AI SEO fixes",
      "Editorial Planner, Email & 300 social posts / mo",
    ],
  },
  {
    name: "Agency",
    price: "$49",
    cadence: "/mo",
    tagline: "Multi-site scale built for SEO agencies and content teams.",
    popular: false,
    ctaLabel: "Explore Agency Plan",
    ctaHref: "/pricing",
    highlights: [
      "15 connected websites",
      "75 full articles & 225 AI visuals / mo",
      "125 keyword runs & full audit scale",
      "All Pro features across client portfolios",
    ],
  },
];

export function HomeHowStudioWorks() {
  return (
    <section
      id="how-studio-works"
      aria-labelledby="how-studio-works-title"
      className="border-b border-slate-200/90 bg-white py-14 sm:py-18 dark:border-slate-800/80 dark:bg-[#0D1426]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#4A6CF7] uppercase dark:text-[#93B4FF]">
            One Connected Workflow
          </p>
          <h2
            id="how-studio-works-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            From connected website to published growth in 3 steps
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6 transition hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#11192E]/85 dark:hover:border-[#5271FF]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold tracking-widest text-slate-400 dark:text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeStudioComparison() {
  return (
    <section
      id="why-studio"
      aria-labelledby="why-studio-title"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#4A6CF7] uppercase dark:text-[#93B4FF]">
            Blank AI Chats vs. Connected Studio
          </p>
          <h2
            id="why-studio-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Why serious teams leave blank prompt tabs behind
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Generic chat windows forget your business every session—Do It With AI
            Studio keeps your entire website, SEO data, and publishing workflow
            synced in one place.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
          {/* Header Row */}
          <div className="hidden grid-cols-12 border-b border-slate-200/90 bg-slate-50/90 px-6 py-4 text-xs font-bold tracking-wider uppercase md:grid dark:border-slate-800 dark:bg-[#111B33]">
            <div className="col-span-3 text-slate-500 dark:text-slate-400">
              Workflow Stage
            </div>
            <div className="col-span-4 text-rose-700 dark:text-rose-300">
              Blank AI Chat Tabs
            </div>
            <div className="col-span-5 flex items-center gap-2 text-[#4A6CF7] dark:text-[#93B4FF]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Do It With AI Studio</span>
            </div>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.topic}
                className="grid grid-cols-1 gap-3 px-5 py-5 sm:px-6 md:grid-cols-12 md:items-center md:gap-4"
              >
                <div className="text-sm font-bold text-slate-900 md:col-span-3 dark:text-white">
                  {row.topic}
                </div>
                <div className="flex items-start gap-2.5 text-sm text-slate-600 md:col-span-4 dark:text-slate-400">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    <X className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{row.blankChat}</span>
                </div>
                <div className="flex items-start gap-2.5 text-sm font-medium text-slate-900 md:col-span-5 dark:text-slate-100">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <Check
                      className="h-3 w-3"
                      strokeWidth={2.75}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{row.studio}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePricingPreview() {
  return (
    <section
      id="pricing-preview"
      aria-labelledby="pricing-preview-title"
      className="border-b border-slate-200/90 bg-white py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#0D1426]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#4A6CF7] uppercase dark:text-[#93B4FF]">
            Simple, Transparent Pricing
          </p>
          <h2
            id="pricing-preview-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Start free, upgrade only when your growth scales
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Every plan includes your connected website workspace and WordPress
            publishing—no credit card required to test Studio.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-6 transition ${
                tier.popular
                  ? "border-[#5271FF] bg-gradient-to-b from-[#5271FF]/[0.07] via-white to-white shadow-[0_18px_40px_-18px_rgba(82,113,255,0.45)] dark:border-[#6E8BFF] dark:from-[#5271FF]/20 dark:via-[#111B33] dark:to-[#0F172A]"
                  : "border-slate-200/90 bg-slate-50/60 dark:border-slate-800 dark:bg-[#11192E]/80"
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 right-5 rounded-full bg-[#5271FF] px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm">
                  Most Popular
                </span>
              )}
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {tier.name}
                </h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {tier.price}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tier.cadence}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tier.tagline}
                </p>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-200/80 pt-5 dark:border-slate-800">
                {tier.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-snug text-slate-700 dark:text-slate-200"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.ctaHref}
                className={`mt-6 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  tier.popular
                    ? "bg-[#5271FF] text-white shadow-sm hover:bg-[#415FE8]"
                    : "border border-slate-300 bg-white text-slate-800 hover:border-[#5271FF]/60 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0D1426] dark:text-slate-100 dark:hover:border-[#6E8BFF]"
                }`}
              >
                <span>{tier.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        {/* Compact Standalone Free Tools Utility Strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/90 px-5 py-4 sm:flex-row sm:px-6 dark:border-slate-800 dark:bg-[#111B33]/80">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/12 text-[#4A6CF7] sm:grid dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-white">
                Just need a quick standalone check?
              </strong>{" "}
              Use our library of 100+ free browser SEO and content utilities—no
              signup required.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-4 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
          >
            <span>Explore 100+ Free Tools</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeStudioFaq() {
  return (
    <section
      id="studio-faq"
      aria-labelledby="studio-faq-title"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#4A6CF7] uppercase dark:text-[#93B4FF]">
            Frequently Asked Questions
          </p>
          <h2
            id="studio-faq-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Everything you need to know about Do It With AI Studio
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {HOMEPAGE_FAQS.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-200/90 bg-white px-5 py-4 transition open:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#0F172A] dark:open:border-[#6E8BFF]/45"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-slate-900 sm:text-base dark:text-white [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#5271FF] dark:text-slate-400"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 pr-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
