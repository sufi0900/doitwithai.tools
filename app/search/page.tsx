import { Suspense } from "react";
import type { Metadata } from "next";
import SearchPageClient from "./SearchPageClient";

export const metadata: Metadata = {
  title: "Search Tools, Studio, Articles & Free Resources | Do It With AI Tools",
  description:
    "Search across 100+ AI & SEO tools, Do It With AI Studio workbenches, SEO/AEO/GEO guides, prompt packs, and free downloadable AI resources.",
  alternates: {
    canonical: "https://doitwithai.tools/search",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-6 h-14 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60"
              />
            ))}
          </div>
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
