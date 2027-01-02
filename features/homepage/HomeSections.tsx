import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Mail,
  PenTool,
  Terminal,
  Wrench,
} from "lucide-react";

import type { HomeArticle } from "./data";
import { articlePath, articleCategory } from "./article-path";
export { default as HomeWorkflows } from "./HomeJourney";

export function HomeLearning({ articles }: { articles: HomeArticle[] }) {
  return (
    <section
      id="learning"
      aria-labelledby="learning-title"
      className="home-section bg-white dark:bg-[#111827]"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div>
            <p className="home-eyebrow">Learn the process behind the output</p>
            <h2 id="learning-title" className="home-title">
              Practical guides for SEO, E-E-A-T, and authority content
            </h2>
            <p className="home-description">
              Read step-by-step playbooks with real examples, prompts, and
              review checklists you can apply to your own website or client
              work.
            </p>
          </div>
          <Link className="home-text-link shrink-0" href="/ai-seo">
            Explore SEO with AI <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
        {articles.length ? (
          <div className="home-learning-grid">
            {articles.map((a) => (
              <article key={a._id} className="home-learning-card">
                <Link
                  tabIndex={-1}
                  aria-hidden
                  href={articlePath(a)}
                  className="relative block aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
                  <BookOpen
                    aria-hidden
                    className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-[#5271ff]/50"
                  />
                  {a.image ? (
                    <Image
                      src={`${a.image}?w=640&h=400&fit=crop&auto=format`}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 100vw, 33vw"
                      className="object-cover transition duration-300 motion-safe:group-hover:scale-105"
                    />
                  ) : (
                    <BookOpen className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-[#5271ff]" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <p className="home-eyebrow text-xs">
                    {articleCategory(a)}
                    {articles[0]._id === a._id ? " / Featured" : ""}
                  </p>
                  <h3 className="mt-2 text-lg font-bold leading-relaxed text-slate-900 dark:text-white">
                    <Link
                      className="home-focus hover:text-[#5271ff]"
                      href={articlePath(a)}
                    >
                      {a.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {a.overview ||
                      "Explore the steps, examples, and practical choices behind this topic."}
                  </p>
                  <Link
                    href={articlePath(a)}
                    className="home-text-link mt-auto pt-5"
                  >
                    Read guide <ArrowRight aria-hidden className="h-4 w-4" />
                    <span className="sr-only">: {a.title}</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="home-fallback">
            <BookOpen aria-hidden className="h-7 w-7 text-[#5271ff]" />
            <p>Explore our learning hub for practical articles and examples.</p>
            <Link href="/ai-seo" className="home-text-link">
              Visit the learning hub{" "}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        )}
        <Link className="home-text-link mt-7" href="/blogs">
          Browse all articles <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

export function HomeFounder() {
  return (
    <section
      aria-labelledby="founder-title"
      className="home-section bg-white dark:bg-[#111827]"
    >
      <div className="home-shell">
        <div className="home-founder-editorial">
          <div className="home-founder-portrait">
            <Image
              src="/images/founder/sufian-mustafa.webp"
              alt="Sufian Mustafa, founder of Do It With AI"
              width={360}
              height={360}
              sizes="(max-width: 767px) 160px, 180px"
            />
          </div>
          <div className="max-w-3xl">
            <p className="home-eyebrow">Human judgment, AI execution</p>
            <h2 id="founder-title" className="home-title">
              Built for authority content, not generic AI volume
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-700 dark:text-slate-300">
              I’m Sufian Mustafa, founder of Do It With AI — a developer and SEO
              practitioner focused on building practical AI systems that hold up
              under real search standards.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Every Studio workflow and SEO tool on this platform is engineered
              to pair your Brand DNA and human editorial judgment with live
              search data, guided 14+ platform social workflows, a private
              22-agent AI team, and verifiable daily growth tracking.
            </p>
            <Link
              href="/author/sufian-mustafa"
              className="home-text-link mt-5"
            >
              Meet the founder <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const CLOSING_EXPLORE_LINKS = [
  {
    label: "AI Content Writer",
    href: "/ai-content-writer",
    icon: PenTool,
  },
  {
    label: "Browse Free Tools",
    href: "/tools",
    icon: Wrench,
  },
  {
    label: "Blogs & Guides",
    href: "/blogs",
    icon: BookOpen,
  },
  {
    label: "2027 SEO & AI Glossary",
    href: "/digital-marketing-ai-glossary",
    icon: BookOpen,
  },
  {
    label: "Prompt Library",
    href: "/prompts",
    icon: Terminal,
  },
] as const;

export function HomeNewsletter() {
  return null;
}

export function HomeClosing() {
  return (
    <section
      id="closing-cta"
      aria-labelledby="closing-title"
      className="bg-white py-16 sm:py-20 dark:bg-[#0B1221]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-50/80 shadow-[0_18px_50px_-28px_rgba(15,23,42,0.16)] dark:border-slate-800/90 dark:bg-[#0E1629] dark:shadow-[0_20px_60px_-30px_rgba(0,0,0,0.65)]">
          {/* Subtle Top Brand Blue Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#5271FF]/70 to-transparent"
          />

          {/* Primary Studio CTA + Secondary Newsletter Split */}
          <div className="grid grid-cols-1 gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-12">
            {/* Left: Primary Studio Conversion */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#4361EE] dark:text-[#8FA3FF]">
                Do It With AI Studio
              </p>
              <h2
                id="closing-title"
                className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
              >
                Ready to grow your business with authority content that wins search?
              </h2>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Connect your website once to run AI SEO, publish authoritative
                articles, craft platform-native posts across 14+ channels, get
                daily briefs from your 22-agent AI team, and verify real organic
                growth—all from one workspace.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/studio"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.98]"
                >
                  <span>Open Studio Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Free forever tier · No credit card required
                </span>
              </div>
            </div>

            {/* Right: Secondary Newsletter Subscribe (Unified Surface) */}
            <div className="border-t border-slate-200/90 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10 dark:border-slate-800/90">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                  <Mail className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Weekly SEO &amp; AI Search Brief
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    SERP experiments, AEO playbooks, and Studio updates.
                  </p>
                </div>
              </div>

              <form
                action="https://ai-tools.us8.list-manage.com/subscribe/post?u=6b2d40e38465550ee4d7c03c1&id=2fc05451cc&f_id=003228e3f0"
                method="post"
                id="mc-embedded-subscribe-form"
                name="mc-embedded-subscribe-form"
                target="_blank"
                className="mt-5"
              >
                {/* Hidden Bot Honeypot Field */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="b_6b2d40e38465550ee4d7c03c1_2fc05451cc"
                    tabIndex={-1}
                    defaultValue=""
                  />
                </div>

                <label htmlFor="mce-EMAIL" className="sr-only">
                  Email address
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="email"
                    name="EMAIL"
                    id="mce-EMAIL"
                    required
                    placeholder="you@company.com"
                    className="min-h-[46px] flex-1 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#5271FF] focus:ring-2 focus:ring-[#5271FF]/20 dark:border-slate-700/90 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#6E8BFF] dark:focus:ring-[#5271FF]/30"
                  />
                  <button
                    type="submit"
                    name="subscribe"
                    id="mc-embedded-subscribe"
                    className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5271FF] active:scale-[0.98] dark:bg-white dark:text-slate-950 dark:hover:bg-[#5271FF] dark:hover:text-white"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  One practical email per week. Unsubscribe in one click.
                </p>
              </form>
            </div>
          </div>

          {/* Bottom Strategic Quick-Explore Strip */}
          <div className="flex flex-col gap-3 border-t border-slate-200/85 bg-white/70 px-7 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12 dark:border-slate-800/85 dark:bg-[#0B1222]/80">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Explore more resources
            </span>
            <nav
              aria-label="Explore platform resources"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {CLOSING_EXPLORE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 transition-colors hover:text-[#4361EE] dark:text-slate-300 dark:hover:text-[#93B4FF]"
                  >
                    <Icon
                      className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#5271FF] dark:text-slate-500 dark:group-hover:text-[#93B4FF]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3 w-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
