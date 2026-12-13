import type { Metadata } from "next";
import StudioOverviewClient from "@/features/studio/StudioOverviewClient";

export const metadata: Metadata = {
  title: "Overview & Brand DNA",
  description: "Review your synced website profile, editorial voice, sitemap coverage, and overall SEO health.",
};

export default function StudioOverviewPage() {
  return <StudioOverviewClient />;
}
