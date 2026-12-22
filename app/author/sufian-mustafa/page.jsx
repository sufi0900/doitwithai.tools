/* eslint-disable react/no-unescaped-entities */
import Image from "next/image";
import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FileSearch,
  GraduationCap,
  Layers,
  MapPin,
  ShieldCheck,
  Target,
  Wrench,
} from "lucide-react";

function getBaseUrl() {
  if (process.env.NODE_ENV === "production") {
    return "https://doitwithai.tools";
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function generateOGImageURL(params) {
  const baseURL = `${getBaseUrl()}/api/og`;
  const searchParams = new URLSearchParams(params);
  return `${baseURL}?${searchParams.toString()}`;
}

const BASE_URL = getBaseUrl();
const AUTHOR_URL = `${BASE_URL}/author/sufian-mustafa`;
const AUTHOR_IMAGE_URL = `${BASE_URL}/sufian-mustafa-founder-doitwithaitools.png`;

export const metadata = {
  title: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
  description:
    "Meet Sufian Mustafa, AI SEO strategist and founder of Do It With AI Tools, specializing in Google SEO, AEO/GEO, topical authority, and technical SEO systems.",
  authors: [{ name: "Sufian Mustafa", url: AUTHOR_URL }],
  keywords:
    "Sufian Mustafa, Sufyan Mustafa, Sufiyan Mustafa, AI SEO strategist, Technical SEO specialist, AEO GEO expert, doitwithai.tools founder, keyword clustering, topical authority, SEO tool developer, Next.js SEO architect",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
    description:
      "Meet Sufian Mustafa, AI SEO strategist and founder of Do It With AI Tools, specializing in Google SEO, AEO/GEO, topical authority, and technical SEO systems.",
    images: [
      {
        url: generateOGImageURL({
          title: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
          category: "Author & Founder",
          ctaText: "Explore Profile & Methodology",
          features: "AI SEO Strategist,Technical SEO,Full-Stack Builder",
        }),
        width: 1200,
        height: 630,
        alt: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
      },
    ],
    url: AUTHOR_URL,
    type: "profile",
    siteName: "Do It With AI Tools",
    profile: {
      firstName: "Sufian",
      lastName: "Mustafa",
      username: "sufianmustafa",
    },
  },
  twitter: {
    card: "summary_large_image",
    site: "@doitwithai",
    creator: "@SufianWebDev",
    title: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
    description:
      "Meet Sufian Mustafa, AI SEO strategist and founder of Do It With AI Tools, specializing in Google SEO, AEO/GEO, topical authority, and technical SEO systems.",
    images: [
      generateOGImageURL({
        title: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
        category: "Author & Founder",
        ctaText: "Explore Profile & Methodology",
        features: "AI SEO Strategist,Technical SEO,Full-Stack Builder",
      }),
    ],
  },
  alternates: {
    canonical: AUTHOR_URL,
  },
};

function buildAuthorProfileSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${AUTHOR_URL}#profilepage`,
        url: AUTHOR_URL,
        name: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
        description:
          "Official author and founder profile of Sufian Mustafa, AI SEO strategist, technical SEO systems builder, and creator of Do It With AI Tools.",
        inLanguage: "en-US",
        dateModified: "2026-12-23",
        breadcrumb: {
          "@id": `${AUTHOR_URL}#breadcrumb`,
        },
        mainEntity: {
          "@id": `${AUTHOR_URL}#person`,
        },
      },
      {
        "@type": "Person",
        "@id": `${AUTHOR_URL}#person`,
        name: "Sufian Mustafa",
        alternateName: ["Sufyan Mustafa", "Sufiyan Mustafa", "Sufian"],
        url: AUTHOR_URL,
        image: {
          "@type": "ImageObject",
          "@id": `${AUTHOR_IMAGE_URL}#image`,
          url: AUTHOR_IMAGE_URL,
          width: 600,
          height: 600,
          caption: "Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools",
        },
        jobTitle: "Founder & AI SEO Strategist",
        worksFor: {
          "@type": "Organization",
          name: "Do It With AI Tools",
          url: BASE_URL,
        },
        description:
          "Sufian Mustafa is an AI SEO strategist, full-stack web engineer, and the founder of Do It With AI Tools. He specializes in Google SEO, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), topical authority, technical SEO diagnostics, and building brand-grounded AI content systems.",
        hasCredential: [
          {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "degree",
            name: "Master of Computer Science (MCS)",
          },
          {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "degree",
            name: "Bachelor of Computer Science (BCS)",
          },
        ],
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
          "Headless CMS Architecture",
        ],
        email: "mailto:sufianmustafa0900@gmail.com",
        sameAs: [
          "https://www.linkedin.com/in/sufian-mustafa/",
          "https://x.com/SufianWebDev",
          "https://github.com/sufi0900",
          "https://dev.to/sufian",
          "https://medium.com/@sufianmustafa0900",
          "https://substack.com/@sufianai",
          "https://sufianmustafa.com/",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${AUTHOR_URL}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${BASE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Authors",
            item: `${BASE_URL}/author`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Sufian Mustafa",
            item: AUTHOR_URL,
          },
        ],
      },
    ],
  };
}

