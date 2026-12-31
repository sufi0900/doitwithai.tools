import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { createSupabasePublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface ReceiptRow {
  receipt_code: string;
  user_id: string;
  platform: string;
  content_format: string;
  title: string;
  source_url: string | null;
  content_hash: string;
  verification_mode: string;
  verification_tier: string;
  ca_score: number;
  score_breakdown: Record<string, number>;
  effort_summary: {
    humanWords?: number;
    substantiveTurns?: number;
    activeResearchMins?: number;
    activeWritingMins?: number;
    editDeltaPct?: number;
    publishedWords?: number;
    proofBullets?: string[];
    antiSlopFlags?: string[];
    antiGamingFlags?: string[];
    eslFairnessGuardApplied?: boolean;
  };
  tamper_status: string;
  is_public: boolean;
  created_at: string;
}

async function fetchPublicReceipt(code: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data: receipt } = await supabase
    .from("ca_receipts")
    .select("*")
    .eq("receipt_code", code)
    .eq("is_public", true)
    .maybeSingle();

  if (!receipt) return null;

  const { data: pca } = await supabase
    .from("pca_profiles")
    .select("handle, pca_score, is_provisional, verified_works_count, verified_hours_total")
    .eq("user_id", receipt.user_id)
    .eq("is_public", true)
    .maybeSingle();

  return { receipt: receipt as ReceiptRow, pca };
}

export async function generateMetadata({
  params,
}: {
  params: { code: string };
}): Promise<Metadata> {
  const { code } = params;
  const found = await fetchPublicReceipt(code);
  if (!found) {
    return { title: "Content Authority Receipt Not Found | Do It With AI" };
  }
  const { receipt } = found;
  return {
    title: `CA ${receipt.ca_score}/100 · ${receipt.title} | Verified Content Authority Receipt`,
    description: `Tamper-evident Content Authority Receipt (${receipt.verification_tier}) for ${receipt.title} on ${receipt.platform}.`,
    alternates: { canonical: `https://doitwithai.tools/ca/r/${receipt.receipt_code}` },
  };
}

