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
import { RealExportAndValueSection } from "@/features/writer-landing/v2/RealExportAndValueSection";
import { EditorialFloatingShowcase } from "@/features/writer-landing/v2/EditorialFloatingShowcase";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import s from "@/features/writer-landing/writer-landing.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/ai-content-writer";
const title = "AI SEO Content Writer for Google E-E-A-T & Human-Backed Authority | Do It With AI";
const description = "Draft E-E-A-T-ready SEO articles—not generic AI text. Built-in internal linking, authoritative external citations, native-language Author Prompts, and live E-E-A-T scoring free.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: pageUrl },
  openGraph: { title, description, url: pageUrl, type: "website", images: ["https://doitwithai.tools/ogimage.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["https://doitwithai.tools/ogimage.png"] },
};

const summary = "Do It With AI Content Writer naturally builds Google E-E-A-T into every automated draft—weaving contextual internal links from your sitemap, verified external links to authoritative sources, and SERP-grounded structure—then elevates your score even further when you connect your Brand DNA, Author Authority Profile, and native-language Human Edge directives.";

const faqs = [
  {
    question: "How does this writer support Google E-E-A-T and beat generic 1-click AI writers?",
    answer: "Even in automated mode, Studio follows core E-E-A-T best practices: contextual internal linking from your sitemap, verified external links to authoritative websites, and live SERP-grounded structure. Connecting your Brand DNA, Author Authority Profile, and optional native-language Author Prompt (in English, Hindi, Urdu, or any language) pushes your Experience, Expertise, Authoritativeness, and Trustworthiness score even higher.",
  },
  {
    question: "Can I try the AI Content Writer for free?",
    answer: "Yes. Sign in free with Google to turn any target keyword into a search-backed brief, outline, and full editable draft. You can also connect your website so Studio pulls your Brand DNA and sitemap URLs automatically.",
  },
  {
    question: "Can I write an article without connecting a website?",
    answer: "Yes. Quick Article starts with a neutral brand voice and works without a domain or sitemap. It suits a new blog, client draft, or one-off article. If you later connect a website, Studio uses its sitemap to suggest internal links and reference pages automatically.",
  },
  {
    question: "How does the Content Score & E-E-A-T scoring work?",
    answer: "Your 0–100 Content Score combines core SEO signals (structure, NLP topic terms, readability, metadata, internal/external links, and live grounding) with a universal 4-pillar E-E-A-T breakdown—Experience, Expertise, Authoritativeness, and Trustworthiness—including a flat Human-Reviewed checkmark when you actively polish the draft.",
  },
  {
    question: "How do I write for Google and AI search?",
    answer: "Start by answering the reader’s main question clearly. Build the rest of the article around verifiable sources, concrete examples, and scannable headings. Studio organizes that research and reviews the draft for both traditional SERPs and AI citation engines.",
  },
  {
    question: "How does Article AI help me revise a draft?",
    answer: "Select any passage and ask for a specific change—such as a sharper introduction, a concrete example, or a tighter explanation. Article AI uses your live draft and Brand DNA as context and shows an inline diff you can accept or reject.",
  },
  {
    question: "Can I export my article and repurpose it for other channels?",
    answer: "Yes. Export clean HTML, Markdown, DOCX, PDF, or Article JSON, download your 1200×630 Featured Banner PNG, or send via webhook. Use the built-in Social & Video Studio and Newsletter kit to repurpose every article across channels.",
  },
  {
    question: "Can I write in a language other than English?",
    answer: "Yes. Choose a draft language when you set up the article, and write your Author Prompt directives in whichever native language is easiest for you. Studio supports 50+ output languages including Spanish, French, German, Arabic, Urdu, Japanese, and Simplified Chinese, with native RTL support.",
  },
  {
    question: "Where does the writer save my work?",
    answer: "Studio saves drafts securely to your workspace so you can return across sessions, switch between multiple connected websites, or export portable backups anytime.",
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
        operatingSystem: "Web browser",
        offers: { "@type": "Offer", name: "Free AI Content Writer Studio", url: pageUrl, price: 0, priceCurrency: "USD" },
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
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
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
              <span className={s.heroBrandAccent}>Google E-E-A-T &amp; Real Authority</span>
            </h1>
            <p>
              Automatically weaves sitemap internal links, authoritative external citations, and live SERP structure—then elevates your score further with your Brand DNA, Author Profile, and native-language Human Edge directives.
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

        {/* 3. Editorial Spec & E-E-A-T Comparison */}
        <WhyNotAiChatSection summary={summary} />

        {/* 4. Live Engineering Terminal (Restored) */}
        <BackgroundEngineeringTerminal />

        {/* 5. Pipeline → 6. Score & Article AI → 7. Animated AI Photos & Infographics → 8. Search & AI Visibility → 9. Scale & Export */}
        <div className="space-y-12 sm:space-y-16">
          <AnimatedPipelineV2 />
          <ScoreReadabilityArticleAiSection />
          <VisualsAndBannerStudioSection />
          <SerpAndAiOverviewShowcase />
          <KeywordCalendarSection />
          <DistributionAndDoItAiSection />
          <GlobalLanguagesShowcase />
          <RealExportAndValueSection />
        </div>

        {/* 10. Infinite Discovery Marquee + Editorial Photo Persona Cards */}
        <EditorialFloatingShowcase />

        <section className={s.section} aria-labelledby="writer-faq">
          <h2 id="writer-faq">Frequently asked questions</h2>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {faqs.map(({ question, answer }) => (
              <details
                key={question}
                className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/45"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                  <span>{question}</span>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-[#4A6CF7] transition group-open:rotate-45 group-open:border-[#5271FF]/40 group-open:bg-[#5271FF]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-[#93B4FF]">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.closing} aria-labelledby="writer-start">
          <div>
            <h2 id="writer-start">Start with your next article topic</h2>
            <p>Combine automated internal/external E-E-A-T linking with your Author Profile and native-language directives to publish high-authority articles.</p>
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
