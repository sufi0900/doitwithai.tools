"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const SOCIAL_PROFILES = [
  {
    icon: "linkedin",
    href: "https://www.linkedin.com/in/sufian-mustafa/",
    label: "LinkedIn",
    viewBox: "0 0 17 16",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M15.2196 0H1.99991C1.37516 0 0.875366 0.497491 0.875366 1.11936V14.3029C0.875366 14.8999 1.37516 15.4222 1.99991 15.4222H15.1696C15.7943 15.4222 16.2941 14.9247 16.2941 14.3029V1.09448C16.3441 0.497491 15.8443 0 15.2196 0ZM5.44852 13.1089H3.17444V5.7709H5.44852V13.1089ZM4.29899 4.75104C3.54929 4.75104 2.97452 4.15405 2.97452 3.43269C2.97452 2.71133 3.57428 2.11434 4.29899 2.11434C5.02369 2.11434 5.62345 2.71133 5.62345 3.43269C5.62345 4.15405 5.07367 4.75104 4.29899 4.75104ZM14.07 13.1089H11.796V9.55183C11.796 8.7061 11.771 7.58674 10.5964 7.58674C9.39693 7.58674 9.222 8.53198 9.222 9.47721V13.1089H6.94792V5.7709H9.17202V6.79076H9.19701C9.52188 6.19377 10.2466 5.59678 11.3711 5.59678C13.6952 5.59678 14.12 7.08925 14.12 9.12897V13.1089H14.07Z" />
    ),
  },
  {
    icon: "x",
    href: "https://x.com/SufianWebDev",
    label: "X (Twitter)",
    viewBox: "0 0 1200 1227",
    size: "16",
    isOutline: false,
    svg: (
      <path d="M714.163 519.284L1160.89 0H1050.25L668.898 441.35L356.51 0H0L468.906 681.821L0 1226.55H110.636L512.154 762.19L843.49 1226.55H1200L714.163 519.284ZM562.82 699.363L518.069 636.986L150.797 79.4655H304.046L600.102 504.272L644.853 566.649L1026.71 1147.98H873.459L562.82 699.363Z" />
    ),
  },
  {
    icon: "github",
    href: "https://github.com/sufi0900",
    label: "GitHub",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    ),
  },
  {
    icon: "devto",
    href: "https://dev.to/sufian",
    label: "Dev.to",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M19.236 3H4.764C3.791 3 3.002 3.787 3.002 4.76v14.48c0 .973.789 1.76 1.762 1.76h14.472c.973 0 1.762-.787 1.762-1.76V4.76C21 3.787 20.209 3 19.236 3zM9.195 13.414c0 .755-.466 1.901-1.942 1.898H5.389V8.665h1.903c1.424 0 1.902 1.144 1.903 1.899v2.85zm4.045-3.562H11.1v1.544h1.309v1.188H11.1v1.543h2.142v1.188h-2.498a.813.813 0 0 1-.833-.792V9.497a.813.813 0 0 1 .833-.792h2.496v1.147zm4.165 4.632c-.531 1.235-1.481.99-1.906 0l-1.548-5.818h1.309l1.193 4.569 1.188-4.569h1.31l-1.546 5.818z" />
    ),
  },
  {
    icon: "substack",
    href: "https://substack.com/@sufianai",
    label: "Substack",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M22.539 8.242H1.46V5.406h21.079v2.836zM1.46 10.812V24L12 18.11L22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.079V0z" />
    ),
  },
  {
    icon: "medium",
    href: "https://medium.com/@sufianmustafa0900",
    label: "Medium",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
    ),
  },
  {
    icon: "website",
    href: "https://sufianmustafa.com/",
    label: "Website",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
    ),
  },
  {
    icon: "email",
    href: "mailto:sufianmustafa0900@gmail.com",
    label: "Email",
    viewBox: "0 0 24 24",
    size: "18",
    isOutline: false,
    svg: (
      <path d="M1.5 3.5c-.83 0-1.5.67-1.5 1.5v10c0 .83.67 1.5 1.5 1.5h21c.83 0 1.5-.67 1.5-1.5v-10c0-.83-.67-1.5-1.5-1.5h-21zm0 2h21v2l-10.5 6.5-10.5-6.5v-2zm0 3.5l10.5 6.5 10.5-6.5v7h-21v-7z" />
    ),
  },
];

