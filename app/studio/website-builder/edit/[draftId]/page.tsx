import type { Metadata } from "next";
import { TemplateDraftEditorV6 } from "@/features/website-builder/dashboard/TemplateDraftEditorV6";

export const metadata: Metadata = {
  title: "Template Editor | Website Builder Studio",
  robots: { index: false, follow: false },
};

export default async function StudioTemplateDraftEditorPage({
  params,
}: {
  params: Promise<{ draftId: string }> | { draftId: string };
}) {
  const resolved = await Promise.resolve(params);
  return <TemplateDraftEditorV6 draftId={resolved.draftId} />;
}
