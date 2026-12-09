import HomePageCode from "./HomePageCode";
import { homepage } from "@/features/homepage/content";
import { getHomepageData } from "@/features/homepage/data";
import { homepageSchema } from "@/features/homepage/schema";

const origin = "https://doitwithai.tools";
const ogImage = `${origin}/api/og?variant=homepage&title=${encodeURIComponent(homepage.headline)}`;

export const revalidate = 3600;

export const metadata = {
  metadataBase: new URL(origin),
  title: { absolute: homepage.title },
  description: homepage.description,
  keywords: [
    "AI Content Studio",
    "Authority Content",
    "AI SEO Studio",
    "E-E-A-T Content Writer",
    "Brand DNA",
    "SEO Audit Tools",
    "AI Search Optimization",
    "Do It With AI",
  ],
  applicationName: homepage.brand,
  authors: [{ name: "Sufian Mustafa", url: `${origin}/author/sufian-mustafa` }],
  creator: "Sufian Mustafa",
  publisher: homepage.brand,
  category: "Software & SEO",
  alternates: { canonical: `${origin}/` },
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
        alt: `${homepage.brand} — ${homepage.headline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homepage.title,
    description: homepage.description,
    images: [ogImage],
  },
};

export default async function Page() {
  const data = await getHomepageData();
  const schema = JSON.stringify(
    homepageSchema(data.articles, data.resources),
  ).replace(/</g, "\\u003c");
  return (
    <>
      <script
        id="homepage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <HomePageCode initialServerData={data} />
    </>
  );
}
