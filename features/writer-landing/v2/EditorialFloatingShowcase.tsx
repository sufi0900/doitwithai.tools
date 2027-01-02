import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Building2, UserCheck } from "lucide-react";
import { resolveR2AssetUrl } from "@/lib/asset-url";

const MARQUEE_PLATFORMS = [
  {
    id: "google",
    label: "Google Search",
    shortTag: "Organic SERP",
    note: "Semantic H2s, sitemap anchors & JSON-LD",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    label: "ChatGPT Search",
    shortTag: "Answer Citations",
    note: "Direct 45-word answer blocks & citations",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-slate-900 dark:text-white" fill="currentColor" aria-hidden="true">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Google Gemini",
    shortTag: "AI Overviews",
    note: "Entity-rich sections & AI Overview ready",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="geminiMarqueeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="55%" stopColor="#9B72CB" />
            <stop offset="100%" stopColor="#D96570" />
          </linearGradient>
        </defs>
        <path fill="url(#geminiMarqueeGrad)" d="M12 2c.3 5.2 4.8 9.7 10 10-5.2.3-9.7 4.8-10 10-.3-5.2-4.8-9.7-10-10 5.2-.3 9.7-4.8 10-10z" />
      </svg>
    ),
  },
  {
    id: "perplexity",
    label: "Perplexity",
    shortTag: "Verified Sources",
    note: "Verifiable sources & scannable tables",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-[#20808D] dark:text-[#4FD1C5]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20" />
        <path d="M5 6.5 12 11l7-4.5" />
        <path d="M5 17.5 12 13l7 4.5" />
        <path d="M5 6.5v11" />
        <path d="M19 6.5v11" />
        <path d="M8.5 4.25 12 6.5l3.5-2.25" />
      </svg>
    ),
  },
  {
    id: "claude",
    label: "Claude",
    shortTag: "Factual Claims",
    note: "Clean factual claims & author attribution",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-[#D97757]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.25a.9.9 0 0 1 .9.9v5.92l4.18-4.18a.9.9 0 1 1 1.27 1.27L14.17 10.35h5.92a.9.9 0 1 1 0 1.8h-5.92l4.18 4.18a.9.9 0 1 1-1.27 1.27L12.9 13.42v5.92a.9.9 0 1 1-1.8 0v-5.92l-4.18 4.18a.9.9 0 1 1-1.27-1.27l4.18-4.18H3.91a.9.9 0 1 1 0-1.8h5.92L5.65 6.16a.9.9 0 1 1 1.27-1.27l4.18 4.18V3.15a.9.9 0 0 1 .9-.9z" />
      </svg>
    ),
  },
  {
    id: "discover",
    label: "Google Discover",
    shortTag: "Discover Feeds",
    note: "1200×630 high-CTR covers & crisp alt text",
    svg: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5 14.4 8.6 20.5 11 14.4 13.4 12 19.5 9.6 13.4 3.5 11 9.6 8.6 12 2.5z" />
      </svg>
    ),
  },
];

const AUDIENCE_CARDS = [
  {
    icon: Building2,
    tag: "Agencies",
    role: "SEO Teams & Agencies",
    subtitle:
      "Run up to 15 isolated client workspaces with separate Brand DNA, Knowledge Vaults, and 22-agent AI teams.",
    highlights: [
      "15 isolated client domains & sitemaps",
      "Per-client Brand Knowledge Vault & RAG",
      "Embeddable SHA-256 growth proof widgets",
    ],
    ctaLabel: "Explore Agency scale",
    ctaHref: "/pricing",
    image: resolveR2AssetUrl("/images/writer-landing/built-for-agencies.jpg"),
  },
  {
    icon: Briefcase,
    tag: "Founders",
    role: "SaaS & Startup Founders",
    subtitle:
      "Turn lived founder expertise into search-winning articles and platform-native social posts without hiring a 5-person team.",
    highlights: [
      "60-second voice Expert Interviews",
      "Guided 14+ social studio & OAuth publish",
      "Daily Search Console & social gain/drop alerts",
    ],
    ctaLabel: "Open Studio Free",
    ctaHref: "/studio",
    image: resolveR2AssetUrl("/images/writer-landing/built-for-founders.jpg"),
  },
  {
    icon: UserCheck,
    tag: "Publishers",
    role: "Creators & Niche Publishers",
    subtitle:
      "Ship deep, claim-verified pillar guides with bespoke visuals, clean WordPress Gutenberg blocks, and consistent daily reach.",
    highlights: [
      "1-click WordPress Gutenberg & media sync",
      "Editable vector infographics & 1200×630 covers",
      "Auto-drafted Brand DNA Email Newsletters",
    ],
    ctaLabel: "Try AI Content Writer",
    ctaHref: "/ai-content-writer",
    image: resolveR2AssetUrl("/images/writer-landing/built-for-publishers.jpg"),
  },
];

