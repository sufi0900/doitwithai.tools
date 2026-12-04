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
    answer: "Yes. Enter a keyword or topic to get a free brief and outline without an account. The preview uses available search results when it can reach them. Sign in with Google when you want to generate the full article, download the preview, or save a cloud copy.",
  },
  {
    question: "Can I write an article without connecting a website?",
    answer: "Yes. Quick Article starts with a neutral brand voice and works without a domain or sitemap. It suits a new blog, client draft, or one-off article. If you later connect a website, Studio can use its sitemap to suggest internal links and reference pages for your writing workflow.",
  },
  {
    question: "How does the Content Score work?",
    answer: "Content Score summarizes checks on draft structure, topic terms, readability, metadata, links, and supporting evidence. The Terms list shows where each phrase came from and highlights exact matches in the editor. Use the score to spot areas worth reviewing and decide which edits actually improve the draft.",
  },
  {
    question: "How do I write for Google and AI search?",
    answer: "Start by answering the reader’s main question clearly. Build the rest of the article around useful examples, sources you can verify, and headings that make the content easy to scan. Studio helps you organize that work and review the draft. Search rankings and AI citations depend on factors beyond the editor.",
  },
  {
    question: "How does Article AI help me revise a draft?",
    answer: "Select a passage and ask for a specific change, such as a shorter introduction, a clearer example, or a better explanation of a trade-off. Article AI uses the draft as context and presents a suggestion for review. You can choose whether to apply the revision.",
  },
  {
    question: "Can I export my article and repurpose it for other channels?",
    answer: "Yes. Download PDF, DOCX, Markdown, or article JSON, or copy clean HTML for your CMS. Studio can also send the article to a supported webhook. Use the Publishing Kit to prepare social posts or a newsletter, then review each version before publishing.",
  },
  {
    question: "Can I write in a language other than English?",
    answer: "Yes. Choose a draft language when you set up the article. Studio offers more than 50 options, including Spanish, French, Arabic, Urdu, Japanese, and Simplified Chinese. For a localized article, ask a fluent reviewer to check terminology, cultural references, and links before you publish.",
  },
  {
    question: "Where does the writer save my work?",
    answer: "Studio saves drafts in your browser so you can come back to them on that device. If you want to save a cloud snapshot, sign in with Google and choose Save to Cloud. You can also download a project backup if you need a portable copy for your own records.",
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
        offers: { "@type": "Offer", name: "Free brief and outline preview", url: pageUrl, price: 0, priceCurrency: "USD" },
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
          <nav aria-label="Breadcrumb" className={s.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">AI Content Writer</span></nav>
          <div className={s.heroBody}>
            <h1 id="writer-title">AI Content Writer Built to Rank on Google &amp; AI Search</h1>
            <p>Draft from search research, track keyword coverage with a live Content Score, and add inline infographics.</p>
            <WriterHeroActions />
            <PlatformTrustStrip className="mt-6 border-t border-white/10 pt-5" />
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
          <div className={s.faqs}>{faqs.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}</div>
        </section>

        <section className={s.closing} aria-labelledby="writer-start">
          <div><h2 id="writer-start">Start with your next article topic</h2><p>Get a free brief and outline from a keyword, or bring your sitemap into Studio.</p></div>
          <div className={s.closingActions}>
            <Link href={standaloneWriterUrl()} prefetch={false} className={s.primary}>Start Writing Free <ArrowRight size={17} /></Link>
            <Link href="/studio/onboarding" prefetch={false}>Connect your website <ArrowRight size={16} /></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
