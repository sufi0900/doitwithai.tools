import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, Share2 } from "lucide-react";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import FlagshipStudioSimulatorV2 from "@/features/writer-landing/v2/FlagshipStudioSimulatorV2";
import { BrandAuthorityCtaSection } from "@/features/writer-landing/v2/BrandAuthorityCtaSection";
import { AuthorityProofEngineSection } from "@/features/writer-landing/v2/AuthorityProofEngineSection";
import { SerpCompetitorGapSection } from "@/features/writer-landing/v2/SerpCompetitorGapSection";
import { AnimatedPipelineV2 } from "@/features/writer-landing/v2/AnimatedPipelineV2";
import { ReadabilityHumanFlowSection } from "@/features/writer-landing/v2/ReadabilityHumanFlowSection";
import { ContentScoreCtrSection } from "@/features/writer-landing/v2/ContentScoreCtrSection";
import { ScoreReadabilityArticleAiSection } from "@/features/writer-landing/v2/ScoreReadabilityArticleAiSection";
import { VisualsAndBannerStudioSection } from "@/features/writer-landing/v2/VisualsAndBannerStudioSection";
import { GlobalLanguagesShowcase } from "@/features/writer-landing/v2/GlobalLanguagesShowcase";
import { PortableExportsSection } from "@/features/writer-landing/v2/RealExportAndValueSection";
import { WriterFaqSection } from "@/features/writer-landing/v2/WriterFaqSection";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import s from "@/features/writer-landing/writer-landing.module.css";

export const revalidate = 3600;

const origin = "https://doitwithai.tools";
const pageUrl = `${origin}/ai-content-writer`;
const title = "AI SEO Content Writer for Organic Growth & CTR | Do It With AI";
const description =
  "An authority-first AI content writer grounded in your Brand Knowledge Vault, 60-second expert interviews, real visual proof, and claim verification—built to rank across Google and AI search.";
const heroHeadline =
  "AI SEO Content Writer Built to Grow Your Business on Google & AI.";
const writerOgImage = `${origin}/api/og?${new URLSearchParams({
  v: "2027-01",
  category: "AI SEO Content Writer",
  title: "Authority-First AI Content Writer for Google & AI Search",
  subtitle:
    "Grounded in your Brand Knowledge Vault, 60-Sec Expert Interviews, Vision proof images & deterministic claim verification.",
  features:
    "Brand Knowledge Vault,60-Sec Expert Interview,Claim Verification,WordPress + 8 Socials",
  ctaText: "Start Writing Free",
}).toString()}`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "AI SEO Content Writer",
    "Authority-First AI Content Writer",
    "Brand Knowledge Vault RAG",
    "60-Second Expert Interview AI Writer",
    "Claim Verification AI Content Writer",
    "Information Gain Gap Matrix",
    "Vision AI Proof Images",
    "Automated Sitemap Internal Linking",
    "1-Click WordPress Gutenberg Publishing",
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
  alternates: {
    canonical: pageUrl,
    languages: {
      "en-US": pageUrl,
      "x-default": pageUrl,
    },
  },
  openGraph: {
    title,
    description,
    url: pageUrl,
    siteName: "Do It With AI",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: writerOgImage,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@doitwithaitools",
    creator: "@doitwithaitools",
    title,
    description,
    images: [writerOgImage],
  },
};

