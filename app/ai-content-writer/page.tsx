import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import FlagshipStudioSimulatorV2 from "@/features/writer-landing/v2/FlagshipStudioSimulatorV2";
import { WhyNotAiChatSection } from "@/features/writer-landing/v2/WhyNotAiChatSection";
import { BackgroundEngineeringTerminal } from "@/features/writer-landing/v2/BackgroundEngineeringTerminal";
import { AnimatedPipelineV2 } from "@/features/writer-landing/v2/AnimatedPipelineV2";
import { ScoreReadabilityArticleAiSection } from "@/features/writer-landing/v2/ScoreReadabilityArticleAiSection";
import { VisualsAndBannerStudioSection } from "@/features/writer-landing/v2/VisualsAndBannerStudioSection";
import { SerpAndAiOverviewShowcase } from "@/features/writer-landing/v2/SerpAndAiOverviewShowcase";
import { KeywordCalendarSection } from "@/features/writer-landing/v2/KeywordCalendarSection";
import { DistributionAndDoItAiSection } from "@/features/writer-landing/v2/DistributionAndDoItAiSection";
import { GlobalLanguagesShowcase } from "@/features/writer-landing/v2/GlobalLanguagesShowcase";
import { PromptVaultShowcaseSection } from "@/features/writer-landing/v2/PromptVaultShowcaseSection";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";
import {
  PortableExportsSection,
  WorkflowConsolidationSection,
} from "@/features/writer-landing/v2/RealExportAndValueSection";
import {
  AudiencePersonaCardsSection,
  SearchSurfacesMarqueeSection,
} from "@/features/writer-landing/v2/EditorialFloatingShowcase";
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

const summary =
  "Do It With AI Content Writer naturally builds Google E-E-A-T into every automated draft—weaving contextual internal links from your synced sitemap, Brand DNA voice, and Author Authority Profile on every plan, plus Live Google SERP competitor gap research and real-time authoritative citations on Pro and Agency.";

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
        dateModified: "2026-12-16",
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
  const promptSummary = getPromptShowcaseSummary("writer");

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

        {/* 3. Manual AI Chat vs. Connected Studio */}
        <WhyNotAiChatSection summary={summary} />

        {/* 4. Multi-Engine Search Discovery Marquee -> 5. Social Distribution -> Animated Showcases -> Deep Workflow -> Bottom 3 */}
        <div className="space-y-14 sm:space-y-20">
          {/* 4. Infinite Discovery Marquee */}
          <SearchSurfacesMarqueeSection />

          {/* 5. Social & Multi-Channel Distribution */}
          <DistributionAndDoItAiSection />

          {/* 6. Animated AI Photos & Infographics */}
          <VisualsAndBannerStudioSection />

          {/* 7. Animated 5-to-1 Workflow Consolidation */}
          <WorkflowConsolidationSection />

          {/* 8. Dual-Channel Google SERP & AI Overviews */}
          <SerpAndAiOverviewShowcase />

          {/* 9. Animated Automated Pipeline */}
          <AnimatedPipelineV2 />

          {/* 10. Live Engineering Terminal */}
          <BackgroundEngineeringTerminal />

          {/* 11. Content Score, Readability & Article AI */}
          <ScoreReadabilityArticleAiSection />

          {/* 12. Keyword Research & Editorial Calendar */}
          <KeywordCalendarSection />

          {/* 13. Global Languages Showcase */}
          <GlobalLanguagesShowcase />

          {/* 14. Dynamic Customizable Prompt Vault */}
          <PromptVaultShowcaseSection summary={promptSummary} />

          {/* 15. (3rd-to-Last) Portable Exports — Upgraded Design */}
          <PortableExportsSection />

          {/* 16. (2nd-to-Last) Built for Teams & Creators */}
          <AudiencePersonaCardsSection />
        </div>

        {/* 17. (Last) Balanced Row-Synced Smooth FAQ Accordion */}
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
