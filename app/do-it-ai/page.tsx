import type { Metadata } from "next";
import { Suspense } from "react";
import DoItAiDashboardClient from "@/features/do-it-ai/DoItAiDashboardClient";

const pageUrl = "https://doitwithai.tools/do-it-ai";
const title =
  "Do It AI — Unified AI SEO, Content & 100+ Tool Workspace | Do It With AI";
const description =
  "Don't just chat with AI—Do It With AI. Run 100+ specialized SEO, AEO/GEO, content, and visual tools in one unified command workspace and download portable browser tools.";
const doItAiOgImage = `https://doitwithai.tools/api/og?${new URLSearchParams({
  v: "2027-01",
  category: "Do It AI Command Workspace",
  title: "Unified AI SEO, Content & 100+ Tool Workspace",
  subtitle:
    "Run live SEO audits, schema checks, content workflows, and portable browser utilities from one workspace.",
  features:
    "100+ SEO Utilities,AEO & GEO Ready,Live URL Checks,Portable .ZIP Packs",
  ctaText: "Launch Do It AI",
}).toString()}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: [
      {
        url: doItAiOgImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [doItAiOgImage],
  },
};

export default function DoItAiPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Do It AI — Unified Tool & Knowledge Workspace",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Do It AI", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
    ],
  };

  return (
    <div className="doit-ai-workspace h-full w-full overflow-hidden bg-[#060B19] text-white">
      <style>{`
        @keyframes doitAiPageSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .doit-ai-workspace .animate-spin {
          flex-shrink: 0 !important;
          animation: doitAiPageSpin 0.85s linear infinite !important;
          will-change: transform;
        }
      `}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center bg-[#060B19] text-sm font-bold text-slate-300">
            Loading Do It AI Workspace...
          </div>
        }
      >
        <DoItAiDashboardClient />
      </Suspense>
    </div>
  );
}