export function SearchSurfacesMarqueeSection() {
  const marqueeItems = [...MARQUEE_PLATFORMS, ...MARQUEE_PLATFORMS];

  return (
    <section aria-label="Search and AI discovery platforms" className="py-4 sm:py-6">
      <style>{`
        @keyframes discoveryMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .discovery-marquee-track {
          display: flex;
          width: max-content;
          animation: discoveryMarquee 32s linear infinite;
        }
        .discovery-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4361EE] dark:text-[#93B4FF]">
          Multi-Engine Discovery
        </p>
        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Engineered to be cited across every modern search surface
        </h2>
      </div>

      <div className="relative mt-8 overflow-hidden py-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#ebf0f8] to-transparent dark:from-[#0b101d] sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#ebf0f8] to-transparent dark:from-[#0b101d] sm:w-24"
        />

        <div className="discovery-marquee-track gap-4">
          {marqueeItems.map((platform, idx) => (
            <div
              key={`${platform.id}-${idx}`}
              className="flex h-[104px] w-[292px] shrink-0 items-center gap-4 rounded-2xl border border-slate-300/95 bg-white px-5 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.22),0_2px_6px_-2px_rgba(15,23,42,0.08)] transition hover:border-[#5271FF]/60 dark:border-slate-800 dark:bg-[#111827] dark:shadow-none"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-slate-300/80 bg-slate-100/90 dark:border-slate-700/80 dark:bg-[#0B1120]">
                {platform.svg}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {platform.label}
                </p>
                <p className="mt-1 line-clamp-2 text-[12.5px] font-medium leading-snug text-slate-700 dark:text-slate-300">
                  {platform.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AudiencePersonaCardsSection() {
  return (
    <section aria-labelledby="audience-heading" className="py-2">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
          Who Publishes With Studio
        </p>
        <h2
          id="audience-heading"
          className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Built for businesses, teams, and creators who publish to grow
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Whether you run one flagship brand or fifteen client domains, Studio adapts to your exact
          voice, publishing stack, and growth goals.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {AUDIENCE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.role}
              className="group flex flex-col overflow-hidden rounded-[24px] border border-slate-200/95 bg-white shadow-[0_14px_38px_-22px_rgba(15,23,42,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/[0.09] dark:bg-[#0E1525] dark:shadow-none dark:hover:border-white/[0.16]"
            >
              {/* Clean Full-Width Human Photography Header (Zero Blog Overlay Text Clutter) */}
              <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.role}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {card.tag}
                </span>
              </div>

              {/* Clean Architectural Use-Case Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {card.role}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {card.subtitle}
                  </p>

                  <ul className="mt-5 divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
                    {card.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 py-2.5 text-[13px] font-medium text-slate-700 dark:text-slate-200"
                      >
                        <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                  <Link
                    href={card.ctaHref}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition group-hover:gap-2 dark:text-[#93B4FF]"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EditorialFloatingShowcase() {
  return (
    <div className="my-16 space-y-16 sm:my-24 sm:space-y-24">
      <SearchSurfacesMarqueeSection />
      <AudiencePersonaCardsSection />
    </div>
  );
}

export function HeroSearchSurfacesStrip() {
  const marqueeItems = [...MARQUEE_PLATFORMS, ...MARQUEE_PLATFORMS, ...MARQUEE_PLATFORMS];

  return (
    <div
      aria-label="Optimized for modern search and AI discovery engines"
      className="pointer-events-auto relative w-full overflow-hidden py-1"
    >
      <style>{`
        @keyframes heroSurfaceMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.3333%); }
        }
        .hero-surface-marquee-track {
          display: flex;
          width: max-content;
          animation: heroSurfaceMarquee 30s linear infinite;
        }
        .hero-surface-marquee-track:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-surface-marquee-track {
            animation: none !important;
          }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#EEF2FF] via-[#EEF2FF]/80 to-transparent sm:w-28 dark:from-[#090F1E] dark:via-[#090F1E]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#EEF2FF] via-[#EEF2FF]/80 to-transparent sm:w-28 dark:from-[#090F1E] dark:via-[#090F1E]/80"
      />

      <div className="hero-surface-marquee-track items-center gap-3">
        {marqueeItems.map((platform, idx) => (
          <div
            key={`${platform.id}-hero-${idx}`}
            className="inline-flex h-10 shrink-0 items-center gap-2.5 rounded-full border border-slate-300/80 bg-white/90 px-4 shadow-sm backdrop-blur-md transition-colors hover:border-[#5271FF]/60 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:hover:border-[#5271FF]/50"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center [&>svg]:h-4 [&>svg]:w-4">
              {platform.svg}
            </span>
            <span className="whitespace-nowrap text-[13px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {platform.label}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block dark:bg-slate-600"
            />
            <span className="hidden whitespace-nowrap text-xs font-medium text-slate-600 sm:inline dark:text-slate-400">
              {platform.shortTag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
