import type { Metadata } from "next";
import StudioOffPageClient from "@/features/studio/StudioOffPageClient";

export const metadata: Metadata = {
  title: "Off-Page SEO & Backlinks",
  description: "Plan linkable assets, uncover citation targets, and prepare outreach briefs for authority building.",
};

export default function StudioOffPageSeoPage() {
  return <StudioOffPageClient />;
}
