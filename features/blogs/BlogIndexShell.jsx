// Shared presentation shell for the combined blog index.
/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/no-unescaped-entities */
import React from 'react';
import Link from 'next/link';

export default function StaticBlogsPageShell({
  initialServerData,
  children,
  title = "AI-Powered Blog Hub",
  description = "Explore expert-led AI SEO insights and actionable guides designed for modern search. Master human-AI workflows for content creation, GEO, and AEO to scale your business and stay ahead of every emerging digital trend.",
  categoryCount,
}) {
  // Determine current count for display in Hero Section Stats Bar
  // This value is based on the initial server fetch, so it can be rendered instantly.
  const currentDisplayCount = initialServerData?.totalCount || 0;
  const isMainHub = title === "AI-Powered Blog Hub";

  return (
    // Adjusted background gradient to emphasize blue and indigo
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950/30">

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

        <div className="mb-6 sm:mb-8 flex justify-end">
          <div className="rounded-lg bg-white p-2 shadow-lg dark:bg-gray-800">
            {/* <PageCacheStatusButton /> */}
          </div>
        </div>

        {/* Hero Section - Fully Responsive */}
<section className="text-center mb-12 sm:mb-16 lg:mb-20">
  {/* Title with proper spacing and responsive text sizes */}
  <h1 className="mb-4 sm:mb-6 text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
    {/* First part with proper margin/spacing */}
    <span className="relative inline-block mr-2 sm:mr-3 md:mr-4">
      {isMainHub ? "AI-Powered" : title}
      {/* Responsive highlight bar */}
      <span className="absolute bottom-0 left-0 h-1 xs:h-1.5 sm:h-2 md:h-2.5 w-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"></span>
    </span>
    {isMainHub && <br className="block xs:hidden" />}
    {/* Second part with gradient text */}
    {isMainHub && <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Blog Hub</span>}
  </h1>
  
  {/* Shortened, SEO-optimized Description */}
  <p className="mx-auto max-w-2xl sm:max-w-3xl lg:max-w-4xl px-4 sm:px-6 text-sm xs:text-base sm:text-lg md:text-xl lg:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
    {description}
  </p>

  {/* Stats Bar - Fully Responsive Layout */}
  <div className="mt-6 sm:mt-8 md:mt-10 flex flex-col xs:flex-row flex-wrap justify-center items-center gap-4 sm:gap-6 md:gap-8 lg:gap-10">
    <div className="text-center min-w-[80px]">
      <div className="text-xl xs:text-2xl sm:text-3xl md:text-3xl font-bold text-blue-600 dark:text-blue-400">{currentDisplayCount}+</div>
      <div className="text-xs xs:text-sm text-gray-600 dark:text-gray-400 mt-1 uppercase tracking-wider font-medium">Articles</div>
    </div>
    <div className="text-center min-w-[80px]">
      <div className="text-xl xs:text-2xl sm:text-3xl md:text-3xl font-bold text-indigo-600 dark:text-indigo-400">{categoryCount ?? 4}</div>
      <div className="text-xs xs:text-sm text-gray-600 dark:text-gray-400 mt-1 uppercase tracking-wider font-medium">Categories</div>
    </div>
    <div className="text-center min-w-[80px]">
      <div className="text-xl xs:text-2xl sm:text-3xl md:text-3xl font-bold text-teal-600 dark:text-teal-400">Weekly</div>
      <div className="text-xs xs:text-sm text-gray-600 dark:text-gray-400 mt-1 uppercase tracking-wider font-medium">Updates</div>
    </div>
  </div>

  {/* Featured Reference Strip: 2027 Digital Marketing, SEO & AI Glossary */}
  <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center justify-between gap-3 rounded-2xl border border-[#5271FF]/25 bg-white/90 px-5 py-3.5 text-left shadow-sm sm:flex-row dark:border-[#5271FF]/35 dark:bg-slate-900/80">
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
        2027 Flagship Field Guide · Free 39-Page PDF
      </p>
      <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
        Digital Marketing, SEO &amp; AI Glossary: 369 Acronyms, System Maps &amp; Roadmap
      </p>
    </div>
    <Link
      href="/digital-marketing-ai-glossary"
      prefetch={false}
      className="inline-flex shrink-0 items-center rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#4361EE]"
    >
      Explore Glossary →
    </Link>
  </div>
</section>

        {/* The dynamic client component content will be rendered here */}
        {children}

      </div>
    </div>
  );
}
