import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ScoreAndFixSection from "@/features/writer-landing/ScoreAndFixSection";
import FinishedPageAnatomySection from "@/features/writer-landing/FinishedPageAnatomySection";
import WriterResources from "@/features/writer-landing/WriterResources";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import { PlatformTrustStrip } from "@/features/writer-landing/v2/PlatformTrustStrip";
import { FlagshipStudioSimulatorV2 } from "@/features/writer-landing/v2/FlagshipStudioSimulatorV2";
import { AnimatedPipelineV2 } from "@/features/writer-landing/v2/AnimatedPipelineV2";
import { CitationBenchmarkChartV2 } from "@/features/writer-landing/v2/CitationBenchmarkChartV2";
import { ArticleAiDiffSimulatorV2 } from "@/features/writer-landing/v2/ArticleAiDiffSimulatorV2";
import { HybridVisualShowcaseV2 } from "@/features/writer-landing/v2/HybridVisualShowcaseV2";
import { CmsEcosystemStripV2 } from "@/features/writer-landing/v2/CmsEcosystemStripV2";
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

const summary = "Do It With AI Content Writer turns a target keyword into a research brief, article outline, and editable long-form draft. It brings search sources, keyword tracking, readability checks, and inline infographics into one workspace. Start with a free preview, or connect your website to find relevant internal links and write in your brand voice.";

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
            <div className={s.heroEyebrow}>
              <span className={s.heroEyebrowDot} aria-hidden="true" />
              <span>Do It With AI Studio · SEO &amp; AI Search Content Engine</span>
            </div>
            <h1 id="writer-title">
              AI Content Writer Built to Rank on{" "}
              <span className={s.heroGradientAccent}>Google &amp; AI Search</span>
            </h1>
            <p>
              Research live SERPs, write in your Brand DNA, score NLP coverage in real time, and generate inline infographics from one unified Studio.
            </p>
            <WriterHeroActions />
            <PlatformTrustStrip className="mt-7 border-t border-white/[0.08] pt-6" />
          </div>
        </div>
      </section>
      <div className={s.container}>
        <FlagshipStudioSimulatorV2 className="relative z-10 -mt-10 sm:-mt-12" />
        <section className={s.answer} aria-labelledby="writer-summary">
          <h2 id="writer-summary">What is the Do It With AI Content Writer?</h2>
          <p>{summary}</p>
        </section>

        <div className="space-y-10 sm:space-y-14">
          <AnimatedPipelineV2 />
          <CitationBenchmarkChartV2 />
          <ScoreAndFixSection />
          <ArticleAiDiffSimulatorV2 />
          <HybridVisualShowcaseV2 />
          <FinishedPageAnatomySection />
          <CmsEcosystemStripV2 />
        </div>

        <WriterResources />

        <section className={s.section} aria-labelledby="writer-faq">
          <h2 id="writer-faq">Frequently asked questions</h2>
          <div className={s.faqs}>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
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
