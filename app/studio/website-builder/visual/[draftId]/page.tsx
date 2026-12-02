import type { Metadata } from "next";
import { VisualDragDropStudioV6 } from "@/features/website-builder/dashboard/VisualDragDropStudioV6";

export const metadata: Metadata = {
  title: "Visual Drag & Drop Editor | Website Builder Studio",
  robots: { index: false, follow: false },
};

export default async function StudioVisualDraftEditorPage({
  params,
}: {
  params: Promise<{ draftId: string }> | { draftId: string };
}) {
  const resolved = await Promise.resolve(params);
  return <VisualDragDropStudioV6 draftId={resolved.draftId} />;
}
