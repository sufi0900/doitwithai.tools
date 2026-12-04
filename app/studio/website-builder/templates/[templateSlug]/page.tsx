import type { Metadata } from "next";
import { TemplateLivePreviewV6 } from "@/features/website-builder/dashboard/TemplateLivePreviewV6";

export const metadata: Metadata = {
  title: "Live Template Preview | Website Builder Studio",
  robots: { index: false, follow: false },
};

export default async function StudioTemplatePreviewPage({
  params,
}: {
  params: Promise<{ templateSlug: string }> | { templateSlug: string };
}) {
  const resolved = await Promise.resolve(params);
  return <TemplateLivePreviewV6 templateSlug={resolved.templateSlug} />;
}