const faqs = [
  {
    question: "How does this AI content writer beat generic AI tools for real businesses?",
    answer:
      "Every plan grounds drafts in your connected website's Brand DNA, Brand Knowledge Vault, live XML sitemap internal links, built-in business CTAs, and 60-Second Expert Interview insights—eliminating generic filler and fabricated links. Pro and Agency plans add Live Google SERP competitor gap research, Vision AI proof images, and cross-studio vault sync.",
  },
  {
    question: "How does the Brand Knowledge Vault & Selective Hybrid RAG work without bloating prompts?",
    answer:
      "Upload PDFs, DOCX guides, reference URLs, YouTube transcripts, always-on editorial rules, and real proof screenshots once per website. Instead of dumping every file into the prompt, Selective Hybrid RAG (pgvector + Postgres full-text search) retrieves only the exact chunks matching each H2/H3 section while keeping unrelated files strictly excluded and isolated per domain.",
  },
  {
    question: "What is the 60-Second Expert Interview and do I have to fill it out every time?",
    answer:
      "Before drafting, Studio automatically generates keyword-specific practitioner questions so you can type or dictate (Voice-to-Text) real client results, opinions, or examples in under 60 seconds. It is completely optional, and you can also attach one-off per-article PDFs, URLs, or screenshots with a 1-click option to save them permanently to your Brand Vault.",
  },
  {
    question: "How does Studio verify statistics and handle my uploaded screenshots or charts?",
    answer:
      "Every generated draft runs through a deterministic exact-number Claim Verification Audit that cross-checks numeric claims against your Brand Knowledge Vault, Expert Interview answers, and live Research Ledger—flagging any unsourced stat as Needs Verification before you publish. On Pro and Agency plans, Vision AI reads your uploaded screenshots and charts and embeds each proof image at most once in the highest-relevance section.",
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
    question: "How do the Content Score, Readability, and Meta CTR checks work?",
    answer:
      "Your 0–100 Content Score evaluates search intent structure, NLP semantic entity coverage, readability grade, sentence cadence, pixel-validated Meta Title and Description widths, and verified internal links—updating live before you publish.",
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
    question: "Can I export my article and publish it across social channels?",
    answer:
      "Yes. Publish straight to WordPress with 1-Click WordPress Gutenberg Publishing (Draft or Live) including automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync, or export clean HTML, Markdown, DOCX, PDF, and Article JSON plus your 1200×630 PNG cover. Then repurpose inside Social & Video Studio and publish live in 1 click to 8 connected social accounts (Facebook, Instagram, Threads, LinkedIn, Pinterest, Bluesky, plus YouTube Shorts & TikTok MP4s on Pro and Agency).",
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
        creator: { "@id": `${origin}/#organization` },
        publisher: { "@id": `${origin}/#organization` },
        featureList: [
          "Per-Site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube, Brand Rules & Vision Proof Images)",
          "Selective Hybrid RAG (pgvector + Postgres FTS) for Zero-Bloat Section Grounding",
          "60-Second Voice-to-Text Expert Interview & Per-Article Proof Attachments",
          "Information Gain Gap Matrix & Deterministic Exact-Number Claim Verification Audit",
          "Single-Placement Vision AI Proof Image Auto-Embed (Pro & Agency)",
          "Brand-Aware Business Context, Automatic XML Sitemap Internal Linking & Built-In Business CTAs",
          "Live Google SERP Competitor Gap Analysis & NLP Entity Coverage (Pro & Agency)",
          "Built-In Readability Highlight Inspector, 0-100 Content Score & Pixel-Checked Meta CTR",
          "1-Click WordPress Gutenberg Publishing with Media Library & Yoast/Rank Math/AIOSEO Meta Sync",
          "Direct 1-Click Social Publishing to 8 Connected Platforms (Meta FB & IG, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts & TikTok)",
          "Inline Article AI Diff Editor, Custom Visual Studio & 50+ Publishing Languages with RTL Support",
        ],
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "49",
          priceCurrency: "USD",
          offerCount: 4,
          url: `${origin}/pricing`,
          offers: [
            {
              "@type": "Offer",
              name: "Free Plan",
              price: "0",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Starter Plan",
              price: "9",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Pro Plan",
              price: "19",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Agency Plan",
              price: "49",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
          ],
        },
      },
      {
        "@type": "WebPage",
        "@id": pageUrl + "#webpage",
        url: pageUrl,
        name: title,
        headline: heroHeadline,
        description,
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#organization` },
        publisher: { "@id": `${origin}/#organization` },
        mainEntity: { "@id": pageUrl + "#app" },
        hasPart: [{ "@id": pageUrl + "#faq" }],
        breadcrumb: { "@id": pageUrl + "#breadcrumbs" },
        inLanguage: "en-US",
        dateModified: "2026-12-30",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#writer-title", "#writer-description"],
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": pageUrl + "#breadcrumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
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
              AI SEO Content Writer Built to{" "}
              <span className={s.heroBrandAccent}>Grow Your Business on Google &amp; AI.</span>
            </h1>
            <p id="writer-description">
              Connect your website and Brand Knowledge Vault once, add 60 seconds of real human
              insight, and publish authority articles grounded in your own voice, real visual
              proof, and verified facts—ready to rank across Google and AI search.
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

        {/* 3–11. Writing-Focused Deep Dive Sections */}
        <div className="mt-16 space-y-14 sm:mt-20 sm:space-y-20">
          {/* 3. Brand DNA, Automatic Sitemap Links & Built-In Business CTAs */}
          <BrandAuthorityCtaSection />

          {/* 3b. Brand Knowledge Vault, 60-Second Expert Interview & Claim Verification */}
          <AuthorityProofEngineSection />

          {/* 4. Live Google SERP Competitor Analysis & NLP Entity Coverage */}
          <SerpCompetitorGapSection />

          {/* 5. 10-Stage Automated Writing Pipeline */}
          <AnimatedPipelineV2 />

          {/* 6. Built-In Readability Inspector & 1-Click Polish */}
          <ReadabilityHumanFlowSection />

          {/* 7. Live Animated Content Score, Pixel-Checked Meta CTR & Google AI Overview */}
          <ContentScoreCtrSection />

          {/* 8. Surgical Inline Article AI Diff Editor */}
          <ScoreReadabilityArticleAiSection />

          {/* 9. Animated AI Photos & Custom Infographics / Banners */}
          <VisualsAndBannerStudioSection />

          {/* 10. Global Languages & Native Author Prompts */}
          <GlobalLanguagesShowcase />

          {/* 11. Portable Exports & 1-Click WordPress Gutenberg */}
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
                Turn every published article into 10-channel social packs and email newsletters—and
                publish live in 1 click across 8 connected social accounts (including LinkedIn,
                Meta, Pinterest, Bluesky, YouTube Shorts &amp; TikTok).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/studio/social"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/30 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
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

        {/* 12. FAQs & Closing CTA */}
        <WriterFaqSection faqs={faqs} />

        <section className={s.closing} aria-labelledby="writer-start">
          <div>
            <h2 id="writer-start">Ready to publish authority articles built for your business?</h2>
            <p>
              Connect your website once to weave in live sitemap internal links, built-in business
              CTAs, and organic CTR-ready meta tags on every draft.
            </p>
          </div>
          <div className={s.closingActions}>
            <Link href={standaloneWriterUrl()} prefetch={false} className={s.primary}>
              Start Writing Free <ArrowRight size={17} />
            </Link>
            <Link href="/studio/onboarding" prefetch={false}>
              Connect your website <ArrowRight size={16} />
            </Link>
            <Link href="/digital-marketing-ai-glossary#compare-llm-agent" prefetch={false}>
              2027 SEO &amp; AI Glossary <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
