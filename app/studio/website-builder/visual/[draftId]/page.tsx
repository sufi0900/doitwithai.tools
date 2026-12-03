import type { Metadata } from "next";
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
    <div
      data-testid="v6-visual-fullscreen-shell"
      className="fixed inset-0 z-[100] flex flex-col bg-[#0F1116]"
    >
      <ComposableStudioLoader projectId={resolved.draftId} />
    </div>
  );
}
