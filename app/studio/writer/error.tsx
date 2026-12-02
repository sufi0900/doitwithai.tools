"use client";

import { useEffect } from "react";
import { claimWriterAssetReload } from "@/features/writer-workspace/refresh-recovery";

export default function WriterError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    try {
      if (claimWriterAssetReload(error, window.sessionStorage)) window.location.reload();
    } catch {
      // Storage can be unavailable in a private window or restrictive browser.
    }
  }, [error]);

  return (
    <section className="mx-auto mt-12 max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-white/15 dark:bg-[#14171D] dark:text-slate-100">
      <h1 className="text-xl font-semibold">Writer couldn’t open this view</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">Try opening the editor again, or return to your articles.</p>
      <div className="flex flex-wrap gap-2 text-sm">
        <button type="button" onClick={reset} className="rounded-lg bg-[#3B54DA] px-4 py-2 font-semibold text-white">Try again</button>
        <a href="/studio/writer?mode=articles" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold dark:border-white/20">Back to articles</a>
      </div>
    </section>
  );
}
