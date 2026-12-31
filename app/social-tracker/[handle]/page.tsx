import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { createSupabasePublicClient } from "@/lib/supabase/server";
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

  // Load verified Content Authority (PCA + recent public ca_receipts) alongside Growth Ledger
  const publicSb = createSupabasePublicClient();
  let pcaSummary: {
    pca_score: number;
    is_provisional: boolean;
    verified_works_count: number;
    verified_hours_total: number;
    effort_streak_days: number;
  } | null = null;
  let recentReceipts: Array<{
    receipt_code: string;
    platform: string;
    title: string;
    ca_score: number;
    verification_tier: string;
    created_at: string;
  }> = [];

  if (publicSb) {
    const { data: pcaRow } = await publicSb
      .from("pca_profiles")
      .select("profile_id, pca_score, is_provisional, verified_works_count, verified_hours_total, effort_streak_days")
      .eq("handle", data.profile.handle)
      .eq("is_public", true)
      .maybeSingle();
    if (pcaRow) {
      pcaSummary = {
        pca_score: Number(pcaRow.pca_score ?? 62),
        is_provisional: Boolean(pcaRow.is_provisional),
        verified_works_count: Number(pcaRow.verified_works_count ?? 0),
        verified_hours_total: Number(pcaRow.verified_hours_total ?? 0),
        effort_streak_days: Number(pcaRow.effort_streak_days ?? 0),
      };
      if (pcaRow.profile_id) {
        const { data: rRows } = await publicSb
          .from("ca_receipts")
          .select("receipt_code, platform, title, ca_score, verification_tier, created_at")
          .eq("profile_id", pcaRow.profile_id)
          .eq("is_public", true)
          .order("created_at", { ascending: false })
          .limit(6);
        recentReceipts = (rRows || []) as typeof recentReceipts;
      }
    }
  }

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

        {/* Verified Content Authority (PCA) & Recent Tamper-Evident Receipts */}
        {pcaSummary && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#5271FF]" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Verified Content Authority (PCA {Math.round(pcaSummary.pca_score)}/100)
                  </h2>
                  {pcaSummary.is_provisional && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                      Provisional ({pcaSummary.verified_works_count}/5 works)
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {pcaSummary.verified_works_count} verified works · {pcaSummary.verified_hours_total.toFixed(1)} verified effort hours · {pcaSummary.effort_streak_days}-day active effort streak (Neutral V8.6 Rubric).
                </p>
              </div>
            </div>

            {recentReceipts.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {recentReceipts.map((r) => (
                  <Link
                    key={r.receipt_code}
                    href={`/ca/r/${r.receipt_code}`}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-[#5271FF] dark:border-white/[0.08] dark:bg-slate-900/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {r.platform.replace(/_/g, " ")}
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        CA {r.ca_score}/100
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-white">
                      {r.title}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {r.verification_tier} · {new Date(r.created_at).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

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
