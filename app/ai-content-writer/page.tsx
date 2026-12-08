import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import FlagshipStudioSimulatorV2 from "@/features/writer-landing/v2/FlagshipStudioSimulatorV2";
import { WhyNotAiChatSection } from "@/features/writer-landing/v2/WhyNotAiChatSection";
import { SerpAndAiOverviewShowcase } from "@/features/writer-landing/v2/SerpAndAiOverviewShowcase";
import { EditorialFloatingShowcase } from "@/features/writer-landing/v2/EditorialFloatingShowcase";
import { BackgroundEngineeringTerminal } from "@/features/writer-landing/v2/BackgroundEngineeringTerminal";
import { AnimatedPipelineV2 } from "@/features/writer-landing/v2/AnimatedPipelineV2";
import { ScoreReadabilityArticleAiSection } from "@/features/writer-landing/v2/ScoreReadabilityArticleAiSection";
import { VisualsAndBannerStudioSection } from "@/features/writer-landing/v2/VisualsAndBannerStudioSection";
import { KeywordCalendarSection } from "@/features/writer-landing/v2/KeywordCalendarSection";
import { DistributionAndDoItAiSection } from "@/features/writer-landing/v2/DistributionAndDoItAiSection";
import { GlobalLanguagesShowcase } from "@/features/writer-landing/v2/GlobalLanguagesShowcase";
import { RealExportAndValueSection } from "@/features/writer-landing/v2/RealExportAndValueSection";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import s from "@/features/writer-landing/writer-landing.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/ai-content-writer";
const title = "AI Content Writer for SEO & AI Search | Do It With AI Tools";
const description = "Start with a free search brief and outline. Draft, edit, and export SEO articles with live scoring, Article AI, and inline infographics.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: pageUrl },
  openGraph: { title, description, url: pageUrl, type: "website", images: ["https://doitwithai.tools/ogimage.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["https://doitwithai.tools/ogimage.png"] },
};

const summary = "Do It With AI Content Writer turns a target keyword into a search-backed brief, structured outline, and long-form draft—grounded in your website sitemap, Brand DNA, live NLP scoring, and inline infographics.";

const faqs = [
  {
    question: "Can I try the AI Content Writer for free?",
    answer: "Yes. Sign in free with Google to turn any target keyword into a search-backed brief, outline, and full editable draft. You can also connect your website so Studio pulls your Brand DNA and sitemap URLs automatically.",
  },
  {
    question: "Can I write an article without connecting a website?",
    answer: "Yes. Quick Article starts with a neutral brand voice and works without a domain or sitemap. It suits a new blog, client draft, or one-off article. If you later connect a website, Studio uses its sitemap to suggest internal links and reference pages automatically.",
  },
  {
    question: "How does the Content Score work?",
    answer: "Content Score summarizes checks on draft structure, topic terms, readability, metadata, links, and supporting evidence. The Terms list shows where each phrase came from and highlights exact matches in the editor so you can see which edits actually improve the draft.",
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
    answer: "Yes. Choose a draft language when you set up the article. Studio supports 50+ languages including Spanish, French, German, Arabic, Urdu, Japanese, and Simplified Chinese, with native RTL support.",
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
      <section className={s.hero} aria-labelledby="writer-title">
        <div className={s.container}>
          <nav aria-label="Breadcrumb" className={s.breadcrumb}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">AI Content Writer</span>
          </nav>
          <div className={s.heroBody}>
            <h1 id="writer-title">
              AI Content Writer Built to Rank on{" "}
              <span className={s.heroBrandAccent}>Google &amp; AI Search</span>
            </h1>
            <p>
              Research live SERPs, write in your Brand DNA, score NLP coverage in real time, and generate inline infographics from one Studio.
            </p>
            <WriterHeroActions />
          </div>
        </div>
      </section>

      <div className={s.container}>
        <div className="relative z-10 -mt-10 sm:-mt-12">
          <FlagshipStudioSimulatorV2 />
        </div>

        <WhyNotAiChatSection summary={summary} />

        <SerpAndAiOverviewShowcase />

        <EditorialFloatingShowcase />

        <BackgroundEngineeringTerminal />

        <div className="space-y-12 sm:space-y-16">
          <AnimatedPipelineV2 />
          <ScoreReadabilityArticleAiSection />
          <VisualsAndBannerStudioSection />
          <KeywordCalendarSection />
          <DistributionAndDoItAiSection />
          <GlobalLanguagesShowcase />
          <RealExportAndValueSection />
        </div>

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
            <p>Research live search intent, write in your brand voice, and export ready-to-publish assets.</p>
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
