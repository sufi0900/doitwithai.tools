import type { Metadata } from "next";
import Script from "next/script";
import { PricingPageClient } from "@/features/pricing/PricingPageClient";

export const metadata: Metadata = {
  title: "Pricing | Do It With AI Studio — Free, Starter, Pro & Agency Plans",
  description:
    "Compare Do It With AI Studio plans: Free ($0/mo with 2 monthly articles), Starter ($9/mo), Pro ($19/mo with full Studio unlocked), and Agency ($49/mo for 15 sites).",
  alternates: { canonical: "https://doitwithai.tools/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" strategy="lazyOnload" />
      <PricingPageClient />
    </>
  );
}
