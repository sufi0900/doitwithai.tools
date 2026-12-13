import type { Metadata } from "next";
import StudioKeywordsClient from "@/features/studio/StudioKeywordsClient";

export const metadata: Metadata = {
  title: "Keyword Research & Topic Clusters",
  description: "Discover net-new keyword opportunities, classify search intent, and build cannibalization-free topic clusters.",
};

export default function StudioKeywordsPage() {
  return <StudioKeywordsClient />;
}
