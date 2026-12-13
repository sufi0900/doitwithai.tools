import type { Metadata } from "next";
import StudioTechnicalClient from "@/features/studio/StudioTechnicalClient";

export const metadata: Metadata = {
  title: "Technical SEO & Core Web Vitals",
  description: "Inspect Core Web Vitals, XML sitemaps, schema markup, and search/AI crawler accessibility.",
};

export default function StudioTechnicalSeoPage() {
  return <StudioTechnicalClient />;
}