const AuthorBioCard = () => {
  return (
    <div className="my-12 w-full selection:bg-[#5271FF]/20 selection:text-[#3B5BDB] dark:selection:bg-[#5271FF]/30 dark:selection:text-white">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06)] transition-all duration-300 hover:shadow-[0_6px_24px_rgba(15,23,42,0.09)] dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        {/* Subtle Brand-Blue Ambient Glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 15%, rgba(82, 113, 255, 0.10) 0%, transparent 45%), radial-gradient(circle at 88% 85%, rgba(59, 91, 219, 0.08) 0%, transparent 45%)",
          }}
        />

        <div className="relative p-6 sm:p-8 md:p-10">
          <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:gap-8">
            {/* Author Image */}
            <div className="shrink-0">
              <Link href="/author/sufian-mustafa" className="group block">
                <div className="relative h-32 w-32 overflow-hidden rounded-2xl ring-2 ring-[#5271FF]/30 ring-offset-4 ring-offset-white transition-all duration-300 group-hover:scale-[1.03] group-hover:ring-[#5271FF] dark:ring-[#5271FF]/40 dark:ring-offset-[#111827] sm:h-40 sm:w-40 lg:h-36 lg:w-36 xl:h-40 xl:w-40">
                  <Image
                    src="/sufian-mustafa-founder-doitwithaitools.png"
                    alt="Sufian Mustafa — AI SEO Strategist & Founder of Do It With AI Tools"
                    fill
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 128px, (max-width: 1024px) 160px, 160px"
                  />
                </div>
              </Link>
            </div>

            {/* Author Info */}
            <div className="flex-1 text-center lg:text-left">
              {/* Name and Role Badges */}
              <div className="mb-4">
                <Link href="/author/sufian-mustafa" className="group inline-block">
                  <h3 className="mb-2 text-2xl font-bold tracking-[-0.02em] text-slate-900 transition-colors duration-200 group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#7E96FF] sm:text-3xl">
                    Sufian Mustafa
                  </h3>
                </Link>
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="inline-flex items-center rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-xs font-semibold text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
                    Founder &amp; AI SEO Strategist
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                    Technical SEO &amp; AEO/GEO
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                    Full-Stack Builder
                  </span>
                </div>
              </div>

              {/* Bio Description — Preserves Exact 4-Paragraph Cadence */}
              <div className="mb-6 max-w-3xl space-y-4">
                {/* 1. Introduction - Who */}
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                  <span className="font-semibold text-slate-900 dark:text-white">Sufian Mustafa</span> is an AI SEO strategist, full-stack builder, and the founder of{" "}
                  <Link
                    href="/"
                    className="font-semibold text-[#3B5BDB] underline decoration-[#3B5BDB]/35 underline-offset-4 transition-colors hover:decoration-[#3B5BDB] dark:text-[#7E96FF]"
                  >
                    Do It With AI Tools
                  </Link>
                  .
                </p>

                {/* 2 & 3. SEO Track Record & Engineering Advantage */}
                <div className="max-w-3xl space-y-4">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                    He specializes in topical authority, keyword clustering, and hands-on content optimization—having engineered{" "}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      100+ free browser SEO tools, 950+ tested prompts, and DoItWithAI Studio
                    </span>{" "}
                    from the ground up.
                  </p>

                  <p className="rounded-xl border border-[#5271FF]/20 bg-[#5271FF]/[0.05] px-4 py-3 text-sm leading-relaxed text-slate-700 dark:border-[#5271FF]/25 dark:bg-[#5271FF]/10 dark:text-slate-200 sm:text-base">
                    By pairing full-stack engineering (Next.js, TypeScript, JSON-LD structured data) with live Search Console testing, he builds deterministic SEO systems designed to rank on Google and earn citations across{" "}
                    <span className="font-semibold text-[#3B5BDB] dark:text-[#93A8FF]">
                      modern AI search (AEO/GEO)
                    </span>
                    .
                  </p>
                </div>

                {/* 4. Mission & Value */}
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                  <span className="font-semibold text-slate-900 dark:text-white">Mission:</span>{" "}
                  Help founders, marketers, and lean teams grow organic traffic faster using transparent, first-hand tested SEO workflows and brand-grounded content systems.
                </p>
              </div>

              {/* Social Links */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Connect with Sufian
                </p>
                <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
                  {SOCIAL_PROFILES.map((social) => (
                    <Link
                      key={social.icon}
                      href={social.href}
                      target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      aria-label={`Connect with Sufian on ${social.label}`}
                      className="group flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-600 transition-all duration-200 hover:border-[#5271FF] hover:bg-[#5271FF] hover:text-white dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#5271FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
                      title={social.label}
                    >
                      <svg
                        width={social.size}
                        height={social.size}
                        viewBox={social.viewBox}
                        fill="currentColor"
                        className="fill-current"
                        aria-hidden="true"
                      >
                        {social.svg}
                      </svg>
                    </Link>
                  ))}
                </div>
              </div>

              {/* CTA Button */}
              <div className="mt-6">
                <Link
                  href="/author/sufian-mustafa"
                  className="inline-flex items-center rounded-lg bg-[#3B5BDB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#364FC7] hover:shadow-md dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
                >
                  View Full Profile
                  <svg
                    className="ml-2 h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorBioCard;