export default async function PublicCaReceiptPage({
  params,
}: {
  params: { code: string };
}) {
  const { code } = params;
  const found = await fetchPublicReceipt(code);
  if (!found) notFound();

  const { receipt, pca } = found;
  const b = receipt.score_breakdown || {};
  const e = receipt.effort_summary || {};
  const totalMins =
    Math.round(((e.activeResearchMins || 0) + (e.activeWritingMins || 0)) * 10) / 10;

  const pillars = [
    { label: "Verifiable Proof & Evidence", val: b.evidence ?? 0, max: b.evidenceMax ?? 25 },
    { label: "Original Media & Visual Proof", val: b.media ?? 0, max: b.mediaMax ?? 20 },
    { label: "Originality & Information Gain", val: b.originality ?? 0, max: b.originalityMax ?? 20 },
    { label: "Verified Human Process", val: b.process ?? 0, max: b.processMax ?? 20 },
    { label: "Author Identity & Alignment", val: b.author ?? 0, max: b.authorMax ?? 15 },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: receipt.title,
    url: receipt.source_url || `https://doitwithai.tools/ca/r/${receipt.receipt_code}`,
    datePublished: receipt.created_at,
    identifier: receipt.receipt_code,
    additionalProperty: [
      { "@type": "PropertyValue", name: "Content Authority Score", value: `${receipt.ca_score}/100` },
      { "@type": "PropertyValue", name: "Verification Tier", value: receipt.verification_tier },
      { "@type": "PropertyValue", name: "SHA-256 Content Hash", value: receipt.content_hash },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Top 3-Second Trust Banner */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/[0.1] dark:bg-[#0D1526] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={14} />
              <span>
                {receipt.tamper_status === "verified"
                  ? "Tamper-Check Verified · SHA-256 Sealed"
                  : "Modified After Verification"}
              </span>
            </span>
            <span className="font-mono text-xs text-slate-500">
              Receipt ID: {receipt.receipt_code}
            </span>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <span className="inline-block rounded-md border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
                {receipt.platform.replace(/_/g, " ")} · {receipt.verification_tier}
              </span>
              <h1 className="text-2xl font-black leading-tight text-slate-900 dark:text-white">
                {receipt.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verified on {new Date(receipt.created_at).toUTCString()}
                {e.eslFairnessGuardApplied ? " · Stanford HAI ESL Fairness Guard Active" : ""}
              </p>
              {receipt.source_url && (
                <a
                  href={receipt.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5271FF] hover:underline"
                >
                  <span>Inspect Published Destination</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-6 py-4 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
                Content Authority
              </span>
              <span className="mt-1 text-4xl font-black text-slate-900 dark:text-white">
                {receipt.ca_score}
                <span className="text-base font-semibold text-slate-500">/100</span>
              </span>
            </div>
          </div>

          {/* Verified Effort Bar */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-center sm:grid-cols-4 dark:border-white/[0.08] dark:bg-slate-900/60">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Active Effort
              </p>
              <p className="mt-1 text-base font-black text-slate-900 dark:text-white">
                {totalMins} mins
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Human Input
              </p>
              <p className="mt-1 text-base font-black text-slate-900 dark:text-white">
                {(e.humanWords ?? 0).toLocaleString()} words
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Substantive Turns
              </p>
              <p className="mt-1 text-base font-black text-slate-900 dark:text-white">
                {e.substantiveTurns ?? 0}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Voice Edit Delta
              </p>
              <p className="mt-1 text-base font-black text-slate-900 dark:text-white">
                {e.editDeltaPct ?? 0}%
              </p>
            </div>
          </div>
        </div>

        {/* 5-Pillar Transparent Score Breakdown */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/[0.1] dark:bg-[#0D1526]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Transparent 100-Point V8.6 Rubric Breakdown
          </h2>
          <div className="mt-4 space-y-3">
            {pillars.map((p) => {
              const pct = Math.min(100, Math.round((p.val / Math.max(1, p.max)) * 100));
              return (
                <div key={p.label}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">{p.label}</span>
                    <span className="tabular-nums text-slate-900 dark:text-white">
                      {p.val} / {p.max}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#5271FF]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {((b.polishDeduction ?? 0) > 0 || (b.gamingPenalty ?? 0) > 0) && (
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-rose-600 dark:text-rose-400">
              {(b.polishDeduction ?? 0) > 0 && (
                <span>AI-Slop / Polish Deduction: −{b.polishDeduction} pts</span>
              )}
              {(b.gamingPenalty ?? 0) > 0 && (
                <span>Anti-Gaming Penalty: −{b.gamingPenalty} pts</span>
              )}
            </div>
          )}

          {e.proofBullets && e.proofBullets.length > 0 && (
            <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Observable Proof Trail (Private Transcripts Never Exposed)
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {e.proofBullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Creator PCA Anchor & Cryptographic Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs dark:border-white/[0.1] dark:bg-[#0D1526]">
          <div>
            {pca?.handle ? (
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Creator Profile:{" "}
                <Link
                  href={`/social-tracker/${pca.handle}`}
                  className="text-[#5271FF] hover:underline"
                >
                  @{pca.handle}
                </Link>{" "}
                · PCA {Math.round(Number(pca.pca_score))}/100 ({pca.verified_works_count} Verified Works)
              </p>
            ) : (
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Verified via Do It With AI Neutral Content Authority Engine (V8.6)
              </p>
            )}
            <p className="mt-1 font-mono text-[10px] text-slate-500">
              SHA-256 Digest: {receipt.content_hash}
            </p>
          </div>
          <Link
            href="/studio/growth"
            className="rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#415ce0]"
          >
            Verify Your Own Content Free
          </Link>
        </div>
      </div>
    </main>
  );
}
