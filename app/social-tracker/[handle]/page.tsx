import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { loadPublicTrackerProfileByHandle } from "@/lib/social-tracker/data.server";
import { PublicTrackerDashboard } from "@/features/social-tracker/PublicTrackerDashboard";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: { handle: string };
}): Promise<Metadata> {
  const data = await loadPublicTrackerProfileByHandle(params.handle);
  if (!data) {
    return {
      title: "Verified Authority Tracker Not Found | Do It With AI",
      robots: { index: false, follow: false },
    };
  }
  const title = `${data.profile.displayName} — Live Verified Social & SEO Growth Tracker (${data.profile.seasonYear})`;
  const description =
    data.profile.bio ||
    `Cryptographically verified ${data.profile.seasonYear} social media growth and organic authority ledger for ${data.profile.displayName}.`;
  const canonical = `https://doitwithai.tools/social-tracker/${data.profile.handle}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "profile",
    },
  };
}

export default async function PublicSocialTrackerPage({
  params,
}: {
  params: { handle: string };
}) {
  const data = await loadPublicTrackerProfileByHandle(params.handle);
  if (!data) notFound();

  const canonical = `https://doitwithai.tools/social-tracker/${data.profile.handle}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${canonical}#profile`,
        url: canonical,
        name: `${data.profile.displayName} — Verified Growth Tracker (${data.profile.seasonYear})`,
        dateModified: data.profile.updatedAt,
        mainEntity: {
          "@type": "Person",
          name: data.profile.displayName,
          url: data.profile.websiteUrl || canonical,
          sameAs: data.accounts.map((a) => a.profileUrl).filter(Boolean),
        },
      },
      {
        "@type": "Dataset",
        "@id": `${canonical}#dataset`,
        name: `${data.profile.displayName} ${data.profile.seasonYear} Multi-Platform Social Authority Ledger`,
        description:
          "Append-only SHA-256 hash-chained time-series dataset tracking multi-platform organic social media and search performance.",
        url: canonical,
        distribution: [
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: `https://doitwithai.tools/api/social-tracker/${data.profile.handle}/ledger.json`,
          },
          {
            "@type": "DataDownload",
            encodingFormat: "text/csv",
            contentUrl: `https://doitwithai.tools/api/social-tracker/${data.profile.handle}/ledger.csv`,
          },
        ],
      },
      ...(data.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: data.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pt-24 pb-20 dark:bg-[#14171D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/social-media-marketing"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft size={13} />
            <span>Social Media Marketing 2027 Hub</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            {data.profile.waybackBaselineUrl && (
              <a
                href={data.profile.waybackBaselineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
              >
                <ShieldCheck size={12} />
                <span>Wayback Day-0 Archive</span>
                <ExternalLink size={10} />
              </a>
            )}
            {data.profile.websiteUrl && (
              <a
                href={data.profile.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
              >
                <span>{data.profile.websiteUrl.replace(/^https?:\/\//, "")}</span>
                <ExternalLink size={10} />
              </a>
            )}
          </div>
        </div>

        <PublicTrackerDashboard data={data} />

        {data.profile.founderStory && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24]">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              About This {data.profile.seasonYear} Authority Experiment
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {data.profile.founderStory}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
