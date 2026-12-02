import type { Metadata } from "next";
import { TemplateGalleryV6 } from "@/features/website-builder/dashboard/TemplateGalleryV6";

export const metadata: Metadata = {
  title: "Curated Templates | Website Builder Studio",
  robots: { index: false, follow: false },
};

export default function StudioWebsiteTemplatesPage() {
  return <TemplateGalleryV6 />;
}
