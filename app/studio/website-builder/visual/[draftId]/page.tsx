import type { Metadata } from "next";
import Link from "next/link";
import { ComposableStudioLoader } from "@/features/website-builder/composable/ComposableStudioLoader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visual Drag & Drop Studio | Website Builder",
  robots: { index: false, follow: false },
};

export default async function StudioVisualDraftEditorPage({
  params,
}: {
  params: Promise<{ draftId: string }> | { draftId: string };
}) {
  const resolved = await Promise.resolve(params);
  return (
    <div className="flex min-h-screen flex-col bg-[#0F1116]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#10141D] px-4 py-1.5 text-[11px] text-slate-300">
        <Link
          href="/studio/website-builder"
          className="font-semibold text-sky-400 hover:text-sky-300"
        >
          ← Back to My Websites
        </Link>
        <span className="font-mono text-[10px] text-slate-400">
          Visual Drag &amp; Drop Studio · Draft {resolved.draftId}
        </span>
      </div>
      <div className="min-h-0 flex-1">
        <ComposableStudioLoader projectId={resolved.draftId} />
      </div>
    </div>
  );
}
