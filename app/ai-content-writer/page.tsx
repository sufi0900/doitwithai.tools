import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, Share2 } from "lucide-react";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import FlagshipStudioSimulatorV2 from "@/features/writer-landing/v2/FlagshipStudioSimulatorV2";
import { BackgroundEngineeringTerminal } from "@/features/writer-landing/v2/BackgroundEngineeringTerminal";
import { AnimatedPipelineV2 } from "@/features/writer-landing/v2/AnimatedPipelineV2";
import { ScoreReadabilityArticleAiSection } from "@/features/writer-landing/v2/ScoreReadabilityArticleAiSection";
import { VisualsAndBannerStudioSection } from "@/features/writer-landing/v2/VisualsAndBannerStudioSection";
import { GlobalLanguagesShowcase } from "@/features/writer-landing/v2/GlobalLanguagesShowcase";
import { PortableExportsSection } from "@/features/writer-landing/v2/RealExportAndValueSection";
import { WriterFaqSection } from "@/features/writer-landing/v2/WriterFaqSection";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import s from "@/features/writer-landing/writer-landing.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/ai-content-writer";
const title = "AI SEO Content Writer for Google E-E-A-T & AI Search Visibility | Do It With AI";
const description =
  "Draft E-E-A-T-ready SEO articles—not generic AI text. Built-in internal linking, authoritative external citations, 1-Click WordPress Gutenberg Publishing with Media Library uploads & Yoast/Rank Math/AIOSEO meta sync, native-language Author Prompts, and live E-E-A-T scoring free.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "AI SEO Content Writer",
    "Google E-E-A-T Content Writer",
    "1-Click WordPress Gutenberg Publishing",
    "AI Search Visibility",
    "AEO Content Optimization",
    "GEO AI Writing Tool",
    "Automated Internal Linking",
    "Do It With AI Studio",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: ["https://doitwithai.tools/ogimage.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
  },
};

const faqs = [
  {
    question: "How does this writer support Google E-E-A-T and beat generic AI tools?",
    answer:
      "Every plan grounds drafts in your connected Brand DNA, live XML sitemap internal links, Author Authority Profile, and native-language Human Edge directives—eliminating generic filler and fabricated links. Pro and Agency plans add Live Google SERP & Real-Time Web Research for live competitor H2 benchmarks and up-to-date authoritative citations.",
  },
  {
    question: "Can I try the AI Content Writer for free?",
    answer:
      "Yes. Sign in free with Google to generate 2 full SEO articles per month (up to 2,400 words total) with Brand DNA, automatic sitemap internal linking, 1-click WordPress Gutenberg publishing, and Google Search Console sync. Upgrade to Pro or Agency anytime to unlock Live Google SERP & real-time competitor research.",
  },
  {
    question: "Can I write an article without connecting a website?",
    answer:
      "Yes. Quick Article starts with a clean, neutral editorial voice and works without connecting a domain or sitemap. It is ideal for new blogs, client drafts, or one-off guides, and you can connect a site later to unlock automatic internal linking.",
  },
  {
    question: "How does the Content Score & E-E-A-T scoring work?",
    answer:
      "Your 0–100 Content Score blends core SEO signals—structure, NLP topic coverage, readability, metadata, and verified links—with a 4-pillar E-E-A-T audit covering Experience, Expertise, Authoritativeness, Trustworthiness, and Human-Reviewed status.",
  },
  {
    question: "How do I write for Google Search and AI Overviews?",
    answer:
      "Lead every major section with a clear, direct answer supported by verifiable sources, concrete examples, and scannable headings. Studio structures your research automatically and audits every draft for both classic Google SERPs and AI citation engines.",
  },
  {
    question: "How does Article AI help me revise a draft?",
    answer:
      "Highlight any sentence or section and request a targeted edit—such as a sharper hook, real example, or tighter explanation. Article AI reads your live draft and Brand DNA, then presents a clean inline diff you can accept or reject in one click.",
  },
  {
    question: "Can I generate AI photos and custom infographics inside the editor?",
    answer:
      "Yes. Generate bespoke 1152×640 editorial photography directly inside any article section, or open the built-in Infographic & Banner Studio to create editable vector SVGs and 1200×630 Google Discover covers complete with auto-scored WCAG alt text.",
  },
  {
    question: "Can I export my article and repurpose it for other channels?",
    answer:
      "Yes. Publish straight to WordPress with 1-Click WordPress Gutenberg Publishing (Draft or Live) including automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync, or export clean HTML, Markdown, DOCX, PDF, and Article JSON plus your 1200×630 PNG cover. Then open Social & Video Studio and the Newsletter kit to turn every post into multi-channel campaigns.",
  },
  {
    question: "Can I write in a language other than English?",
    answer:
      "Yes. Choose any target publishing language during setup and write your Author Prompt directives in whichever native language feels most natural. Studio supports 50+ languages—including Spanish, French, Arabic, Urdu, and Japanese—with full RTL support.",
  },
  {
    question: "Where does the writer save my drafts and brand settings?",
    answer:
      "Studio saves every draft, Brand DNA profile, author bio, and synced sitemap securely inside your workspace. You can return across sessions, switch cleanly between multiple client domains, or export portable backups in any format whenever needed.",
  },
];

function WriterSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": pageUrl + "#app",
        name: "Do It With AI Content Writer",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "AI SEO Content Writing Software",
        operatingSystem: "Web browser",
        featureList: [
          "Live XML Sitemap Internal Linking",
          "Live Google SERP, Competitor Gap Analysis & Real-Time Citations (Pro & Agency)",
          "1-Click WordPress Gutenberg Publishing with Media Library & Yoast/Rank Math/AIOSEO Meta Sync",
          "4-Pillar Google E-E-A-T & AEO Live Scoring",
          "Brand DNA & Native-Language Author Prompts",
          "Inline Article AI Diff Editor & Custom Visual Studio",
          "50+ Publishing Languages with RTL Support",
        ],
        offers: {
          "@type": "Offer",
          name: "Free AI Content Writer Studio",
          url: pageUrl,
          price: 0,
          priceCurrency: "USD",
        },
      },
      {
        "@type": "WebPage",
        "@id": pageUrl + "#webpage",
        url: pageUrl,
        name: title,
        description,
        isPartOf: { "@id": "https://doitwithai.tools/#website" },
        breadcrumb: { "@id": pageUrl + "#breadcrumbs" },
        inLanguage: "en-US",
        dateModified: "2026-12-20",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#writer-title"],
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": pageUrl + "#breadcrumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools/" },
          { "@type": "ListItem", position: 2, name: "AI Content Writer", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": pageUrl + "#faq",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}

export default function AiContentWriterPage() {
  return (
    <div className={s.page}>
      <WriterSchema />
      {/* 1. Hero */}
      <section className={s.hero} aria-labelledby="writer-title">
        <div className={s.container}>
          <nav aria-label="Breadcrumb" className={s.breadcrumb}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">AI Content Writer</span>
          </nav>
          <div className={s.heroBody}>
            <h1 id="writer-title">
              AI Content Writer Built for{" "}
              <span className={s.heroBrandAccent}>Google E-E-A-T &amp; AI Search Visibility</span>
            </h1>
            <p>
              Automatically weaves synced sitemap internal links, Brand DNA voice, and 4-pillar
              E-E-A-T structure on every plan—and unlocks Live Google SERP competitor gap research
              and real-time authoritative citations on Pro &amp; Agency.
            </p>
            <WriterHeroActions />
          </div>
        </div>
      </section>

      <div className={s.container}>
        {/* 2. Interactive Product Simulator */}
        <div className="relative z-10 -mt-10 sm:-mt-12">
          <FlagshipStudioSimulatorV2 />
        </div>

        {/* 3. Writing-Focused Deep Dive Sections */}
        <div className="mt-16 space-y-14 sm:mt-20 sm:space-y-20">
          {/* Animated AI Photos & Infographics */}
          <VisualsAndBannerStudioSection />

          {/* 10-Stage Automated Writing Pipeline */}
          <AnimatedPipelineV2 />

          {/* Live Engineering Terminal */}
          <BackgroundEngineeringTerminal />

          {/* Content Score, Readability & Article AI Inline Chat */}
          <ScoreReadabilityArticleAiSection />

          {/* Global Languages Showcase */}
          <GlobalLanguagesShowcase />

          {/* Portable Exports & 1-Click WordPress Gutenberg */}
          <PortableExportsSection />

          {/* Lightweight 1-Row After-Publishing Studio Bridge */}
          <section
            aria-label="After publishing in Do It With AI Studio"
            className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:px-6 dark:border-slate-800 dark:bg-[#0F172A]/90"
          >
            <div>
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
                After Publishing · Connected Studio
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                Turn every published article into 10-channel social packs and brand-matched email
                newsletters inside your Studio workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/studio/social"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Social &amp; Video Hub</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/studio/email"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#5271FF]/60 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200 dark:hover:border-[#6E8BFF]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Email Newsletters</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* Balanced Row-Synced Smooth FAQ Accordion */}
        <WriterFaqSection faqs={faqs} />

        <section className={s.closing} aria-labelledby="writer-start">
          <div>
            <h2 id="writer-start">Start with your next article topic</h2>
            <p>
              Combine automated internal/external E-E-A-T linking with your Author Profile and
              native-language directives to publish high-authority articles.
            </p>
          </div>
          <div className={s.closingActions}>
            <Link href={standaloneWriterUrl()} prefetch={false} className={s.primary}>
              Start Writing Free <ArrowRight size={17} />
            </Link>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect your website <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
