import HomePageCode from "./HomePageCode";
import { homepage } from "@/features/homepage/content";
import { homepageSchema } from "@/features/homepage/schema";

const origin = "https://doitwithai.tools";
const ogImage = `${origin}/api/og?${new URLSearchParams({
  variant: "homepage",
  v: "2027-01",
  title: homepage.headline,
  subtitle:
    "Connect your website once for Brand DNA, Knowledge Vault RAG, 60-Sec Expert Interviews, WordPress 1-Click & 8-Channel Direct Social Publishing.",
  category: "Authority-First AI SEO Studio · 2027",
  features:
    "Brand Knowledge Vault,Claim Verification Audit,WordPress + 8 Socials,100+ Free SEO Tools",
  ctaText: "Start Free in Studio",
}).toString()}`;

export const revalidate = 3600;

export const metadata = {
  metadataBase: new URL(origin),
  title: { absolute: homepage.title },
  description: homepage.description,
  keywords: [
    "AI SEO Studio",
    "AI Content Studio",
    "Authority-First Content",
    "Brand-Personalized AI Content",
    "Brand-Aware AI SEO",
    "Business SEO & Content Platform",
    "Organic CTR Optimization",
    "Built-In Conversion CTAs",
    "AEO and GEO Tools",
    "WordPress AI Content Publishing",
    "Do It With AI",
  ],
  applicationName: homepage.brand,
  authors: [{ name: "Sufian Mustafa", url: `${origin}/author/sufian-mustafa` }],
  creator: "Sufian Mustafa",
  publisher: homepage.brand,
  category: "Software & SEO",
  classification: "Brand-Aware AI SEO & Authority Content Platform for Businesses",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: `${origin}/`,
    languages: {
      "en-US": `${origin}/`,
      "x-default": `${origin}/`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "google-adsense-account": "ca-pub-1402360917878288",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: homepage.brand,
    url: `${origin}/`,
    title: homepage.title,
    description: homepage.description,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: `${homepage.brand} — ${homepage.headline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@doitwithaitools",
    creator: "@doitwithaitools",
    title: homepage.title,
    description: homepage.description,
    images: [ogImage],
  },
};

export default function Page() {
  const schema = JSON.stringify(homepageSchema()).replace(/</g, "\\u003c");
  return (
    <>
      <script
        id="homepage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <HomePageCode />
    </>
  );
}