const FEATURED_WORK = [
  {
    title: "AI SEO Content Writer Studio",
    tag: "Flagship Platform",
    description:
      "Brand-grounded editorial workspace combining live SERP research, keyword clustering, internal link sync, and Search Console feedback.",
    href: "/ai-content-writer",
  },
  {
    title: "Keyword Clustering Tool",
    tag: "Topical Planning",
    description:
      "Groups search queries by intent and semantic overlap to plan pillar-and-cluster hubs while preventing keyword cannibalization.",
    href: "/tools/keyword-clustering-tool",
  },
  {
    title: "Meta Title & SERP Pixel Generator",
    tag: "CTR Optimization",
    description:
      "Tests title tags against Google's 580px desktop display width so high-intent pages stay readable and avoid mid-phrase truncation.",
    href: "/tools/meta-title-generator",
  },
  {
    title: "JSON-LD Schema Markup Generator",
    tag: "Technical SEO",
    description:
      "Produces clean, standards-compliant Article, FAQ, Organization, and LocalBusiness structured data ready for Google and AI crawlers.",
    href: "/tools/schema-markup-generator",
  },
];

const SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/sufian-mustafa/",
    ariaLabel: "Connect with Sufian Mustafa on LinkedIn",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com/SufianWebDev",
    ariaLabel: "Follow Sufian Mustafa on X",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    href: "https://github.com/sufi0900",
    ariaLabel: "View Sufian Mustafa on GitHub",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    name: "Substack",
    href: "https://substack.com/@sufianai",
    ariaLabel: "Follow Sufian Mustafa on Substack",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.539 8.242H1.46V5.406h21.079v2.836zM1.46 10.812V24L12 18.11L22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.079V0z" />
      </svg>
    ),
  },
  {
    name: "Medium",
    href: "https://medium.com/@sufianmustafa0900",
    ariaLabel: "Read Sufian Mustafa on Medium",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
      </svg>
    ),
  },
  {
    name: "Dev.to",
    href: "https://dev.to/sufian",
    ariaLabel: "Read Sufian Mustafa on Dev.to",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.826 10.083a.784.784 0 0 0-.468-.175h-.701v4.198h.701a.786.786 0 0 0 .468-.175c.155-.117.233-.292.233-.525v-2.798c.001-.233-.078-.408-.233-.525zM19.236 3H4.764C3.791 3 3.002 3.787 3.002 4.76v14.48c0 .973.789 1.76 1.762 1.76h14.472c.973 0 1.762-.787 1.762-1.76V4.76C21 3.787 20.209 3 19.236 3zM9.195 13.414c0 .755-.466 1.901-1.942 1.898H5.389V8.665h1.903c1.424 0 1.902 1.144 1.903 1.899v2.85zm4.045-3.562H11.1v1.544h1.309v1.188H11.1v1.543h2.142v1.188h-2.498a.813.813 0 0 1-.833-.792V9.497a.813.813 0 0 1 .833-.792h2.496v1.147zm4.165 4.632c-.531 1.235-1.481.99-1.906 0l-1.548-5.818h1.309l1.193 4.569 1.188-4.569h1.31l-1.546 5.818z" />
      </svg>
    ),
  },
  {
    name: "Portfolio",
    href: "https://sufianmustafa.com/",
    ariaLabel: "Visit Sufian Mustafa's personal website",
    icon: (
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.05 12h19.9M12 2.05c2.73 2.73 4.45 6.55 4.45 9.95S14.73 19.27 12 21c-2.73-1.73-4.45-5.55-4.45-9.95S9.27 4.78 12 2.05z"
        />
      </svg>
    ),
  },
  {
    name: "Email",
    href: "mailto:sufianmustafa0900@gmail.com",
    ariaLabel: "Email Sufian Mustafa",
    icon: (
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
];

const AuthorPage = () => {
  const schemaJson = JSON.stringify(buildAuthorProfileSchema());

  return (
    <>
      <script
        id="author-profile-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schemaJson }}
      />

      <main className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-[#5271FF]/20 selection:text-[#3B5BDB] dark:bg-[#0B1120] dark:text-slate-100 dark:selection:bg-[#5271FF]/30 dark:selection:text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="transition hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span>Authors</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">Sufian Mustafa</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Main Editorial Column */}
            <div className="space-y-8 lg:col-span-8">
              {/* Authority Hero */}
              <header className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/[0.08] px-3 py-1 text-xs font-semibold text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" aria-hidden="true" />
                  Author &amp; Founder Profile
                </div>

                <h1 className="mt-4 text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                  Sufian Mustafa
                </h1>
                <p className="mt-2 text-base font-semibold text-[#3B5BDB] dark:text-[#7E96FF] sm:text-lg">
                  AI SEO Strategist, Full-Stack Systems Builder &amp; Founder of Do It With AI Tools
                </p>

                <p className="mt-4 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  I specialize in organic search growth across Google and AI answer engines (AEO &amp; GEO)—combining topical authority, keyword clustering, and technical SEO with full-stack software engineering. As the founder of{" "}
                  <Link
                    href="/"
                    className="font-semibold text-[#3B5BDB] underline decoration-[#3B5BDB]/30 underline-offset-4 transition hover:decoration-[#3B5BDB] dark:text-[#7E96FF]"
                  >
                    Do It With AI Tools
                  </Link>
                  , I design, test, and build the deterministic SEO analyzers, free browser tools, and brand-grounded content systems that help founders and lean teams rank without enterprise bloat.
                </p>

                {/* Factual Proof Strip */}
                <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200/80 bg-slate-200/80 dark:border-white/[0.08] dark:bg-white/[0.08] sm:grid-cols-4">
                  <div className="bg-slate-50/80 px-3.5 py-3 dark:bg-[#0F1624]">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Core Discipline
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      SEO, AEO &amp; GEO
                    </dd>
                  </div>
                  <div className="bg-slate-50/80 px-3.5 py-3 dark:bg-[#0F1624]">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Tools Engineered
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      100+ Free SEO Tools
                    </dd>
                  </div>
                  <div className="bg-slate-50/80 px-3.5 py-3 dark:bg-[#0F1624]">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Prompt Library
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      950+ Tested Prompts
                    </dd>
                  </div>
                  <div className="bg-slate-50/80 px-3.5 py-3 dark:bg-[#0F1624]">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Education
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      MCS &amp; BCS
                    </dd>
                  </div>
                </dl>
              </header>

              {/* Section 1: SEO & Organic Growth Philosophy */}
              <section
                aria-labelledby="seo-philosophy-heading"
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
                  <Target size={14} aria-hidden="true" />
                  <span>SEO &amp; Organic Growth Approach</span>
                </div>
                <h2
                  id="seo-philosophy-heading"
                  className="mt-2 text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-white sm:text-2xl"
                >
                  How I Approach Modern Search Visibility
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Organic growth today requires winning two surfaces at once: traditional Google SERPs and AI answer engines like Google AI Overviews, ChatGPT, and Perplexity. Both reward clarity, verifiable structure, and topical depth—and both filter out thin, repetitive pages.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Intent &amp; Topical Clusters
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Every article starts with search intent mapping and clean pillar-to-cluster boundaries so pages compound authority instead of cannibalizing each other.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Deterministic Technical SEO
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Exact SERP pixel widths, clean H1/H2 hierarchy, canonical discipline, fast Core Web Vitals, and valid JSON-LD graphs—measured, never guessed.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Brand-Grounded Content
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      AI accelerates research and drafting, while human editorial review, real site context, and first-hand testing keep every published page trustworthy.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 2: Demonstrable SEO Work & Methodology */}
              <section
                aria-labelledby="seo-methodology-heading"
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
                  <FileSearch size={14} aria-hidden="true" />
                  <span>Proof of Work &amp; Testing Methodology</span>
                </div>
                <h2
                  id="seo-methodology-heading"
                  className="mt-2 text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-white sm:text-2xl"
                >
                  Demonstrable SEO Systems, Audits &amp; Live Testing
                </h2>

                <div className="mt-5 space-y-5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      1. Keyword Research &amp; Topical Planning Workflow
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Instead of chasing isolated high-volume keywords, I map real query clusters from live SERPs and Search Console impressions—separating informational guides from commercial and tool-intent pages, then enforcing one primary target per URL with contextual internal links back to pillar hubs.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      2. First-Hand Tool Testing Methodology
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Every free SEO utility and Studio workflow on Do It With AI Tools is tested directly against live production URLs, XML sitemaps, and real Google Search Console properties. Analyzers inspect actual rendered DOM elements, heading outlines, meta pixel widths, and JSON-LD syntax rather than returning generic AI guesses.
                    </p>
                  </div>

                  {/* Real Before-and-After Optimization Example */}
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#0F1624] sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        3. Real Before-and-After Optimization Example (DoItWithAI Tool Pages)
                      </h3>
                      <span className="rounded-md border border-[#5271FF]/25 bg-[#5271FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#93A8FF]">
                        GSC-Driven Sprint
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      During our Google Search Console CTR sprints across high-impression tool pages (including{" "}
                      <Link
                        href="/tools/meta-title-generator"
                        className="font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                      >
                        Meta Title Generator
                      </Link>
                      ,{" "}
                      <Link
                        href="/tools/search-intent-checker"
                        className="font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                      >
                        Search Intent Checker
                      </Link>
                      , and{" "}
                      <Link
                        href="/tools/ai-citation-readiness-checker"
                        className="font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                      >
                        AI Citation Readiness Checker
                      </Link>
                      ), we audited pages earning impressions with weak click-through rates and shipped structured fixes:
                    </p>

                    <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-200/90 bg-white p-3.5 dark:border-white/[0.07] dark:bg-[#111827]">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                          Before Optimization
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                          <li>• Generic feature-list titles exceeding 580px SERP pixel width.</li>
                          <li>• Multi-sentence meta descriptions missing zero-login utility signals.</li>
                          <li>• Missing real Search Console question FAQs and shallow internal links to pillar guides.</li>
                        </ul>
                      </div>

                      <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5 dark:border-emerald-400/20 dark:bg-emerald-500/[0.06]">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                          After Optimization
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          <li>• Tight, intent-matched titles verified under 580px highlighting instant browser access.</li>
                          <li>• Single flowing meta descriptions engineered for snippet clarity and higher CTR.</li>
                          <li>• Real GSC-sourced FAQ blocks with valid FAQPage schema and deep links to core SEO guides.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Featured Work Grid */}
                <div className="mt-6 border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Selected SEO Systems &amp; Free Tools I Built
                    </h3>
                    <Link
                      href="/tools"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                    >
                      <span>Browse all 100+ tools</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {FEATURED_WORK.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 transition hover:border-[#5271FF]/45 hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-[#5271FF]/50 dark:hover:bg-[#162033]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#7E96FF]">
                              {item.title}
                            </span>
                            <span className="shrink-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                              {item.tag}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] dark:text-[#7E96FF]">
                          <span>Open tool</span>
                          <ArrowRight
                            size={12}
                            className="transition-transform group-hover:translate-x-0.5"
                          />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>

              {/* Section 3: Technical Engineering as an SEO Advantage */}
              <section
                aria-labelledby="engineering-advantage-heading"
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
                  <Code2 size={14} aria-hidden="true" />
                  <span>Technical SEO &amp; Engineering Background</span>
                </div>
                <h2
                  id="engineering-advantage-heading"
                  className="mt-2 text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-white sm:text-2xl"
                >
                  Why Full-Stack Engineering Makes My SEO Stronger
                </h2>
                <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>
                    Before focusing on AI SEO full-time, I built my foundation in computer science (MCS &amp; BCS) and modern web engineering—working across <strong className="font-semibold text-slate-900 dark:text-white">HTML, CSS, JavaScript, TypeScript, React, Next.js, Sanity.io, Supabase, and Cloudflare Workers</strong>.
                  </p>
                  <p>
                    That engineering background is what powers the SEO side of this platform. Instead of treating technical SEO as an abstract checklist, I work directly at the rendering and infrastructure layer: server-side metadata, edge caching for Core Web Vitals, automated XML sitemaps, structured data pipelines, and real-time DOM inspection. Combining hands-on programming with AI-assisted development workflows lets me ship and iterate on real SEO tools quickly while keeping code quality and accuracy under direct control.
                  </p>
                </div>
              </section>

              {/* Section 4: The Genesis of Do It With AI Tools */}
              <section
                aria-labelledby="genesis-heading"
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
                  <BookOpen size={14} aria-hidden="true" />
                  <span>Origin Story</span>
                </div>
                <h2
                  id="genesis-heading"
                  className="mt-2 text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-white sm:text-2xl"
                >
                  The Genesis of Do It With AI Tools
                </h2>
                <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>
                    My journey into AI began in 2023 when I started experimenting with <strong className="font-semibold text-slate-900 dark:text-white">ChatGPT</strong> for web development and digital strategy. What started as curiosity quickly turned into disciplined, daily testing—solving workflow and content bottlenecks that used to take weeks manually.
                  </p>
                  <div className="rounded-xl border border-[#5271FF]/20 bg-[#5271FF]/[0.05] p-4 text-sm leading-relaxed text-slate-700 dark:border-[#5271FF]/25 dark:bg-[#5271FF]/10 dark:text-slate-200">
                    When platforms like <strong className="font-semibold text-slate-900 dark:text-white">Google Gemini (formerly Bard)</strong> expanded AI capabilities across research, search, and content analysis, I saw a deeper gap: most creators were drowning in generic AI prompts that produced thin, unrankable content. They didn’t need more hype—they needed structured, SEO-grounded tools.
                  </div>
                  <p>
                    That realization shaped Do It With AI Tools from an early collection of AI guides into a dedicated AI SEO ecosystem—spanning 100+ free browser SEO tools, 950+ tested prompts, and a unified Studio built around real site sitemaps, brand voice, and search data.
                  </p>
                </div>
              </section>

              {/* Section 5: Current Mission & Editorial Standards */}
              <section
                aria-labelledby="mission-heading"
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7E96FF]">
                  <Compass size={14} aria-hidden="true" />
                  <span>Mission &amp; Editorial Standards</span>
                </div>
                <h2
                  id="mission-heading"
                  className="mt-2 text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-white sm:text-2xl"
                >
                  Where We’re Headed &amp; How We Publish
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  My mission is to give solo founders, SEO specialists, and lean marketing teams an honest, high-craft alternative to bloated enterprise SEO suites—connecting keyword research, brand-grounded writing, technical diagnostics, and multi-channel distribution into one transparent workflow built for 2026–2027 search.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <ShieldCheck size={14} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
                      <span>Human-Reviewed</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Every guide and framework is reviewed, edited, and structured around real search intent before publication.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <Wrench size={14} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
                      <span>First-Hand Tested</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Workflows and analyzers are validated on live websites and Search Console data—not copied from theory.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <Layers size={14} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
                      <span>Zero Pay-to-Play</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Tool recommendations and SEO guides prioritize measurable utility and transparency over sponsored placement.
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Have an SEO workflow question, tool suggestion, or collaboration idea?{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-[#3B5BDB] underline decoration-[#3B5BDB]/30 underline-offset-4 transition hover:decoration-[#3B5BDB] dark:text-[#7E96FF]"
                  >
                    Get in touch here
                  </Link>{" "}
                  or explore our{" "}
                  <Link
                    href="/ai-seo"
                    className="font-semibold text-[#3B5BDB] underline decoration-[#3B5BDB]/30 underline-offset-4 transition hover:decoration-[#3B5BDB] dark:text-[#7E96FF]"
                  >
                    AI SEO guides
                  </Link>
                  .
                </p>
              </section>
            </div>

            {/* Sticky Author Identity Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
              {/* Portrait & Quick Identity Card */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <div className="p-5 pb-0">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100 ring-1 ring-inset ring-black/10 dark:bg-[#0F1624] dark:ring-white/10">
                    <Image
                      src="/sufian-mustafa-founder-doitwithaitools.png"
                      alt="Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 360px"
                      className="object-cover object-top transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </div>
                </div>

                <div className="p-5">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Sufian Mustafa
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#7E96FF]">
                    Founder &amp; AI SEO Strategist
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-3.5 text-xs text-slate-600 dark:border-white/[0.08] dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                      <span>Rawalpindi, Pakistan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                      <span>MCS &amp; BCS (Computer Science)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Focus Areas (SEO-First Ordering) */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Core Focus Areas
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]" aria-hidden="true" />
                    <span>Modern Search Optimization (SEO, AEO &amp; GEO)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]" aria-hidden="true" />
                    <span>Keyword Clustering &amp; Topical Authority</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]" aria-hidden="true" />
                    <span>Technical SEO, CTR &amp; JSON-LD Schema</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]" aria-hidden="true" />
                    <span>Full-Stack SEO Tool Engineering</span>
                  </li>
                </ul>
              </div>

              {/* Verified Profiles & Publications */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Connect &amp; Publications
                </h3>
                <div className="mt-3.5 grid grid-cols-4 gap-2">
                  {SOCIAL_LINKS.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      aria-label={item.ariaLabel}
                      title={item.name}
                      className="flex h-10 items-center justify-center rounded-lg border border-slate-200/90 bg-slate-50 text-slate-600 transition hover:border-[#5271FF] hover:bg-[#5271FF] hover:text-white dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#5271FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
                    >
                      {item.icon}
                    </a>
                  ))}
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                  <Link
                    href="/features"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
                  >
                    <span>Explore Do It With AI Studio</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
};

export default AuthorPage;
